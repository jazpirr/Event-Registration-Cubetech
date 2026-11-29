package com.cubetech.events.registration;

public record CheckinResult(
        String result,
        String attendeeName,
        String checkedInAt,
        long checkedIn,
        long registered) {
}
