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
 * The returned map has the same structure as the DB-backed flightIndex used throughout
 * the rest of the backend ("ORIGINDEST" → list of flights), so MultiCitySearch can
 * consume it without modification.
 *
 * To minimise API token usage, all permutations of the given destinations are enumerated
 * up front and their per-leg departure dates computed. Only unique (origin, destination,
 * date) triplets are queried — many permutations share legs when days-per-city is uniform.
 */
public class RouteStackFlightIndexBuilder {

    private RouteStackFlightIndexBuilder() {}

    /**
     * Queries RouteStack for every unique leg required to price all permutations of the
     * given destinations and returns a flight index ready for MultiCitySearch.
     *
     * @param home           Home airport code
     * @param destinations   Destination airport codes to visit
     * @param startDate      Departure date of the first leg
     * @param daysAtAirport  Map from airport code to number of full days spent there
     * @param airportStore   Used to resolve Airport objects by code
     * @param client         Authenticated RouteStack client
     * @return Flight index keyed by concatenated airport codes (e.g. "JFKLAX")
     */
    public static HashMap<String, ArrayList<Flight>> build(
            String home,
            String[] destinations,
            LocalDate startDate,
            Map<String, Integer> daysAtAirport,
            AirportStore airportStore,
            RouteStackClient client) throws Exception {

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

        // Query RouteStack once per unique triplet
        client.createSession();

        Map<String, List<RouteStackFare>> faresByTriplet = new HashMap<>();
        for (Map.Entry<String, LegTriplet> entry : uniqueTriplets.entrySet()) {
            LegTriplet leg = entry.getValue();
            List<RouteStackFare> fares = client.searchFlight(leg.origin, leg.destination, leg.date);
            faresByTriplet.put(entry.getKey(), fares);
        }

        // Build the flight index. For each unique (origin, dest, date) triplet we got
        // fares for, add a Flight per fare under the "ORIGINDEST" key.
        // Multiple triplets for the same (origin, dest) pair at different dates all
        // contribute to the same index key — the multi-city search filters by date at
        // response time, not here.
        HashMap<String, ArrayList<Flight>> flightIndex = new HashMap<>();

        for (Map.Entry<String, LegTriplet> entry : uniqueTriplets.entrySet()) {
            LegTriplet leg = entry.getValue();
            List<RouteStackFare> fares = faresByTriplet.getOrDefault(entry.getKey(), List.of());
            if (fares.isEmpty()) continue;

            Airport originAirport = airportStore.getAirportByCode(leg.origin);
            Airport destAirport   = airportStore.getAirportByCode(leg.destination);

            // If either airport is unknown to us (not in our DB), skip — the permutation
            // that uses this leg will simply be filtered out as having no valid flights.
            if (originAirport == null || destAirport == null) continue;

            String indexKey = leg.origin + leg.destination;
            ArrayList<Flight> flights = flightIndex.computeIfAbsent(indexKey, k -> new ArrayList<>());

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

    private record LegTriplet(String origin, String destination, LocalDate date) {}
}
