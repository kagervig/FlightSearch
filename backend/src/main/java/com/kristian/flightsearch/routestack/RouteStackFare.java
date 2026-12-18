package com.kristian.flightsearch.routestack;

import java.time.LocalTime;

/**
 * A single flight offer returned by the RouteStack flight_search tool.
 * Covers both direct and multi-stop itineraries — durationMinutes is the
 * total air time across all segments.
 */
public class RouteStackFare {

    private final String origin;
    private final String destination;
    private final String flightNumber;
    private final String airline;
    private final LocalTime departureTime;
    private final LocalTime arrivalTime;
    private final int price;
    private final int durationMinutes;
    private final int stops;

    public RouteStackFare(
            String origin,
            String destination,
            String flightNumber,
            String airline,
            LocalTime departureTime,
            LocalTime arrivalTime,
            int price,
            int durationMinutes,
            int stops) {
        this.origin = origin;
        this.destination = destination;
        this.flightNumber = flightNumber;
        this.airline = airline;
        this.departureTime = departureTime;
        this.arrivalTime = arrivalTime;
        this.price = price;
        this.durationMinutes = durationMinutes;
        this.stops = stops;
    }

    public String getOrigin()          { return origin; }
    public String getDestination()     { return destination; }
    public String getFlightNumber()    { return flightNumber; }
    public String getAirline()         { return airline; }
    public LocalTime getDepartureTime(){ return departureTime; }
    public LocalTime getArrivalTime()  { return arrivalTime; }
    public int getPrice()              { return price; }
    public int getDurationMinutes()    { return durationMinutes; }
    public int getStops()              { return stops; }
}
