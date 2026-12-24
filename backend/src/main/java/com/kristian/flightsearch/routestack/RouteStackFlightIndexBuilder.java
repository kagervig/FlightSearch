package com.kristian.flightsearch.routestack;

import com.kristian.flightsearch.db.AirportStore;
import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.models.Flight;
import com.kristian.flightsearch.multicitysearch.MultiCitySearch;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Builds a flight index from live RouteStack data for a specific multi-city search.
 *
 * The returned map is keyed by MultiCitySearch.datedKey, because a live fare only holds
 * for the day it was quoted for.
 *
 * To minimise API token usage, all permutations of the given destinations are enumerated
 * up front and their per-leg departure dates computed. Only unique (origin, destination,
 * date) triplets are queried — many permutations share legs when days-per-city is uniform.
 */
public class RouteStackFlightIndexBuilder {

    private RouteStackFlightIndexBuilder() {}

    /**
     * Lists every leg that has to be priced to compare all orders of the destinations.
     * Each one is a single RouteStack search, so the size of the list is what a search costs.
     *
     * @param home           Home airport code
     * @param destinations   Destination airport codes to visit
     * @param startDate      Departure date of the first leg
     * @param daysAtAirport  Map from airport code to number of full days spent there
     */
    public static List<LegTriplet> legsToPrice(
            String home, String[] destinations, LocalDate startDate, Map<String, Integer> daysAtAirport) {

        // Generate all permutations: [home, ...perm, home]
        ArrayList<String[]> permutations = MultiCitySearch.flightCombinations(destinations, home);

        // Collect unique (origin, dest, date) triplets across all permutations.
        // Key format: "ORIG|DEST|YYYY-MM-DD" — the LinkedHashMap preserves insertion
        // order, which keeps log output readable when debugging.
        LinkedHashMap<String, LegTriplet> uniqueTriplets = new LinkedHashMap<>();

        for (String[] perm : permutations) {
            LocalDate[] dates = MultiCitySearch.computeLegDates(perm, startDate, daysAtAirport);
            for (int i = 0; i < perm.length - 1; i++) {
                String key = perm[i] + "|" + perm[i + 1] + "|" + dates[i];
                uniqueTriplets.putIfAbsent(key, new LegTriplet(perm[i], perm[i + 1], dates[i]));
            }
        }

        return new ArrayList<>(uniqueTriplets.values());
    }

    /**
     * Prices each leg with RouteStack.
     *
     * @param legs          Legs from legsToPrice
     * @param airportStore  Used to resolve Airport objects by code
     * @param client        Authenticated RouteStack client
     * @return Flight index for MultiCitySearch.searchOnDates
     */
    public static HashMap<String, ArrayList<Flight>> build(
            List<LegTriplet> legs, AirportStore airportStore, RouteStackClient client) throws Exception {

        client.createSession();

        HashMap<String, ArrayList<Flight>> flightIndex = new HashMap<>();

        for (LegTriplet leg : legs) {
            List<RouteStackFare> fares = client.searchFlight(leg.origin, leg.destination, leg.date);
            if (fares.isEmpty()) continue;

            Airport originAirport = airportStore.getAirportByCode(leg.origin);
            Airport destAirport   = airportStore.getAirportByCode(leg.destination);

            // If either airport is unknown to us (not in our DB), skip — the permutation
            // that uses this leg will simply be filtered out as having no valid flights.
            if (originAirport == null || destAirport == null) continue;

            ArrayList<Flight> flights = new ArrayList<>();
            flightIndex.put(MultiCitySearch.datedKey(leg.origin, leg.destination, leg.date), flights);

            for (RouteStackFare fare : fares) {
                Flight flight = new Flight(
                        originAirport,
                        destAirport,
                        fare.getDepartureTime(),
                        fare.getArrivalTime(),
                        fare.getDurationMinutes(),
                        fare.getFlightNumber(),
                        fare.getPrice());
                flight.setAirlineName(fare.getAirline());
                flights.add(flight);
            }
        }

        return flightIndex;
    }

    public record LegTriplet(String origin, String destination, LocalDate date) {}
}
