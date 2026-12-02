package com.cubetech.events.event;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.cubetech.events.registration.RegistrationRepository.StatusCount;

public record EventCounts(long confirmed, long checkedIn, long waitlisted, long cancelled) {
    public static final EventCounts ZERO = new EventCounts(0, 0, 0, 0);

    public long registered() {
        return confirmed + checkedIn;
    }

    public static Map<Long, EventCounts> fromRows(List<StatusCount> rows) {
        Map<Long, EventCounts> result = new HashMap<>();
        for (StatusCount row : rows) {
            EventCounts c = result.getOrDefault(row.getEventId(), ZERO);
            long n = row.getTotal();
            result.put(row.getEventId(), switch (row.getStatus()) {
                case CONFIRMED -> new EventCounts(c.confirmed + n, c.checkedIn, c.waitlisted, c.cancelled);
                case CHECKED_IN -> new EventCounts(c.confirmed, c.checkedIn + n, c.waitlisted, c.cancelled);
                case WAITLISTED -> new EventCounts(c.confirmed, c.checkedIn, c.waitlisted + n, c.cancelled);
                case CANCELLED -> new EventCounts(c.confirmed, c.checkedIn, c.waitlisted, c.cancelled + n);
            });
        }
        return result;
    }
}
