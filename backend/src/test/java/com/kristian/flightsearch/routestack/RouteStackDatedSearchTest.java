package com.kristian.flightsearch.routestack;

import com.kristian.flightsearch.db.AirportStore;
import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.models.Flight;
import com.kristian.flightsearch.models.Route;
import com.kristian.flightsearch.multicitysearch.MultiCitySearch;
import com.kristian.flightsearch.routestack.RouteStackFlightIndexBuilder.LegTriplet;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

/** Checks that live fares are only used for the day they were quoted for, from fetching them to ranking trips. */
class RouteStackDatedSearchTest {
    private static final String HOME = "LHR";
    private static final String[] DESTINATIONS = {"CDG", "AMS", "FRA"};
    private static final LocalDate START = LocalDate.of(2027, 6, 1);
    private static final Map<String, Integer> STAYS = Map.of("CDG", 1, "AMS", 1, "FRA", 1);
    private static final LegTriplet EARLY = new LegTriplet("CDG", "AMS", START.plusDays(2));
    private static final LegTriplet LATE = new LegTriplet("CDG", "AMS", START.plusDays(4));

    private final AirportStore airports = new AirportStore(null) {
        @Override
        public Airport getAirportByCode(String code) {
            return new Airport(code, code, 0, 0, 10_000, 0, code, "");
        }
    };

    @Test
    void pricesAndRanksEachOrderUsingTheFareForItsOwnDate() throws Exception {
        List<Route> routes = searchLive(new FakeRouteStack(true));

        assertEquals(2, routes.size());
        Route cheaperLaterDeparture = routes.get(0);
        assertArrayEquals(new String[]{"LHR", "FRA", "CDG", "AMS", "LHR"},
                cheaperLaterDeparture.getAirports());
        assertEquals(110, cheaperLaterDeparture.getCheapestTotalPrice());
        assertEquals(List.of("LATE"), offerNumbers(cheaperLaterDeparture, 2));

        Route earlierDeparture = routes.get(1);
        assertArrayEquals(new String[]{"LHR", "CDG", "AMS", "FRA", "LHR"},
                earlierDeparture.getAirports());
        assertEquals(390, earlierDeparture.getCheapestTotalPrice());
        assertEquals(List.of("EARLY"), offerNumbers(earlierDeparture, 1));
    }

    @Test
    void anOfferOnAnotherDateDoesNotMakeAnUnavailableOrderValid() throws Exception {
        List<Route> routes = searchLive(new FakeRouteStack(false));

        assertEquals(1, routes.size());
        assertArrayEquals(new String[]{"LHR", "FRA", "CDG", "AMS", "LHR"},
                routes.get(0).getAirports());
        assertEquals(List.of("LATE"), offerNumbers(routes.get(0), 2));
    }

    private List<Route> searchLive(RouteStackClient client) throws Exception {
        var legs = RouteStackFlightIndexBuilder.legsToPrice(HOME, DESTINATIONS, START, STAYS);
        var index = RouteStackFlightIndexBuilder.build(legs, airports, client);
        return new MultiCitySearch(airports, index).searchOnDates(HOME, DESTINATIONS, "price", START, STAYS);
    }

    private static List<String> offerNumbers(Route route, int leg) {
        return route.getFlights().get(leg).stream().map(Flight::getFlightNumber).toList();
    }

    private static class FakeRouteStack extends RouteStackClient {
        private final boolean hasEarlyFare;
        private final Set<LegTriplet> seen = new HashSet<>();
        private final Set<LegTriplet> otherFares = Set.of(
                new LegTriplet("LHR", "CDG", START),
                new LegTriplet("AMS", "FRA", START.plusDays(4)),
                new LegTriplet("FRA", "LHR", START.plusDays(6)),
                new LegTriplet("LHR", "FRA", START),
                new LegTriplet("FRA", "CDG", START.plusDays(2)),
                new LegTriplet("AMS", "LHR", START.plusDays(6)));

        FakeRouteStack(boolean hasEarlyFare) {
            super(null, null);
            this.hasEarlyFare = hasEarlyFare;
        }

        @Override
        public void createSession() {}

        @Override
        public List<RouteStackFare> searchFlight(String origin, String destination, LocalDate date) {
            var leg = new LegTriplet(origin, destination, date);
            assertTrue(seen.add(leg), "Duplicate provider call for " + leg);
            if (EARLY.equals(leg)) {
                return hasEarlyFare ? fare(leg, "EARLY", 300) : List.of();
            }
            if (LATE.equals(leg)) return fare(leg, "LATE", 20);
            return otherFares.contains(leg) ? fare(leg, "OTHER", 30) : List.of();
        }

        private List<RouteStackFare> fare(LegTriplet leg, String number, int price) {
            return List.of(new RouteStackFare(leg.origin(), leg.destination(), number, "Test Airline",
                    LocalTime.of(9, 0), LocalTime.of(10, 0), price, 60, 0));
        }
    }
}
