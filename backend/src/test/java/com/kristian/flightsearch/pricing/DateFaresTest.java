package com.kristian.flightsearch.pricing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;

import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.models.Flight;

/** Tests for the surcharge a flight's date adds to its fare. */
class DateFaresTest {

    private static final int BASE_FARE = 1000;
    private static final LocalDate QUIET_TUESDAY = LocalDate.of(2027, 2, 23);

    private static final Airport LONDON = airport("LHR", 51.5, "United Kingdom");
    private static final Airport ROME = airport("FCO", 41.8, "Italy");
    private static final Airport NEW_YORK = airport("JFK", 40.6, "United States");
    private static final Airport LOS_ANGELES = airport("LAX", 33.9, "United States");
    private static final Airport SYDNEY = airport("SYD", -33.9, "Australia");
    private static final Airport MELBOURNE = airport("MEL", -37.7, "Australia");
    private static final Airport HONG_KONG = airport("HKG", 22.3, "Hong Kong");
    private static final Airport BEIJING = airport("PEK", 40.1, "China");

    private static Airport airport(String code, double latitude, String country) {
        return new Airport(code, code, latitude, 0, 0, 0, code, country);
    }

    private static int fare(Airport from, Airport to, LocalDate date) {
        return DateFares.fareOn(BASE_FARE, "BA100", from, to, date);
    }

    private static IntStream faresThroughTheYear(Airport from, Airport to) {
        return LocalDate.of(2027, 1, 1).datesUntil(LocalDate.of(2028, 1, 1)).mapToInt(date -> fare(from, to, date));
    }

    @Test
    void shouldGiveTheSameFareForTheSameFlightAndDate() {
        assertEquals(fare(LONDON, ROME, QUIET_TUESDAY), fare(LONDON, ROME, QUIET_TUESDAY));
    }

    @Test
    void shouldNeverChargeLessThanTheBaseFare() {
        assertTrue(faresThroughTheYear(LONDON, ROME).min().getAsInt() >= BASE_FARE);
    }

    @Test
    void shouldNeverChargeMoreThanTheHighestSurcharge() {
        assertTrue(faresThroughTheYear(NEW_YORK, LOS_ANGELES).max().getAsInt() <= BASE_FARE * 1.9);
    }

    @Test
    void shouldChargeMoreInAugustThanFebruaryInTheNorth() {
        assertTrue(fare(LONDON, ROME, LocalDate.of(2027, 8, 3)) > 1.2 * fare(LONDON, ROME, QUIET_TUESDAY));
    }

    @Test
    void shouldChargeMoreInJanuaryThanAugustInTheSouth() {
        assertTrue(fare(SYDNEY, MELBOURNE, LocalDate.of(2027, 1, 12)) > fare(SYDNEY, MELBOURNE, LocalDate.of(2027, 8, 3)));
    }

    @Test
    void shouldChargeMoreOnFridayThanTuesday() {
        assertTrue(fare(LONDON, ROME, LocalDate.of(2027, 2, 26)) > fare(LONDON, ROME, QUIET_TUESDAY));
    }

    @Test
    void shouldChargeMoreJustBeforeChristmas() {
        assertTrue(fare(LONDON, ROME, LocalDate.of(2027, 12, 22)) > 1.2 * fare(LONDON, ROME, LocalDate.of(2027, 12, 8)));
    }

    @Test
    void shouldChargeMoreOnGoodFriday() {
        assertTrue(fare(LONDON, ROME, LocalDate.of(2027, 3, 26)) > 1.1 * fare(LONDON, ROME, LocalDate.of(2027, 3, 12)));
    }

    @Test
    void shouldChargeMoreInTheUnitedStatesBeforeThanksgiving() {
        assertTrue(fare(NEW_YORK, LOS_ANGELES, LocalDate.of(2027, 11, 24))
                > 1.2 * fare(NEW_YORK, LOS_ANGELES, LocalDate.of(2027, 11, 10)));
    }

    @Test
    void shouldNotRaiseEuropeanFaresForThanksgiving() {
        assertTrue(fare(LONDON, ROME, LocalDate.of(2027, 11, 24)) < 1.1 * fare(LONDON, ROME, LocalDate.of(2027, 11, 10)));
    }

    @Test
    void shouldChargeMoreInChinaAtLunarNewYear() {
        assertTrue(fare(HONG_KONG, BEIJING, LocalDate.of(2027, 2, 3)) > 1.2 * fare(HONG_KONG, BEIJING, QUIET_TUESDAY));
    }

    @Test
    void shouldKeepTheBaseFareWithoutADate() {
        assertEquals(BASE_FARE, fare(LONDON, ROME, null));
    }

    @Test
    void shouldLeaveTheOriginalFlightAtItsBaseFare() {
        Flight flight = new Flight(LONDON, ROME, LocalTime.of(9, 0), LocalTime.of(11, 30), 150, "BA100", BASE_FARE);
        DateFares.pricedOn(flight, LocalDate.of(2027, 8, 6));
        assertEquals(BASE_FARE, flight.getPrice());
    }

    @Test
    void shouldKeepTheAircraftOnAPricedFlight() {
        Flight flight = new Flight(LONDON, ROME, LocalTime.of(9, 0), LocalTime.of(11, 30), 150, "BA100", BASE_FARE);
        flight.setAircraftName("Airbus A320");
        assertEquals("Airbus A320", DateFares.pricedOn(flight, LocalDate.of(2027, 8, 6)).getAircraftName());
    }
}
