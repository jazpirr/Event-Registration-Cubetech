package com.cubetech.events;

import java.time.LocalDateTime;

import com.cubetech.events.auth.StaffRole;
import com.cubetech.events.auth.StaffUser;
import com.cubetech.events.auth.StaffUserRepository;
import com.cubetech.events.common.Times;
import com.cubetech.events.event.Event;
import com.cubetech.events.event.EventRepository;
import com.cubetech.events.event.EventStatus;
import com.cubetech.events.registration.Registration;
import com.cubetech.events.registration.RegistrationRepository;
import com.cubetech.events.registration.RegistrationStatus;
import com.cubetech.events.registration.TicketCodes;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import static com.cubetech.events.registration.RegistrationStatus.CONFIRMED;
import static com.cubetech.events.registration.RegistrationStatus.WAITLISTED;

@Component
public class DataSeeder implements ApplicationRunner {
    private final EventRepository events;
    private final RegistrationRepository registrations;
    private final StaffUserRepository staffUsers;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(EventRepository events, RegistrationRepository registrations,
                      StaffUserRepository staffUsers, PasswordEncoder passwordEncoder) {
        this.events = events;
        this.registrations = registrations;
        this.staffUsers = staffUsers;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (events.count() > 0) {
            return;
        }

        StaffUser staff = staffUsers.save(new StaffUser("Demo Staff", "staff",
                passwordEncoder.encode("Staff@2026"), StaffRole.ORGANIZER));

        Event meetup = event("CDM", "Cebu Dev Meetup 2026", "Ayala Center Cebu, Function Room 2",
                "An afternoon of talks, demos and networking with Cebu developers. Free entry.",
                LocalDateTime.of(2026, 12, 12, 13, 0), LocalDateTime.of(2026, 12, 12, 18, 0),
                30, EventStatus.PUBLISHED);
        register(meetup, "Maria Santos", "maria.santos@example.com", "09171234567", CONFIRMED);
        register(meetup, "Jose Reyes", "jose.reyes@example.com", "09181234567", CONFIRMED);
        register(meetup, "Ana Cruz", "ana.cruz@example.com", "09191234567", CONFIRMED).checkIn(staff);

        Event pitch = event("CSP", "Cebu Startup Pitch Night", "Cebu IT Park, Innovation Hall",
                "Five local startups pitch to a panel of mentors. Limited seats.",
                LocalDateTime.of(2026, 12, 5, 18, 0), LocalDateTime.of(2026, 12, 5, 21, 0),
                5, EventStatus.PUBLISHED);
        register(pitch, "Carlo Dela Cruz", "carlo@example.com", "09170000001", CONFIRMED);
        register(pitch, "Bea Villanueva", "bea@example.com", "09170000002", CONFIRMED);
        register(pitch, "Paolo Garcia", "paolo@example.com", "09170000003", CONFIRMED);
        register(pitch, "Lea Mendoza", "lea@example.com", "09170000004", CONFIRMED);
        register(pitch, "Mark Tan", "mark@example.com", "09170000005", CONFIRMED);
        register(pitch, "Nina Lim", "nina@example.com", "09170000006", WAITLISTED);
        register(pitch, "Rico Aquino", "rico@example.com", "09170000007", WAITLISTED);

        Event past = event("ISB", "Intro to Spring Boot Workshop", "Cebu IT Park, Room 301",
                "Hands-on workshop for beginners.",
                LocalDateTime.of(2026, 11, 21, 9, 0), LocalDateTime.of(2026, 11, 21, 12, 0),
                20, EventStatus.PUBLISHED);
        register(past, "Maria Santos", "maria.santos@example.com", "09171234567", CONFIRMED);

        event("CCD", "Cebu Cloud Day 2027", "SM Seaside City Cebu", "Details coming soon.",
                LocalDateTime.of(2027, 2, 20, 9, 0), LocalDateTime.of(2027, 2, 20, 17, 0),
                50, EventStatus.DRAFT);
    }

    private Event event(String prefix, String title, String venue, String description,
                        LocalDateTime start, LocalDateTime end, int capacity, EventStatus status) {
        Event event = new Event();
        event.setTicketPrefix(prefix);
        event.setTitle(title);
        event.setVenue(venue);
        event.setDescription(description);
        event.setStartsAt(start.atZone(Times.MANILA).toInstant());
        event.setEndsAt(end.atZone(Times.MANILA).toInstant());
        event.setCapacity(capacity);
        event.setStatus(status);
        return events.save(event);
    }

    private Registration register(Event event, String name, String email, String mobile, RegistrationStatus status) {
        return registrations.save(new Registration(event, name, email, mobile,
                TicketCodes.generate(event.getTicketPrefix()), status));
    }
}
