package com.kristian.flightsearch.pricing;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.Month;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.models.Flight;

/**
 * Turns the quiet-day fare in the database into the fare for one date, by adding a surcharge for the
 * season, the day of the week and holidays. The same flight on the same date always costs the same.
 */
public final class DateFares {

    private static final double HIGHEST_SURCHARGE = 1.9;
    private static final double TROPICS_LATITUDE = 23.5;

    // One value per month, for the middle of it. Days in between are blended so that no month starts with a jump.
    private static final double[] NORTHERN_SEASON = {1.00, 1.00, 1.05, 1.10, 1.14, 1.27, 1.38, 1.36, 1.14, 1.08, 1.00, 1.08};
    private static final double[] SOUTHERN_SEASON = {1.34, 1.18, 1.08, 1.08, 1.00, 1.03, 1.08, 1.02, 1.08, 1.08, 1.10, 1.30};
    private static final double[] TROPICAL_SEASON = {1.20, 1.18, 1.14, 1.06, 1.00, 1.04, 1.12, 1.10, 1.00, 1.00, 1.06, 1.20};

    private static final Map<DayOfWeek, Double> WEEKDAYS = Map.of(
            DayOfWeek.MONDAY, 1.06, DayOfWeek.TUESDAY, 1.00, DayOfWeek.WEDNESDAY, 1.00, DayOfWeek.THURSDAY, 1.05,
            DayOfWeek.FRIDAY, 1.15, DayOfWeek.SATURDAY, 1.07, DayOfWeek.SUNDAY, 1.15);

    private static final double CHRISTMAS = 1.35;
    private static final double THANKSGIVING = 1.35;
    private static final double LUNAR_NEW_YEAR = 1.35;
    private static final double EASTER = 1.20;

    private static final int LUNAR_NEW_YEAR_DAYS_EITHER_SIDE = 7;
    // Java has no Chinese calendar. Later years go without this surcharge until they are listed.
    private static final Map<Integer, LocalDate> LUNAR_NEW_YEARS = Map.of(
            2026, LocalDate.of(2026, 2, 17), 2027, LocalDate.of(2027, 2, 6), 2028, LocalDate.of(2028, 1, 26),
            2029, LocalDate.of(2029, 2, 13), 2030, LocalDate.of(2030, 2, 3), 2031, LocalDate.of(2031, 1, 23));
    private static final Set<String> LUNAR_NEW_YEAR_COUNTRIES = Set.of(
            "China", "Hong Kong", "Macau", "Malaysia", "Singapore", "South Korea", "Taiwan", "Vietnam");
    private static final String THANKSGIVING_COUNTRY = "United States";

    private static final double LARGEST_DAILY_VARIATION = 0.06;

    private DateFares() {}

    /** A copy of the flight at its fare for the date. A null date keeps the quiet-day fare. */
    public static Flight pricedOn(Flight flight, LocalDate date) {
        return flight.withPrice(fareOn(
                flight.getPrice(), flight.getFlightNumber(), flight.getOrigin(), flight.getDestination(), date));
    }

    /** Copies of the flights at their fares for the date. */
    public static ArrayList<Flight> pricedOn(List<Flight> flights, LocalDate date) {
        ArrayList<Flight> priced = new ArrayList<>(flights.size());
        for (Flight flight : flights) priced.add(pricedOn(flight, date));
        return priced;
    }

    /** The fare in whole dollars for the date. A null date keeps the quiet-day fare. */
    public static int fareOn(int quietDayFare, String flightNumber, Airport origin, Airport destination, LocalDate date) {
        if (date == null) return quietDayFare;
        double surcharge = seasonBetween(origin, destination, date)
                * WEEKDAYS.get(date.getDayOfWeek())
                * holiday(origin.getCountry(), destination.getCountry(), date)
                * dailyVariation(flightNumber, date);
        // Rounding down keeps the most expensive day within the limit
        return (int) (quietDayFare * Math.min(surcharge, HIGHEST_SURCHARGE));
    }

