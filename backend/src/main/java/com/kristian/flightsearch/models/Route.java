package com.kristian.flightsearch.models;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.models.Flight;
import com.kristian.flightsearch.pricing.DateFares;

public class Route {
    private String[] airports;
    private ArrayList<ArrayList<Flight>> flights;
    private int cheapestTotalPrice;
    private long shortestTotalDurationMinutes;

    // Connection metadata — null for direct-only routes
    private String[] intendedAirports;
    private boolean[] isConnectionLeg;
    private int[] minConnectionMinutes;
    private boolean[] isOvernightConnectionLeg;

    /*flights is a double arraylist as it stores all of the options per leg
    For example: LHR-->JFK is a leg, but there may be n options to pick from
    so for a route LHR-->JFK-->FCO-->LHR there could be 3 legs * 5 flights per leg to pick from */

    public Route(String[] airports, ArrayList<ArrayList<Flight>> flights){
        this.airports = airports;
        this.flights = flights;
        cheapestTotalPrice = 0;

        // Calculate cheapest total price and shortest total duration across all legs
        for (int i = 0; i < flights.size(); i++){
            int cheapestLegPrice = Integer.MAX_VALUE;
            long shortestLegDuration = Long.MAX_VALUE;

            for (Flight f : flights.get(i)){
                if (f.getPrice() < cheapestLegPrice) cheapestLegPrice = f.getPrice();
                long mins = f.getDuration().toMinutes();
                if (mins < shortestLegDuration) shortestLegDuration = mins;
            }
            cheapestTotalPrice += cheapestLegPrice;
            shortestTotalDurationMinutes += shortestLegDuration;
        }
    }

    public Route(String[] airports, ArrayList<ArrayList<Flight>> flights,
                 String[] intendedAirports, boolean[] isConnectionLeg) {
        this(airports, flights);
        this.intendedAirports = intendedAirports;
        this.isConnectionLeg = isConnectionLeg;
    }

    public void printRoutes(Route r){
        String printedRoute = "";
        for (int i = 0; i < airports.length; i++){
            printedRoute += airports[i];
            if (i == airports.length - 1){
                printedRoute += "-->";
            }
        }
        System.out.println(printedRoute);
    }

    public void printRoutesWithPrices(Route r){
        String printedRoute = "";
        for (int i = 0; i < airports.length; i++){
            printedRoute += airports[i];
            if (i != airports.length - 1){
                printedRoute += "-->";
            }
        }
        System.out.println(printedRoute + " Total Price: $" + r.getCheapestTotalPrice());
    }

    public static void main(String[] args) {
        Airport yyz = new Airport("YYZ", "Toronto Pearson", 43.67, -79.63, 11120, 173, "Toronto", "Canada");
        Airport jfk = new Airport("JFK", "John F Kennedy", 40.64, -73.78, 14511, 13, "New York", "USA");
        Airport lax = new Airport("LAX", "Los Angeles Intl", 33.94, -118.41, 12091, 38, "Los Angeles", "USA");

        String[] airports = {"YYZ", "JFK", "LAX", "YYZ"};

        // Leg 1: YYZ -> JFK (2 options)
        Flight yyzJfk1 = new Flight(yyz, jfk, 550, LocalTime.of(8, 0), "AC 1001");
        yyzJfk1.setPrice(200);
        Flight yyzJfk2 = new Flight(yyz, jfk, 550, LocalTime.of(14, 0), "AC 1002");
        yyzJfk2.setPrice(150);  // cheaper

        // Leg 2: JFK -> LAX (3 options)
        Flight jfkLax1 = new Flight(jfk, lax, 3974, LocalTime.of(9, 0), "AA 2001");
        jfkLax1.setPrice(400);
        Flight jfkLax2 = new Flight(jfk, lax, 3974, LocalTime.of(13, 0), "DL 2002");
        jfkLax2.setPrice(350);  // cheapest
        Flight jfkLax3 = new Flight(jfk, lax, 3974, LocalTime.of(18, 0), "UA 2003");
        jfkLax3.setPrice(375);

        // Leg 3: LAX -> YYZ (2 options)
        Flight laxYyz1 = new Flight(lax, yyz, 3500, LocalTime.of(10, 0), "AC 3001");
        laxYyz1.setPrice(500);
        Flight laxYyz2 = new Flight(lax, yyz, 3500, LocalTime.of(19, 0), "WN 3002");
        laxYyz2.setPrice(380);  // cheaper

        ArrayList<ArrayList<Flight>> legOptions = new ArrayList<>();
        legOptions.add(new ArrayList<>(List.of(yyzJfk1, yyzJfk2)));
        legOptions.add(new ArrayList<>(List.of(jfkLax1, jfkLax2, jfkLax3)));
        legOptions.add(new ArrayList<>(List.of(laxYyz1, laxYyz2)));

        // Expected cheapest total: 150 + 350 + 380 = 880
        Route route = new Route(airports, legOptions);
        System.out.println("Cheapest total price: $" + route.getCheapestTotalPrice());
        System.out.println("Expected: $880");
    }


