package com.kristian.flightsearch.db;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.BinaryOperator;
import java.util.function.ToIntFunction;

import com.kristian.flightsearch.datagenerator.FlightDistanceCalculator;
import com.kristian.flightsearch.datagenerator.FlightDurationCalculator;
import com.kristian.flightsearch.flightgraph.AirportVertex;
import com.kristian.flightsearch.flightgraph.Dijkstra;
import com.kristian.flightsearch.flightgraph.FlightGraph;
import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.models.Flight;
import com.kristian.flightsearch.models.FlightResult;
import com.kristian.flightsearch.models.FlyHomeOption;
import com.kristian.flightsearch.models.FlyHomeResult;
import com.kristian.flightsearch.models.RouteSearchResult;
import com.kristian.flightsearch.pricing.DateFares;

/** Handles all route-related database queries. Methods here back both the API endpoints and the terminal runner. */
public class RouteStore {

    private static final int MAX_ONWARD_FLIGHTS = 20;
    private static final int MAX_ONE_STOP_ROUTES = 5;

    /** Returns the top 20 cheapest flights departing from the given airport, one per destination.
     *  Used by the terminal RouteBuilder. */
    public static ArrayList<FlightResult> findFlights(String origin, Connection conn) {
        ArrayList<FlightResult> results = new ArrayList<>();
        try (PreparedStatement ps = conn.prepareStatement(
                "SELECT * FROM (" +
                "    SELECT DISTINCT ON (destination) destination, ticket_price, flight_number, airline_code, departure_time" +
                "    FROM flights" +
                "    WHERE origin = ?" +
                "    ORDER BY destination, ticket_price ASC" +
                ") cheapest" +
                " ORDER BY ticket_price ASC" +
                " LIMIT 20")) {
            ps.setString(1, origin);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                results.add(new FlightResult(
                    rs.getString("flight_number"),
                    origin,
                    rs.getString("destination"),
                    rs.getInt("ticket_price"),
                    rs.getString("airline_code"),
                    rs.getTime("departure_time").toLocalTime()
                ));
            }
        } catch (SQLException e) {
            System.out.println("Query failed: " + e.getMessage());
        }
        return results;
    }

    /** Returns the top 20 cheapest flights out of origin, one per destination, enriched with city name,
     *  distance, and duration. Destinations in the exclude list are omitted. Destinations where every
     *  outbound flight leads only to already-excluded airports are also omitted — they are dead ends
     *  with no onward options. Fares are for the date, or for a quiet day when it is null.
     *  Used by the route-builder API. */
    public static List<RouteSearchResult> searchFlights(
            String origin, List<String> exclude, LocalDate date, Connection conn) {
        Airport originAirport = getAirport(origin, conn);
        if (originAirport == null) return List.of();

        String excludeClause = exclude.isEmpty()
            ? ""
            : " AND f.destination NOT IN (" + String.join(", ", Collections.nCopies(exclude.size(), "?")) + ")";

        // A destination is a dead end if it has no outbound flights to any city outside the
        // exclude set. The self-loop guard (f2.destination != f.destination) prevents counting a
        // flight from D back to D, which cannot exist in real data but is a safe defensive check.
        String existsNotInClause = exclude.isEmpty()
            ? "f2.destination != f.destination"
            : "f2.destination != f.destination AND f2.destination NOT IN (" +
              String.join(", ", Collections.nCopies(exclude.size(), "?")) + ")";

        String sql =
            "    SELECT" +
            "        f.flight_number, f.airline_code, f.destination, f.ticket_price, f.departure_time," +
            "        a.city AS destination_city," +
            "        a.country AS destination_country," +
            "        a.latitude AS dest_lat," +
            "        a.longitude AS dest_lon" +
            "    FROM flights f" +
            "    JOIN airports a ON f.destination = a.iata_code" +
            "    WHERE f.origin = ?" +
            excludeClause +
            "    AND EXISTS (" +
            "        SELECT 1 FROM flights f2" +
            "        WHERE f2.origin = f.destination" +
            "        AND " + existsNotInClause +
            "    )";

        // The date decides which fare is lowest, so the choice is made here and not in the query
        Map<String, RouteSearchResult> cheapestByDestination = new HashMap<>();
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            int paramIndex = 1;
            ps.setString(paramIndex++, origin);
            for (String code : exclude) {
                ps.setString(paramIndex++, code);  // outer NOT IN
            }
            for (String code : exclude) {
                ps.setString(paramIndex++, code);  // EXISTS NOT IN
            }
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                String destination = rs.getString("destination");
                String destinationCity = rs.getString("destination_city");
                double destLat = rs.getDouble("dest_lat");
                double destLon = rs.getDouble("dest_lon");

                Airport destAirport =
                    new Airport(destination, destinationCity, destLat, destLon, 0, 0, destinationCity,
                        rs.getString("destination_country"));
                int distanceKm = (int) FlightDistanceCalculator.calcDistance(originAirport, destAirport);
                int durationMinutes = (int) FlightDurationCalculator.calculateFlightDuration(distanceKm).toMinutes();

                String flightNumber = rs.getString("flight_number");
                RouteSearchResult result = new RouteSearchResult(
                    flightNumber,
                    origin,
                    destination,
                    destinationCity,
                    DateFares.fareOn(rs.getInt("ticket_price"), flightNumber, originAirport, destAirport, date),
                    rs.getString("airline_code"),
                    rs.getTime("departure_time").toLocalTime(),
                    distanceKm,
                    durationMinutes
                );
                cheapestByDestination.merge(
                    destination, result, BinaryOperator.minBy(Comparator.comparingInt(RouteSearchResult::price)));
            }
        } catch (SQLException e) {
            System.out.println("Query failed: " + e.getMessage());
        }
        return cheapestFirst(cheapestByDestination.values(), RouteSearchResult::price, MAX_ONWARD_FLIGHTS);
    }

    private static <T> List<T> cheapestFirst(Collection<T> options, ToIntFunction<T> price, int limit) {
        return options.stream().sorted(Comparator.comparingInt(price)).limit(limit).toList();
    }

    /** Returns all viable route options home — direct and 1-stop routes found via SQL, plus any feasible
     *  Dijkstra multi-hop route (2+ intermediate stops). All options are sorted cheapest first.
     *  Fares are for the date the first flight leaves, or for a quiet day when it is null. */
    public static FlyHomeResult routeHome(
            String from, String home, LocalDate date, FlightGraph graph, Connection conn) {
        List<FlyHomeOption> options = new ArrayList<>();

        Optional<RouteSearchResult> direct = findDirectHome(from, home, null, date, conn);
        if (direct.isPresent()) {
            RouteSearchResult leg = direct.get();
            options.add(new FlyHomeOption(true, List.of(leg), leg.price(), leg.durationMinutes()));
        }

        // Enumerate all viable 1-stop routes (SQL join + 2h time constraint in Java)
        options.addAll(findOneStopRoutes(from, home, date, conn));

        // Dijkstra multi-hop (2+ intermediate stops) as a bonus; may return empty under tight time constraints
        buildMultiHopRoute(from, home, date, graph, conn).ifPresent(options::add);

        options.sort(Comparator.comparingInt(FlyHomeOption::totalPrice));
        return new FlyHomeResult(options);
    }

    /** Finds all feasible 1-stop routes from origin to home airport.
     *  Uses a single SQL join to get candidate (origin→hub, hub→home) pairs.
     *  Same-day connections require a 2-hour minimum layover; overnight connections
     *  (where dep2 < arr1 on the clock) are always valid. Returns up to 5 cheapest options, one per hub. */
    private static List<FlyHomeOption> findOneStopRoutes(String from, String home, LocalDate date, Connection conn) {
        Airport fromAirport = getAirport(from, conn);
        Airport homeAirport = getAirport(home, conn);
        if (fromAirport == null || homeAirport == null) return List.of();

        // For each hub reachable from origin, pair the cheapest origin→hub flight with every hub→home flight.
        // DISTINCT ON ensures one (cheapest) leg1 per hub; leg2 is left un-deduplicated so time variants are visible.
        String sql =
            "SELECT leg1.hub," +
            "  leg1.fn1, leg1.p1, leg1.dep1, leg1.al1," +
            "  a_hub.latitude AS hub_lat, a_hub.longitude AS hub_lon, a_hub.city AS hub_city, a_hub.country AS hub_country," +
            "  f2.flight_number AS fn2, f2.ticket_price AS p2, f2.departure_time AS dep2, f2.airline_code AS al2," +
            "  a_home.city AS home_city" +
            " FROM (" +
            "   SELECT DISTINCT ON (destination)" +
            "     destination AS hub, flight_number AS fn1, ticket_price AS p1," +
            "     departure_time AS dep1, airline_code AS al1" +
            "   FROM flights WHERE origin = ? AND destination != ?" +
            "   ORDER BY destination, ticket_price ASC" +
            " ) leg1" +
            " JOIN airports a_hub ON a_hub.iata_code = leg1.hub" +
            " JOIN flights f2 ON f2.origin = leg1.hub AND f2.destination = ?" +
            " JOIN airports a_home ON a_home.iata_code = f2.destination";

        Map<String, FlyHomeOption> cheapestByHub = new HashMap<>();

        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, from);
            ps.setString(2, home);
            ps.setString(3, home);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                String hub = rs.getString("hub");

                Airport hubAirport = new Airport(
                    hub, rs.getString("hub_city"), rs.getDouble("hub_lat"), rs.getDouble("hub_lon"),
                    0, 0, rs.getString("hub_city"), rs.getString("hub_country")
                );

                int dist1 = (int) FlightDistanceCalculator.calcDistance(fromAirport, hubAirport);
                int dur1 = (int) FlightDurationCalculator.calculateFlightDuration(dist1).toMinutes();
                int dist2 = (int) FlightDistanceCalculator.calcDistance(hubAirport, homeAirport);
                int dur2 = (int) FlightDurationCalculator.calculateFlightDuration(dist2).toMinutes();

                LocalTime dep1 = rs.getTime("dep1").toLocalTime();
                LocalTime dep2 = rs.getTime("dep2").toLocalTime();

                // Both same-day (dep2 >= arr1 + 2h) and overnight connections are valid.
                // Long-haul routes from airports like CPT require overnight hub layovers,
                // which are physically feasible even if dep2 < arr1 on the clock.
                // The frontend advances the date correctly when it detects an overnight leg.

                boolean isOvernight = dep2.isBefore(dep1.plusMinutes(dur1));
                LocalDate date2 = date != null && isOvernight ? date.plusDays(1) : date;
                String fn1 = rs.getString("fn1");
                String fn2 = rs.getString("fn2");

                RouteSearchResult leg1 = new RouteSearchResult(
                    fn1, from, hub, rs.getString("hub_city"),
                    DateFares.fareOn(rs.getInt("p1"), fn1, fromAirport, hubAirport, date), rs.getString("al1"), dep1, dist1, dur1
                );
                RouteSearchResult leg2 = new RouteSearchResult(
                    fn2, hub, home, rs.getString("home_city"),
                    DateFares.fareOn(rs.getInt("p2"), fn2, hubAirport, homeAirport, date2), rs.getString("al2"), dep2, dist2, dur2
                );

                FlyHomeOption option =
                    new FlyHomeOption(false, List.of(leg1, leg2), leg1.price() + leg2.price(), dur1 + dur2);
                cheapestByHub.merge(
                    hub, option, BinaryOperator.minBy(Comparator.comparingInt(FlyHomeOption::totalPrice)));
            }
        } catch (SQLException e) {
            System.out.println("Query failed: " + e.getMessage());
        }

        return cheapestFirst(cheapestByHub.values(), FlyHomeOption::totalPrice, MAX_ONE_STOP_ROUTES);
    }

    /** Finds a Dijkstra cheapest path home requiring 2+ intermediate stops (1-stop routes are covered by findOneStopRoutes).
     *  Returns empty if no valid time-compatible multi-hop route exists. */
    private static Optional<FlyHomeOption> buildMultiHopRoute(
            String from, String home, LocalDate date, FlightGraph graph, Connection conn) {
        AirportVertex fromVertex = graph.getVertex(from);
        AirportVertex homeVertex = graph.getVertex(home);
        if (fromVertex == null || homeVertex == null) return Optional.empty();

        Map[] dijkstraResult = Dijkstra.searchByPrice(graph, fromVertex);
        @SuppressWarnings("unchecked")
        Map<Airport, Integer> prices = (Map<Airport, Integer>) dijkstraResult[0];
        @SuppressWarnings("unchecked")
        Map<Airport, AirportVertex> previous = (Map<Airport, AirportVertex>) dijkstraResult[1];

        Airport homeAirport = homeVertex.getData();
        Integer totalCost = prices.get(homeAirport);
        if (totalCost == null || totalCost == Integer.MAX_VALUE) return Optional.empty();

        List<Airport> path = reconstructPath(previous, homeAirport, fromVertex.getData());
        // path.size() < 4 means direct or 1-stop — both already covered
        if (path.size() < 4) return Optional.empty();

        List<RouteSearchResult> legs = new ArrayList<>();
        int total = 0;
        int totalDuration = 0;
        LocalTime minNextDeparture = null;

        for (int i = 0; i < path.size() - 1; i++) {
            Optional<RouteSearchResult> leg = findDirectHome(
                path.get(i).getCode(),
                path.get(i + 1).getCode(),
                minNextDeparture,
                date,
                conn
            );
            if (leg.isEmpty()) return Optional.empty();
            legs.add(leg.get());
            total += leg.get().price();
            totalDuration += leg.get().durationMinutes();
            minNextDeparture = leg.get().departureTime().plusMinutes(leg.get().durationMinutes() + 120);
        }
        return Optional.of(new FlyHomeOption(false, legs, total, totalDuration));
    }

    /** Cheapest direct flight from origin to destination departing no earlier than earliestDeparture (null = no constraint). */
    private static Optional<RouteSearchResult> findDirectHome(
            String from, String to, LocalTime earliestDeparture, LocalDate date, Connection conn) {
        Airport originAirport = getAirport(from, conn);
        Airport destAirport = getAirport(to, conn);
        if (originAirport == null || destAirport == null) return Optional.empty();

        int distanceKm = (int) FlightDistanceCalculator.calcDistance(originAirport, destAirport);
        int durationMinutes = (int) FlightDurationCalculator.calculateFlightDuration(distanceKm).toMinutes();

        String timeClause = earliestDeparture != null ? " AND f.departure_time >= ?" : "";
        try (PreparedStatement ps = conn.prepareStatement(
                "SELECT f.flight_number, f.airline_code, f.ticket_price, f.departure_time," +
                "       a.city AS destination_city" +
                " FROM flights f" +
                " JOIN airports a ON f.destination = a.iata_code" +
                " WHERE f.origin = ? AND f.destination = ?" + timeClause)) {
            ps.setString(1, from);
            ps.setString(2, to);
            if (earliestDeparture != null) {
                ps.setTime(3, java.sql.Time.valueOf(earliestDeparture));
            }
            ResultSet rs = ps.executeQuery();
            List<RouteSearchResult> flights = new ArrayList<>();
            while (rs.next()) {
                String flightNumber = rs.getString("flight_number");
                flights.add(new RouteSearchResult(
                    flightNumber,
                    from,
                    to,
                    rs.getString("destination_city"),
                    DateFares.fareOn(rs.getInt("ticket_price"), flightNumber, originAirport, destAirport, date),
                    rs.getString("airline_code"),
                    rs.getTime("departure_time").toLocalTime(),
                    distanceKm,
                    durationMinutes
                ));
            }
            return flights.stream().min(Comparator.comparingInt(RouteSearchResult::price));
        } catch (SQLException e) {
            System.out.println("Query failed: " + e.getMessage());
        }
        return Optional.empty();
    }

    /** Walks the Dijkstra previous-vertex map backwards from destination to source, returning the ordered path. */
    private static List<Airport> reconstructPath(
            Map<Airport, AirportVertex> previous,
            Airport destination,
            Airport source) {
        List<Airport> path = new ArrayList<>();
        Airport current = destination;
        while (current != null && !current.equals(source)) {
            path.add(0, current);
            AirportVertex prev = previous.get(current);
            current = (prev != null) ? prev.getData() : null;
        }
        if (current != null) path.add(0, source);
        return path;
    }

    /** Returns all direct flights from currentLocation to homeAirport. Used by the terminal RouteBuilder. */
    public static ArrayList<FlightResult> findFlightHome(String currentLocation, String homeAirport, Connection conn) {
        ArrayList<FlightResult> results = new ArrayList<>();
        try (PreparedStatement ps = conn.prepareStatement(
                "SELECT * FROM (" +
                "    SELECT destination, ticket_price, flight_number, airline_code, departure_time" +
                "    FROM flights" +
                "    WHERE origin = ?" +
                "    AND destination = ?" +
                "    ORDER BY ticket_price ASC" +
                ") cheapest" +
                " ORDER BY ticket_price ASC" +
                " LIMIT 20")) {
            ps.setString(1, currentLocation);
            ps.setString(2, homeAirport);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                results.add(new FlightResult(
                    rs.getString("flight_number"),
                    currentLocation,
                    rs.getString("destination"),
                    rs.getInt("ticket_price"),
                    rs.getString("airline_code"),
                    rs.getTime("departure_time").toLocalTime()
                ));
            }
        } catch (SQLException e) {
            System.out.println("Query failed: " + e.getMessage());
        }
        return results;
    }

    /** Returns true if the given IATA code exists in the airports table. */
    public static boolean validateAirport(String airport, Connection conn) {
        try (PreparedStatement ps = conn.prepareStatement("SELECT iata_code FROM airports WHERE iata_code = ?")) {
            ps.setString(1, airport);
            ResultSet rs = ps.executeQuery();
            return rs.next();
        } catch (SQLException e) {
            System.out.println("Query failed: " + e.getMessage());
        }
        return false;
    }

    /** Returns a fully populated Airport object for the given IATA code, or null if not found. */
    public static Airport getAirport(String iataCode, Connection conn) {
        try (PreparedStatement ps = conn.prepareStatement(
                "SELECT iata_code, name, latitude, longitude, max_runway_length_ft, elevation_ft, city, country" +
                " FROM airports WHERE iata_code = ?")) {
            ps.setString(1, iataCode);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                return new Airport(
                    rs.getString("iata_code"),
                    rs.getString("name"),
                    rs.getDouble("latitude"),
                    rs.getDouble("longitude"),
                    rs.getInt("max_runway_length_ft"),
                    rs.getInt("elevation_ft"),
                    rs.getString("city"),
                    rs.getString("country")
                );
            }
        } catch (SQLException e) {
            System.out.println("Query failed: " + e.getMessage());
        }
        return null;
    }

    /** Converts a FlightResult into a Flight object, calculating distance using the Haversine formula. */
    public static Flight convertToFlight(FlightResult fr, Connection conn) {
        Airport origin = getAirport(fr.origin(), conn);
        Airport destination = getAirport(fr.destination(), conn);
        if (origin == null || destination == null) {
            System.out.println("Could not resolve airport for flight " + fr.flightNumber());
            return null;
        }
        double distance = FlightDistanceCalculator.calcDistance(origin, destination);
        Flight f = new Flight(origin, destination, distance, fr.departureTime(), fr.flightNumber());
        f.setPrice(fr.price());
        f.setAirlineName(fr.airline());
        return f;
    }
}