    /** Both ends count, because a flight home from Rome in August is as busy as the flight there. */
    private static double seasonBetween(Airport origin, Airport destination, LocalDate date) {
        return (season(origin, date) + season(destination, date)) / 2;
    }

    private static double season(Airport airport, LocalDate date) {
        double[] months = seasonFor(airport.getLat());
        double middle = (date.lengthOfMonth() + 1) / 2.0;
        double fromMiddle = (date.getDayOfMonth() - middle) / date.lengthOfMonth();
        int month = date.getMonthValue() - 1;
        int neighbor = Math.floorMod(month + (fromMiddle < 0 ? -1 : 1), months.length);
        return months[month] + (months[neighbor] - months[month]) * Math.abs(fromMiddle);
    }

    private static double[] seasonFor(double latitude) {
        if (Math.abs(latitude) < TROPICS_LATITUDE) return TROPICAL_SEASON;
        return latitude > 0 ? NORTHERN_SEASON : SOUTHERN_SEASON;
    }

    private static double holiday(String originCountry, String destinationCountry, LocalDate date) {
        if (isChristmas(date)) return CHRISTMAS;
        if (isThanksgiving(date) && (THANKSGIVING_COUNTRY.equals(originCountry)
                || THANKSGIVING_COUNTRY.equals(destinationCountry))) return THANKSGIVING;
        if (isLunarNewYear(date) && (LUNAR_NEW_YEAR_COUNTRIES.contains(originCountry)
                || LUNAR_NEW_YEAR_COUNTRIES.contains(destinationCountry))) return LUNAR_NEW_YEAR;
        return isEaster(date) ? EASTER : 1;
    }

    private static boolean isChristmas(LocalDate date) {
        return (date.getMonth() == Month.DECEMBER && date.getDayOfMonth() >= 18)
                || (date.getMonth() == Month.JANUARY && date.getDayOfMonth() <= 4);
    }

    /** From the Tuesday before Thanksgiving to the Monday after it. */
    private static boolean isThanksgiving(LocalDate date) {
        LocalDate thanksgiving = LocalDate.of(date.getYear(), Month.NOVEMBER, 1)
                .with(TemporalAdjusters.dayOfWeekInMonth(4, DayOfWeek.THURSDAY));
        return isWithin(date, thanksgiving.minusDays(2), thanksgiving.plusDays(4));
    }

    private static boolean isLunarNewYear(LocalDate date) {
        LocalDate newYear = LUNAR_NEW_YEARS.get(date.getYear());
        return newYear != null
                && Math.abs(ChronoUnit.DAYS.between(newYear, date)) <= LUNAR_NEW_YEAR_DAYS_EITHER_SIDE;
    }

    /** From the Thursday before Easter Sunday to the Tuesday after it. */
    private static boolean isEaster(LocalDate date) {
        LocalDate easter = easterSunday(date.getYear());
        return isWithin(date, easter.minusDays(3), easter.plusDays(2));
    }

    /** The "anonymous Gregorian" method, whose steps have no everyday meaning. */
    private static LocalDate easterSunday(int year) {
        int a = year % 19;
        int b = year / 100;
        int c = year % 100;
        int d = (19 * a + b - b / 4 - (b - (b + 8) / 25 + 1) / 3 + 15) % 30;
        int e = (32 + 2 * (b % 4) + 2 * (c / 4) - d - c % 4) % 7;
        int f = d + e - 7 * ((a + 11 * d + 22 * e) / 451) + 114;
        return LocalDate.of(year, f / 31, f % 31 + 1);
    }

    private static boolean isWithin(LocalDate date, LocalDate first, LocalDate last) {
        return !date.isBefore(first) && !date.isAfter(last);
    }

    /** A small difference between flights on the same day, which always comes out the same. */
    private static double dailyVariation(String flightNumber, LocalDate date) {
        int steps = 1000;
        // Java defines how a string is hashed, so this holds across restarts. The multiplier spreads
        // out hashes that differ only in the last digit of the date.
        int mixed = (flightNumber + date).hashCode() * 0x9E3779B9;
        return 1 + LARGEST_DAILY_VARIATION * Math.floorMod(mixed >>> 12, steps) / steps;
    }
}
