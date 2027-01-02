package com.kristian.flightsearch;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

/** Tests for asking whether a visitor has used up a limit. */
class RateLimiterTest {

    @Test
    void shouldBeExhaustedOnceTheLimitIsReached() {
        RateLimiter limiter = new RateLimiter(2, 60_000);
        limiter.isAllowed("a");
        assertFalse(limiter.isExhausted("a"));
        limiter.isAllowed("a");
        assertTrue(limiter.isExhausted("a"));
        assertFalse(limiter.isExhausted("b"));
    }

    @Test
    void shouldRecoverAfterTheWindow() throws InterruptedException {
        RateLimiter limiter = new RateLimiter(1, 20);
        limiter.isAllowed("a");
        Thread.sleep(50);
        assertFalse(limiter.isExhausted("a"));
    }
}
