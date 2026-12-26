package com.kristian.flightsearch;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.models.Flight;

/** Tests for the flight network the browser searches. */
class FlightNetworkTest {

    private static final Airport GATWICK = new Airport("LGW", "London Gatwick Airport", 51.15, -0.19, 0, 0, "London",
            "United Kingdom", "EGKK", "Europe/London", 0);
    private static final Airport FIUMICINO = new Airport("FCO", "Fiumicino Airport", 41.8, 12.24, 0, 0, "Rome",
            "Italy", "LIRF", "Europe/Rome", 1);

    private static Flight flight(Airport from, Airport to, String number, String airline) {
        Flight flight = new Flight(from, to, LocalTime.of(6, 30), LocalTime.of(8, 30), 120, number, 75);
        flight.setAirlineName(airline);
        return flight;
    }

    @Test
    void shouldDescribeAFlightByItsPlaceInTheLists() {
        FlightNetwork network = FlightNetwork.from(List.of(flight(GATWICK, FIUMICINO, "U21299", "easyJet")), null);
        assertEquals(List.of(0, 1, 0, "U21299", 390, 120L, 75), network.flights().get(0));
    }

    @Test
    void shouldListEachAirportOnce() {
        FlightNetwork network = FlightNetwork.from(List.of(
                flight(GATWICK, FIUMICINO, "U21299", "easyJet"), flight(FIUMICINO, GATWICK, "U21300", "easyJet")), null);
        assertEquals(List.of("LGW", "FCO"), network.airports().stream().map(FlightNetwork.AirportEntry::code).toList());
    }

    @Test
    void shouldAddTheCityToAnAirportNamedWithoutIt() {
        FlightNetwork network = FlightNetwork.from(List.of(flight(GATWICK, FIUMICINO, "U21299", "easyJet")), null);
        assertEquals("Rome Fiumicino", network.airports().get(1).name());
    }

    @Test
    void shouldUseTheAirlineCodeWhenTheNameIsMissing() {
        FlightNetwork network = FlightNetwork.from(List.of(flight(GATWICK, FIUMICINO, "U21299", null)), null);
        assertEquals(List.of("U2"), network.airlines());
    }

    @Test
    void shouldPriceFlightsForTheDate() {
        FlightNetwork network = FlightNetwork.from(
                List.of(flight(GATWICK, FIUMICINO, "U21299", "easyJet")), LocalDate.of(2027, 8, 6));
        assertTrue((int) network.flights().get(0).get(6) > 75);
    }
}
