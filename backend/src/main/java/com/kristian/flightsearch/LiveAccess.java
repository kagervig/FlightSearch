package com.kristian.flightsearch;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/** Decides whether a request may spend paid API searches, using a passphrase shared with the frontend. */
public class LiveAccess {

    public static final String HEADER = "X-Live-Passphrase";

    private LiveAccess() {}

    public static boolean isAllowed(String given) {
        return matches(given, System.getenv("LIVE_DATA_PASSPHRASE"));
    }

    /** Refuses everything when no passphrase is set, so a missing setting can't open up paid searches. */
    static boolean matches(String given, String expected) {
        if (given == null || expected == null || expected.isBlank()) return false;
        // Compares in constant time so response times don't give the passphrase away
        return MessageDigest.isEqual(given.getBytes(StandardCharsets.UTF_8), expected.getBytes(StandardCharsets.UTF_8));
    }
}
