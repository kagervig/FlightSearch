package com.kristian.flightsearch;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kristian.flightsearch.db.AirportStore;
import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.models.Flight;

/**
 * Every airport and flight in one response, so the browser can compare whole trips without a request for each leg.
 * Flights are rows of numbers that point into the airport and airline lists, which keeps the download small.
 */
public record FlightNetwork(List<AirportEntry> airports, List<String> airlines, List<List<Object>> flights) {

    public record AirportEntry(String code, String name, String city, String country, double lat, double lng,
            String timezone, double utcOffset) {}

    /** Each flight row is: origin, destination, airline, flight number, departure in minutes after midnight, minutes, price. */
    public static FlightNetwork from(Collection<Flight> flights) {
        Map<String, Integer> airportIndex = new HashMap<>();
        Map<String, Integer> airlineIndex = new HashMap<>();
        List<AirportEntry> airports = new ArrayList<>();
        List<String> airlines = new ArrayList<>();
        List<List<Object>> rows = new ArrayList<>(flights.size());

        for (Flight flight : flights) {
            rows.add(List.of(
                    indexOf(flight.getOrigin(), airportIndex, airports),
                    indexOf(flight.getDestination(), airportIndex, airports),
                    airlineIndex.computeIfAbsent(airlineOf(flight), name -> {
                        airlines.add(name);
                        return airlines.size() - 1;
                    }),
                    flight.getFlightNumber(),
                    flight.getDepartureTime().toSecondOfDay() / 60,
                    flight.getDuration().toMinutes(),
                    flight.getPrice()));
        }
        return new FlightNetwork(airports, airlines, rows);
    }

    /** The whole response, so the server can prepare it once instead of on every request. */
    public byte[] toJson() {
        try {
            return new ObjectMapper().writeValueAsBytes(this);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not write the flight network as JSON", e);
        }
    }

    private static int indexOf(Airport airport, Map<String, Integer> index, List<AirportEntry> airports) {
        return index.computeIfAbsent(airport.getCode(), code -> {
            airports.add(new AirportEntry(code, AirportStore.withCity(airport.getName(), airport.getCity()),
                    airport.getCity(), airport.getCountry(), airport.getLat(), airport.getLon(),
                    airport.getTimezone(), airport.getUtcOffset()));
            return airports.size() - 1;
        });
    }

    /** Some airlines in the source data have a code but no name. */
    private static String airlineOf(Flight flight) {
        return flight.getAirlineName() != null ? flight.getAirlineName() : flight.getFlightNumber().substring(0, 2);
    }
}
