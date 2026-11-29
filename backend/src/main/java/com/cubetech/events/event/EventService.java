package com.cubetech.events.event;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import com.cubetech.events.common.ApiException;
import com.cubetech.events.common.Times;
import com.cubetech.events.registration.RegistrationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class EventService {
    private final EventRepository events;
    private final RegistrationRepository registrations;

    public EventService(EventRepository events, RegistrationRepository registrations) {
        this.events = events;
        this.registrations = registrations;
    }

    public List<EventView> listPublic() {
        return toViews(events.findByStatusAndEndsAtAfterOrderByStartsAtAsc(EventStatus.PUBLISHED, Instant.now()));
    }

    public EventView getPublic(Long id) {
        Event event = events.findById(id)
                .filter(e -> e.getStatus() == EventStatus.PUBLISHED)
                .orElseThrow(EventService::notFound);
        return toView(event);
    }

    public List<EventView> listAll() {
        return toViews(events.findAllByOrderByStartsAtAsc());
    }

    public List<EventView> dashboard() {
        return listAll().stream().filter(e -> !e.ended()).toList();
    }

    public EventView get(Long id) {
        return toView(find(id));
    }

    public EventView create(EventRequest req) {
        Event event = new Event();
        event.setTicketPrefix(prefixFor(req.title()));
        apply(event, req);
        return toView(events.save(event));
    }

    public EventView update(Long id, EventRequest req) {
        Event event = events.findByIdForUpdate(id).orElseThrow(EventService::notFound);
        long registered = counts(event).registered();
        if (req.capacity() < registered) {
            throw ApiException.badRequest("CAPACITY_TOO_LOW",
                    "Capacity cannot be lower than the " + registered + " people already registered.");
        }
        apply(event, req);
        return toView(event);
    }

    public Event find(Long id) {
        return events.findById(id).orElseThrow(EventService::notFound);
    }

    public EventCounts counts(Event event) {
        return EventCounts.fromRows(registrations.countByEventAndStatus(List.of(event.getId())))
                .getOrDefault(event.getId(), EventCounts.ZERO);
    }

    private EventView toView(Event event) {
        return EventView.of(event, counts(event));
    }

    private List<EventView> toViews(List<Event> list) {
        if (list.isEmpty()) {
            return List.of();
        }
        Map<Long, EventCounts> counts = EventCounts.fromRows(
                registrations.countByEventAndStatus(list.stream().map(Event::getId).toList()));
        return list.stream()
                .map(e -> EventView.of(e, counts.getOrDefault(e.getId(), EventCounts.ZERO)))
                .toList();
    }

    private static void apply(Event event, EventRequest req) {
        if (!req.endTime().isAfter(req.startTime())) {
            throw ApiException.badRequest("END_BEFORE_START", "End time must be after start time.");
        }
        event.setTitle(req.title().trim());
        event.setDescription(req.description());
        event.setVenue(req.venue().trim());
        event.setStartsAt(req.date().atTime(req.startTime()).atZone(Times.MANILA).toInstant());
        event.setEndsAt(req.date().atTime(req.endTime()).atZone(Times.MANILA).toInstant());
        event.setCapacity(req.capacity());
        event.setStatus(req.status());
    }

    private static String prefixFor(String title) {
        StringBuilder prefix = new StringBuilder();
        for (String word : title.trim().split("\\s+")) {
            if (prefix.length() < 3 && Character.isLetter(word.charAt(0))) {
                prefix.append(Character.toUpperCase(word.charAt(0)));
            }
        }
        return prefix.isEmpty() ? "EVT" : prefix.toString();
    }

    public static ApiException notFound() {
        return ApiException.notFound("EVENT_NOT_FOUND", "Event not found.");
    }
}
