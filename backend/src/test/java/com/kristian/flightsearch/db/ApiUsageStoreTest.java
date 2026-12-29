package com.kristian.flightsearch.db;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.UUID;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

/** Tests for the monthly count of paid API searches, against the real database. */
@DisplayName("ApiUsageStore Tests")
class ApiUsageStoreTest {

    private static final int LIMIT = 10;
    private static final LocalDate JUNE = LocalDate.of(2027, 6, 15);
    private static final LocalDate JULY = LocalDate.of(2027, 7, 1);

    private static boolean dbAvailable = false;
    private String provider;
    private ApiUsageStore store;

    @BeforeAll
    static void setUpDatabase() {
        try {
            DatabaseManager.initialize();
            dbAvailable = true;
        } catch (Exception e) {
            dbAvailable = false;
        }
    }

    @BeforeEach
    void setUp() {
        assumeTrue(dbAvailable, "Database not available — skipping test");
        provider = "test-" + UUID.randomUUID();
        store = new ApiUsageStore(DatabaseManager.getDataSource(), provider, LIMIT);
    }

    @AfterEach
    void removeTestRows() throws SQLException {
        if (!dbAvailable) return;
        try (Connection conn = DatabaseManager.getDataSource().getConnection();
                PreparedStatement pstmt = conn.prepareStatement("DELETE FROM api_usage WHERE provider = ?")) {
            pstmt.setString(1, provider);
            pstmt.executeUpdate();
        }
    }

    @Test
    @DisplayName("a month with no searches has the full allowance left")
    void startsFull() throws SQLException {
        assertEquals(LIMIT, store.remaining(JUNE));
    }

    @Test
    @DisplayName("reserved searches add up")
    void addsUp() throws SQLException {
        store.reserve(3, JUNE);
        store.reserve(4, JUNE);
        assertEquals(3, store.remaining(JUNE));
    }

    @Test
    @DisplayName("a first search bigger than the allowance is refused")
    void refusesOversizedFirstSearch() throws SQLException {
        assertFalse(store.reserve(LIMIT + 1, JUNE));
    }

    @Test
    @DisplayName("a refused search uses nothing")
    void refusalUsesNothing() throws SQLException {
        store.reserve(8, JUNE);
        store.reserve(3, JUNE);
        assertEquals(2, store.remaining(JUNE));
    }

    @Test
    @DisplayName("the last of the allowance can be used")
    void allowsExactRemainder() throws SQLException {
        store.reserve(8, JUNE);
        assertTrue(store.reserve(2, JUNE));
    }

    @Test
    @DisplayName("searches that were never made are given back")
    void givesBackUnmadeSearches() throws SQLException {
        store.reserve(8, JUNE);
        store.release(3, JUNE);
        assertEquals(5, store.remaining(JUNE));
    }

    @Test
    @DisplayName("the allowance starts again each month")
    void resetsMonthly() throws SQLException {
        store.reserve(LIMIT, JUNE);
        assertEquals(LIMIT, store.remaining(JULY));
    }
}
