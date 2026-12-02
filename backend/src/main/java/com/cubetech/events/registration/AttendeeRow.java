package com.cubetech.events.registration;

import com.cubetech.events.common.Times;

public record AttendeeRow(
        Long id,
        String fullName,
        String email,
        String mobile,
        String ticketCode,
        RegistrationStatus status,
        String registeredAt,
        String checkedInAt,
        String checkedInBy,
        String checkInUndoneAt,
        String checkInUndoneBy) {
    public static AttendeeRow of(Registration r) {
        return new AttendeeRow(r.getId(), r.getFullName(), r.getEmail(), r.getMobile(), r.getTicketCode(),
                r.getStatus(),
                Times.dateTime(r.getRegisteredAt()),
                Times.dateTime(r.getCheckedInAt()),
                r.getCheckedInBy() == null ? null : r.getCheckedInBy().getName(),
                Times.dateTime(r.getCheckInUndoneAt()),
                r.getCheckInUndoneBy() == null ? null : r.getCheckInUndoneBy().getName());
    }
}
