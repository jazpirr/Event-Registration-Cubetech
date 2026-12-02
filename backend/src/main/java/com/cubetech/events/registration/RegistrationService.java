package com.cubetech.events.registration;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import com.cubetech.events.auth.StaffUserRepository;
import com.cubetech.events.common.ApiException;
import com.cubetech.events.common.Times;
import com.cubetech.events.email.TicketEmail;
import com.cubetech.events.event.Event;
import com.cubetech.events.event.EventCounts;
import com.cubetech.events.event.EventRepository;
import com.cubetech.events.event.EventService;
import com.cubetech.events.event.EventStatus;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.cubetech.events.registration.RegistrationStatus.CHECKED_IN;
import static com.cubetech.events.registration.RegistrationStatus.CONFIRMED;
import static com.cubetech.events.registration.RegistrationStatus.WAITLISTED;

@Service
@Transactional
public class RegistrationService {
    private final EventRepository events;
    private final EventService eventService;
    private final RegistrationRepository registrations;
    private final StaffUserRepository staffUsers;
    private final ApplicationEventPublisher emails;
    private final boolean enforceEventDay;
    private final Map<String, Instant> lastResend = new ConcurrentHashMap<>();

    public RegistrationService(EventRepository events, EventService eventService,
                               RegistrationRepository registrations, StaffUserRepository staffUsers,
                               ApplicationEventPublisher emails,
                               @Value("${app.checkin.enforce-event-day}") boolean enforceEventDay) {
        this.events = events;
        this.eventService = eventService;
        this.registrations = registrations;
        this.staffUsers = staffUsers;
        this.emails = emails;
        this.enforceEventDay = enforceEventDay;
    }

    public TicketView register(Long eventId, RegisterRequest req) {
        Event event = lockEvent(eventId);
        if (event.getStatus() == EventStatus.DRAFT) {
            throw EventService.notFound();
        }
        if (event.getStatus() == EventStatus.CLOSED || event.hasEnded()) {
            throw ApiException.conflict("REGISTRATION_CLOSED", "Registration for this event is closed.");
        }

        String email = req.email().trim();
        if (registrations.hasActiveRegistration(eventId, email)) {
            throw ApiException.conflict("DUPLICATE_EMAIL", "This email is already registered for this event.");
        }

        boolean full = spotsTaken(eventId) >= event.getCapacity();
        if (full && !Boolean.TRUE.equals(req.joinWaitlist())) {
            throw ApiException.conflict("EVENT_FULL", "This event is full. You can join the waitlist instead.");
        }

        Registration r = new Registration(event, req.fullName().trim(), email, req.mobile(),
                newTicketCode(event), full ? WAITLISTED : CONFIRMED);
        registrations.save(r);
        TicketView ticket = toTicket(r);
        if (full) {
            emails.publishEvent(new TicketEmail(email, "You're on the waitlist for " + event.getTitle(),
                    "You are on the waitlist. We will email you if a spot opens.", List.of(ticket)));
        } else {
            emails.publishEvent(new TicketEmail(email, "Your ticket for " + event.getTitle(),
                    "Thanks for registering! Here is your ticket.", List.of(ticket)));
        }
        return ticket;
    }

    public void emailMyTickets(String email) {
        String key = email.trim().toLowerCase(Locale.ROOT);
        Instant last = lastResend.get(key);
        if (last != null && last.isAfter(Instant.now().minusSeconds(60))) {
            return;
        }
        lastResend.put(key, Instant.now());

        List<TicketView> tickets = registrations.findActiveByEmail(key, Instant.now()).stream()
                .map(this::toTicket)
                .toList();
        if (!tickets.isEmpty()) {
            emails.publishEvent(new TicketEmail(email.trim(), "Your Cebu Events tickets",
                    "Here are your tickets for upcoming events.", tickets));
        }
    }

    public TicketView lookup(TicketLookupRequest req) {
        return toTicket(findOwnTicket(req));
    }

    public TicketView cancelOwn(TicketLookupRequest req) {
        Registration r = findOwnTicket(req);
        lockEvent(r.getEvent().getId());
        r.cancel();
        return toTicket(r);
    }

    public List<AttendeeRow> attendees(Long eventId, String search) {
        eventService.find(eventId);
        String q = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        return registrations.search(eventId, q).stream().map(AttendeeRow::of).toList();
    }

