package com.kristian.flightsearch.routestack;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.io.IOException;
import java.io.InputStream;
import java.time.ZoneId;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/** Tests against a recorded answer for New York to Los Angeles, cut down to five of its 266 offers. */
class RouteStackOfferParserTest {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final ZoneId NEW_YORK = ZoneId.of("America/New_York");
    private static final ZoneId LOS_ANGELES = ZoneId.of("America/Los_Angeles");

    private static List<RouteStackOffer> recorded() throws IOException {
        try (InputStream file = RouteStackOfferParserTest.class.getResourceAsStream("/routestack/jfk-lax.json")) {
            return RouteStackOfferParser.parse(MAPPER.readTree(file), NEW_YORK, LOS_ANGELES);
        }
    }

    @Test
    void shouldReadAConnectingFlight() throws IOException {
        RouteStackOffer cheapest = recorded().get(0);
        assertEquals(new RouteStackOffer("Sun Country", "SY 568 and SY 425", "2026-12-20T11:30", "2026-12-20T17:08",
                List.of("MSP"), 518, 1260), cheapest);
    }

    @Test
    void shouldLeaveDirectFlightsWithoutAStop() throws IOException {
        assertEquals(List.of(), recorded().get(1).via());
    }

    @Test
    void shouldListEachPlaneOnce() throws IOException {
        assertEquals(List.of("B6 2744", "B6 323", "SY 568 and SY 425"),
                recorded().stream().map(RouteStackOffer::flightNumber).sorted().toList());
    }

    @Test
    void shouldReturnNothingWhenNobodyFlies() throws IOException {
        JsonNode empty = MAPPER.readTree("{\"result\":{\"structuredContent\":{\"result\":[]}}}");
        assertEquals(List.of(), RouteStackOfferParser.parse(empty, NEW_YORK, LOS_ANGELES));
    }

    @Test
    void shouldReportARefusedSearch() throws IOException {
        JsonNode refused = MAPPER.readTree("{\"error\":{\"code\":-32000,\"message\":\"No tokens left\"}}");
        assertThrows(IOException.class, () -> RouteStackOfferParser.parse(refused, NEW_YORK, LOS_ANGELES));
    }
}
