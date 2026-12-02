package com.cubetech.events.event;

import java.time.OffsetDateTime;

import com.cubetech.events.common.Times;

public record EventView(
        Long id,
        String title,
        String description,
        String venue,
        EventStatus status,
        OffsetDateTime startsAt,
        OffsetDateTime endsAt,
        String dateLabel,
        String timeLabel,
        int capacity,
        long registered,
        long spotsLeft,
        boolean full,
        boolean ended,
        boolean registrationOpen,
        long confirmed,
        long checkedIn,
        long waitlisted,
        long cancelled,
        Long noShows) {
    public static EventView of(Event e, EventCounts c) {
        long spotsLeft = Math.max(0, e.getCapacity() - c.registered());
        boolean ended = e.hasEnded();
        boolean open = e.getStatus() == EventStatus.PUBLISHED && !ended;
        return new EventView(
                e.getId(), e.getTitle(), e.getDescription(), e.getVenue(), e.getStatus(),
                Times.toManila(e.getStartsAt()), Times.toManila(e.getEndsAt()),
                Times.date(e.getStartsAt()),
                Times.time(e.getStartsAt()) + " – " + Times.time(e.getEndsAt()),
                e.getCapacity(), c.registered(), spotsLeft, spotsLeft == 0, ended, open,
                c.confirmed(), c.checkedIn(), c.waitlisted(), c.cancelled(),
                e.hasStarted() ? c.confirmed() : null);
    }
}
