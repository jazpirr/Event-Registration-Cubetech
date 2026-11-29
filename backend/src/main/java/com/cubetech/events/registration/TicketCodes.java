package com.cubetech.events.registration;

import java.security.SecureRandom;
import java.util.Locale;

public final class TicketCodes {
    private static final String ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
    private static final SecureRandom RANDOM = new SecureRandom();

    private TicketCodes() {
    }

    public static String generate(String prefix) {
        StringBuilder code = new StringBuilder(prefix).append('-');
        for (int i = 0; i < 10; i++) {
            code.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
        }
        return code.toString();
    }

    public static String normalize(String input) {
        return input.replaceAll("\\s+", "").toUpperCase(Locale.ROOT);
    }
}
