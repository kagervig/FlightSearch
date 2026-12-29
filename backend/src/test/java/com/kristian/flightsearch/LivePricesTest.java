package com.kristian.flightsearch;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kristian.flightsearch.LivePrices.Leg;
import com.kristian.flightsearch.db.AirportStore;

/** Tests for checking a request before it can spend paid searches. */
class LivePricesTest {

    private static final LocalDate NEXT_MONTH = LocalDate.now().plusMonths(1);
    private final LivePrices livePrices = new LivePrices(new AirportStore(null) {
        @Override
        public boolean isValidAirportCode(String code) {
            return List.of("LHR", "FCO").contains(code);
        }
    }, null, null);

    private List<Leg> read(String json) throws Exception {
        return livePrices.readLegs(new ObjectMapper().readTree(json));
    }

    private static String leg(String to, LocalDate date) {
        return "{\"from\":\"LHR\",\"to\":\"" + to + "\",\"date\":\"" + date + "\"}";
    }

    @Test
    void shouldReadLegs() throws Exception {
        assertEquals(List.of(new Leg("LHR", "FCO", NEXT_MONTH)), read("[" + leg("FCO", NEXT_MONTH) + "]"));
    }

    @Test
    void shouldRefuseAnUnknownAirport() {
        assertThrows(IllegalArgumentException.class, () -> read("[" + leg("ZZZ", NEXT_MONTH) + "]"));
    }

    @Test
    void shouldRefuseAPastDate() {
        assertThrows(IllegalArgumentException.class, () -> read("[" + leg("FCO", LocalDate.now().minusDays(5)) + "]"));
    }

    @Test
    void shouldRefuseMoreLegsThanOneRequestMaySpend() {
        String tooMany = String.join(",", java.util.Collections.nCopies(LivePrices.MAX_LEGS + 1, leg("FCO", NEXT_MONTH)));
        assertThrows(IllegalArgumentException.class, () -> read("[" + tooMany + "]"));
    }
}
