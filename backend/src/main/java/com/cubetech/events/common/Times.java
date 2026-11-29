package com.cubetech.events.common;

import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

public final class Times {
    public static final ZoneId MANILA = ZoneId.of("Asia/Manila");

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("EEE, MMM d, yyyy", Locale.ENGLISH);
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("h:mm a", Locale.ENGLISH);
    private static final DateTimeFormatter DATE_TIME = DateTimeFormatter.ofPattern("MMM d, yyyy h:mm a", Locale.ENGLISH);

    private Times() {
    }

    public static OffsetDateTime toManila(Instant i) {
        return i == null ? null : i.atZone(MANILA).toOffsetDateTime();
    }

    public static LocalDate manilaDate(Instant i) {
        return i.atZone(MANILA).toLocalDate();
    }

    public static String date(Instant i) {
        return i == null ? null : DATE.format(i.atZone(MANILA));
    }

    public static String time(Instant i) {
        return i == null ? null : TIME.format(i.atZone(MANILA));
    }

    public static String dateTime(Instant i) {
        return i == null ? null : DATE_TIME.format(i.atZone(MANILA));
    }
}