    public String[] getAirports(){
        return this.airports;
    }
    public ArrayList<ArrayList<Flight>> getFlights(){
        return this.flights;
    }
    public int getCheapestTotalPrice(){
        return this.cheapestTotalPrice;
    }
    public void setCheapestTotalPrice(int cheapestTotalPrice){
        this.cheapestTotalPrice = cheapestTotalPrice;
    }
    public long getShortestTotalDurationMinutes(){
        return this.shortestTotalDurationMinutes;
    }

    // Returns the intended airports (without connection airports). Falls back to the
    // full airports array for direct-only routes that have no connection metadata.
    public String[] getIntendedAirports() {
        return intendedAirports != null ? intendedAirports : airports;
    }

    public void setConnectionMetadata(int[] minConnectionMinutes, boolean[] isOvernightConnectionLeg) {
        this.minConnectionMinutes = minConnectionMinutes;
        this.isOvernightConnectionLeg = isOvernightConnectionLeg;
    }

    public boolean isConnectionLeg(int i) {
        return isConnectionLeg != null && isConnectionLeg[i];
    }

    public int getMinConnectionMinutes(int i) {
        return minConnectionMinutes != null ? minConnectionMinutes[i] : 0;
    }

    /** Returns the layover in minutes between the cheapest inbound and cheapest outbound flight at the connection. */
    public int computeConnectionMinutes(int legIndex) {
        if (legIndex + 1 >= flights.size()) return 0;
        Flight cheapestInbound  = flights.get(legIndex).stream().min(Comparator.comparingInt(Flight::getPrice)).orElse(null);
        Flight cheapestOutbound = flights.get(legIndex + 1).stream().min(Comparator.comparingInt(Flight::getPrice)).orElse(null);
        if (cheapestInbound == null || cheapestOutbound == null) return 0;
        int gap = cheapestOutbound.getDepartureTime().toSecondOfDay() / 60
                - cheapestInbound.getArrivalTime().toSecondOfDay() / 60;
        if (gap < 0) gap += 24 * 60; // overnight wrap
        return gap;
    }

    public boolean isOvernightConnectionLeg(int i) {
        if (!isConnectionLeg(i) || i + 1 >= flights.size()) return false;
        Flight cheapestInbound  = flights.get(i).stream().min(Comparator.comparingInt(Flight::getPrice)).orElse(null);
        Flight cheapestOutbound = flights.get(i + 1).stream().min(Comparator.comparingInt(Flight::getPrice)).orElse(null);
        if (cheapestInbound == null || cheapestOutbound == null) return false;
        return cheapestOutbound.getDepartureTime().toSecondOfDay() < cheapestInbound.getArrivalTime().toSecondOfDay();
    }

    /**
     * The date each leg is flown, including connection legs. A connection leaves on the day the flight
     * before it did, or the next day if it is overnight. Any other leg waits until the stay is over.
     */
    public LocalDate[] computeLegDates(LocalDate departureDate, Map<String, Integer> daysAtAirport) {
        LocalDate[] legDates = new LocalDate[flights.size()];
        LocalDate current = departureDate;
        for (int i = 0; i < flights.size(); i++) {
            legDates[i] = current;
            if (isConnectionLeg(i)) {
                current = current.plusDays(isOvernightConnectionLeg(i) ? 1 : 0);
            } else {
                current = current.plusDays(daysAtAirport.getOrDefault(airports[i + 1], 0) + 1);
            }
        }
        return legDates;
    }

    /** The same route with each leg's flights at their fares for that leg's date. */
    public Route pricedOn(LocalDate[] legDates) {
        ArrayList<ArrayList<Flight>> pricedFlights = new ArrayList<>();
        for (int i = 0; i < flights.size(); i++) {
            pricedFlights.add(DateFares.pricedOn(flights.get(i), legDates[i]));
        }
        Route priced = new Route(airports, pricedFlights, intendedAirports, isConnectionLeg);
        priced.setConnectionMetadata(minConnectionMinutes, isOvernightConnectionLeg);
        return priced;
    }

    public boolean hasConnections() {
        if (isConnectionLeg == null) return false;
        for (boolean b : isConnectionLeg) {
            if (b) return true;
        }
        return false;
    }
}
