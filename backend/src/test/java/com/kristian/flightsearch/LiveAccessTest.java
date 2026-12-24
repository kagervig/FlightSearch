package com.kristian.flightsearch;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/** Tests for the passphrase check that guards paid flight searches. */
@DisplayName("LiveAccess tests")
class LiveAccessTest {

    @Test
    @DisplayName("the right passphrase is accepted")
    void acceptsRightPassphrase() {
        assertTrue(LiveAccess.matches("open sesame", "open sesame"));
    }

    @Test
    @DisplayName("a wrong passphrase is refused")
    void refusesWrongPassphrase() {
        assertFalse(LiveAccess.matches("open", "open sesame"));
    }

    @Test
    @DisplayName("a missing passphrase is refused")
    void refusesMissingPassphrase() {
        assertFalse(LiveAccess.matches(null, "open sesame"));
    }

    @Test
    @DisplayName("everything is refused when no passphrase is set on the server")
    void refusesWhenUnset() {
        assertFalse(LiveAccess.matches("", ""));
    }
}
