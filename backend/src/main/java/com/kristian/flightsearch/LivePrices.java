package com.kristian.flightsearch;

import java.io.IOException;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kristian.flightsearch.db.AirportStore;
import com.kristian.flightsearch.db.ApiUsageStore;
import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.routestack.RouteStackClient;
import com.kristian.flightsearch.routestack.RouteStackOffer;
import com.kristian.flightsearch.routestack.RouteStackOfferParser;

import io.javalin.http.Context;

/** The endpoints that spend paid flight searches. Each one needs the passphrase, and stays within the monthly limit. */
public class LivePrices {

    /** Small enough for a request to finish in time. The browser sends several for a long trip. */
    static final int MAX_LEGS = 10;
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final RateLimiter wrongGuesses = new RateLimiter(10, 10 * 60_000);
    private final AirportStore airports;
    private final ApiUsageStore usage;
    private final RouteStackClient client;

    public LivePrices(AirportStore airports, ApiUsageStore usage, RouteStackClient client) {
        this.airports = airports;
        this.usage = usage;
        this.client = client;
    }

    /** One route on one date, which costs one search however many flights it finds. */
    record Leg(String from, String to, LocalDate date) {}

    /** Flights is null where the search failed, and empty where nobody flies. */
    record PricedLeg(String from, String to, String date, List<RouteStackOffer> flights) {}

    /** GET /api/live/usage: searches left this month. Free. */
    public void getUsage(Context ctx) {
        if (!checkAccess(ctx)) return;
        try {
            ctx.json(Map.of("left", usage.remaining(today()), "limit", usage.getMonthlyLimit()));
        } catch (SQLException e) {
            ctx.status(500).json(Map.of("message", "Could not read how many live searches are left"));
        }
    }

    /** POST /api/live/flights: live flights for up to ten legs, sent as [{"from", "to", "date"}]. */
    public void priceFlights(Context ctx) throws InterruptedException {
        if (!checkAccess(ctx)) return;
        List<Leg> legs;
        try {
            legs = readLegs(MAPPER.readTree(ctx.body()));
        } catch (IOException | IllegalArgumentException | DateTimeParseException e) {
            ctx.status(400).json(Map.of("message", "Send up to " + MAX_LEGS + " legs with known airports and dates to come"));
            return;
        }
        try {
            if (!usage.reserve(legs.size(), today())) {
                ctx.status(402).json(Map.of("message", "There aren’t enough live searches left this month"));
                return;
            }
            ctx.json(price(legs));
        } catch (SQLException e) {
            ctx.status(500).json(Map.of("message", "Could not count the live searches, so none were made"));
        }
    }

    /** Stops at the first failure, because the rest would most likely fail too, and gives back the searches not made. */
    private List<PricedLeg> price(List<Leg> legs) throws SQLException, InterruptedException {
        List<PricedLeg> priced = new ArrayList<>();
        int made = 0;
        try {
            client.createSession();
            for (Leg leg : legs) {
                made++;
                JsonNode answer = client.searchFlights(leg.from(), leg.to(), leg.date());
                priced.add(withFlights(leg, RouteStackOfferParser.parse(answer, zoneOf(leg.from()), zoneOf(leg.to()))));
            }
        } catch (IOException | DateTimeParseException e) {
            System.out.println("Live search failed: " + e.getMessage());
        }
        if (made < legs.size()) usage.release(legs.size() - made, today());
        for (Leg leg : legs.subList(priced.size(), legs.size())) priced.add(withFlights(leg, null));
        return priced;
    }

    private static PricedLeg withFlights(Leg leg, List<RouteStackOffer> flights) {
        return new PricedLeg(leg.from(), leg.to(), leg.date().toString(), flights);
    }

    List<Leg> readLegs(JsonNode body) {
        if (!body.isArray() || body.isEmpty() || body.size() > MAX_LEGS) throw new IllegalArgumentException("Wrong number of legs");
        List<Leg> legs = new ArrayList<>();
        for (JsonNode entry : body) {
            Leg leg = new Leg(entry.path("from").asText(), entry.path("to").asText(), LocalDate.parse(entry.path("date").asText()));
            boolean isKnown = airports.isValidAirportCode(leg.from()) && airports.isValidAirportCode(leg.to());
            // A day of grace, because it can still be yesterday where the traveller is
            if (!isKnown || leg.date().isBefore(today().minusDays(1))) throw new IllegalArgumentException("Can't price this leg");
            legs.add(leg);
        }
        return legs;
    }

    private boolean checkAccess(Context ctx) {
        String given = ctx.header(LiveAccess.HEADER);
        String visitor = Server.clientIp(ctx);
        if (wrongGuesses.isExhausted(visitor)) {
            ctx.status(429).json(Map.of("message", "Too many wrong passwords. Try again in 10 minutes"));
            return false;
        }
        if (!LiveAccess.isAllowed(given)) {
            if (given != null && !given.isEmpty()) wrongGuesses.isAllowed(visitor);
            ctx.status(401).json(Map.of("message", "Wrong passphrase for live prices"));
            return false;
        }
        if (!client.isSetUp()) {
            ctx.status(503).json(Map.of("message", "Live prices aren’t set up on the server"));
            return false;
        }
        return true;
    }

    private ZoneId zoneOf(String code) {
        Airport airport = airports.getAirportByCode(code);
        String timezone = airport.getTimezone();
        boolean isNamed = timezone != null && !timezone.isBlank();
        return isNamed ? ZoneId.of(timezone) : ZoneOffset.ofTotalSeconds((int) (airport.getUtcOffset() * 3600));
    }

    private static LocalDate today() {
        return LocalDate.now(ZoneOffset.UTC);
    }
}