    public AttendeeRow cancelByStaff(Long registrationId) {
        Registration r = findRegistration(registrationId);
        lockEvent(r.getEvent().getId());
        r.cancel();
        return AttendeeRow.of(r);
    }

    public AttendeeRow promoteNext(Long eventId) {
        Event event = lockEvent(eventId);
        if (spotsTaken(eventId) >= event.getCapacity()) {
            throw ApiException.conflict("NO_SPOT", "There is no open spot yet.");
        }
        Registration next = registrations.findFirstByEventIdAndStatusOrderByIdAsc(eventId, WAITLISTED)
                .orElseThrow(() -> ApiException.conflict("WAITLIST_EMPTY", "Nobody is on the waitlist."));
        next.promoteFromWaitlist();
        emails.publishEvent(new TicketEmail(next.getEmail(), "You're in! Your spot for " + event.getTitle() + " is confirmed",
                "Good news: a spot opened up and you are now confirmed. Here is your ticket.",
                List.of(toTicket(next))));
        return AttendeeRow.of(next);
    }

    public CheckinResult checkIn(Long eventId, String code, Long staffId) {
        Event event = lockEvent(eventId);
        Registration r = registrations.findByTicketCode(TicketCodes.normalize(code))
                .filter(reg -> reg.getEvent().getId().equals(eventId))
                .orElse(null);

        if (r == null) {
            return checkinResult(event, "INVALID", null);
        }
        if (r.getStatus() == CHECKED_IN) {
            return checkinResult(event, "ALREADY_CHECKED_IN", r);
        }
        if (r.getStatus() != CONFIRMED) {
            return checkinResult(event, r.getStatus().name(), r);
        }
        if (enforceEventDay && !isEventDay(event)) {
            return checkinResult(event, "NOT_EVENT_DAY", r);
        }
        r.checkIn(staffUsers.getReferenceById(staffId));
        registrations.flush();
        return checkinResult(event, "CHECKED_IN", r);
    }

    public AttendeeRow undoCheckIn(Long registrationId, Long staffId) {
        Registration r = findRegistration(registrationId);
        lockEvent(r.getEvent().getId());
        r.undoCheckIn(staffUsers.getReferenceById(staffId));
        return AttendeeRow.of(r);
    }

    private Event lockEvent(Long eventId) {
        return events.findByIdForUpdate(eventId).orElseThrow(EventService::notFound);
    }

    private long spotsTaken(Long eventId) {
        return registrations.countByEventIdAndStatusIn(eventId, List.of(CONFIRMED, CHECKED_IN));
    }

    private Registration findRegistration(Long id) {
        return registrations.findById(id)
                .orElseThrow(() -> ApiException.notFound("REGISTRATION_NOT_FOUND", "Registration not found."));
    }

    private Registration findOwnTicket(TicketLookupRequest req) {
        String contact = req.contact().trim();
        return registrations.findByTicketCode(TicketCodes.normalize(req.ticketCode()))
                .filter(r -> r.getEmail().equalsIgnoreCase(contact) || r.getMobile().equals(contact))
                .orElseThrow(() -> ApiException.notFound("TICKET_NOT_FOUND", "Ticket not found."));
    }

    private TicketView toTicket(Registration r) {
        Long position = null;
        if (r.getStatus() == WAITLISTED) {
            position = registrations.countByEventIdAndStatusAndIdLessThan(r.getEvent().getId(), WAITLISTED, r.getId()) + 1;
        }
        return TicketView.of(r, position);
    }

    private String newTicketCode(Event event) {
        String code;
        do {
            code = TicketCodes.generate(event.getTicketPrefix());
        } while (registrations.existsByTicketCode(code));
        return code;
    }

    private static boolean isEventDay(Event event) {
        LocalDate today = LocalDate.now(Times.MANILA);
        return !today.isBefore(Times.manilaDate(event.getStartsAt()))
                && !today.isAfter(Times.manilaDate(event.getEndsAt()));
    }

    private CheckinResult checkinResult(Event event, String result, Registration r) {
        EventCounts counts = eventService.counts(event);
        String name = r == null ? null : r.getFullName();
        String checkedInAt = r == null ? null : Times.dateTime(r.getCheckedInAt());
        return new CheckinResult(result, name, checkedInAt, counts.checkedIn(), counts.registered());
    }
}
