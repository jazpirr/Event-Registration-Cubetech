package com.cubetech.events.registration;

import com.cubetech.events.common.Times;
import com.cubetech.events.event.Event;

public record TicketView(
        String ticketCode,
        RegistrationStatus status,
        Long waitlistPosition,
        String attendeeName,
        Long eventId,
        String eventTitle,
        String venue,
        String dateLabel,
        String timeLabel,
        String checkedInAtLabel) {
    public static TicketView of(Registration r, Long waitlistPosition) {
        Event e = r.getEvent();
        return new TicketView(r.getTicketCode(), r.getStatus(), waitlistPosition, r.getFullName(),
                e.getId(), e.getTitle(), e.getVenue(),
                Times.date(e.getStartsAt()),
                Times.time(e.getStartsAt()) + " – " + Times.time(e.getEndsAt()),
                Times.dateTime(r.getCheckedInAt()));
    }
}
