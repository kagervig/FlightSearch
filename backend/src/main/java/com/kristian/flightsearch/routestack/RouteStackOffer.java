package com.kristian.flightsearch.routestack;

import java.util.List;

/**
 * One live way to fly a route on a date, in the form the browser reads.
 *
 * @param departs local date and time at the origin, as in "2027-06-15T21:30"
 * @param arrives local date and time at the destination
 * @param via     airports where the traveller changes planes, empty for a direct flight
 * @param minutes time from departure to arrival, waits included
 * @param price   US dollars
 */
public record RouteStackOffer(String airline, String flightNumber, String departs, String arrives, List<String> via,
        long minutes, int price) {}
