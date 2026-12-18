package com.kristian.flightsearch.routestack;

import com.kristian.flightsearch.db.AirportStore;
import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.models.Flight;
import com.kristian.flightsearch.multicitysearch.MultiCitySearch;
import com.kristian.flightsearch.multicitysearch.MultiCitySearch.DatedLeg;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;

/**
 * Builds a flight index from live RouteStack data for a specific multi-city search.
 *
 * The index retains the departure date so the optimiser cannot mix offers from
 * different dates for the same airport pair.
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
     * @return Flight index keyed by origin, destination and departure date
     */
    public static Map<DatedLeg, ArrayList<Flight>> build(
            String home,
            String[] destinations,
            LocalDate startDate,
            Map<String, Integer> daysAtAirport,
            AirportStore airportStore,
            RouteStackClient client) throws Exception {

        var uniqueLegs = new LinkedHashSet<DatedLeg>();
        for (String[] perm : MultiCitySearch.flightCombinations(destinations, home)) {
            uniqueLegs.addAll(MultiCitySearch.datedLegs(perm, startDate, daysAtAirport));
        }

        client.createSession();
        var flightIndex = new HashMap<DatedLeg, ArrayList<Flight>>();

        for (DatedLeg leg : uniqueLegs) {
            Airport originAirport = airportStore.getAirportByCode(leg.origin());
            Airport destAirport = airportStore.getAirportByCode(leg.destination());
            if (originAirport == null || destAirport == null) continue;

            List<RouteStackFare> fares = client.searchFlight(leg.origin(), leg.destination(), leg.date());
            if (fares.isEmpty()) continue;

            var flights = new ArrayList<Flight>(fares.size());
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
            flightIndex.put(leg, flights);
        }

        return flightIndex;
    }
}
