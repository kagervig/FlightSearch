package com.kristian.flightsearch;

import java.sql.Connection;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import com.kristian.flightsearch.datagenerator.FlightGenerator;
import com.kristian.flightsearch.db.AirportStore;
import com.kristian.flightsearch.db.ApiUsageStore;
import com.kristian.flightsearch.db.DatabaseManager;
import com.kristian.flightsearch.db.FlightStore;
import com.kristian.flightsearch.db.RouteStore;
import com.kristian.flightsearch.flightgraph.AirportVertex;
import com.kristian.flightsearch.flightgraph.Dijkstra;
import com.kristian.flightsearch.flightgraph.FlightGraph;
import com.kristian.flightsearch.models.Airport;
import com.kristian.flightsearch.models.Flight;
import com.kristian.flightsearch.models.FlightResult;
import com.kristian.flightsearch.models.Route;
import com.kristian.flightsearch.multicitysearch.MultiCitySearch;
import com.kristian.flightsearch.routestack.RouteStackClient;
import com.kristian.flightsearch.routestack.RouteStackFlightIndexBuilder;

import io.javalin.Javalin;
import io.javalin.http.BadRequestResponse;
import io.javalin.http.Context;

public class Server {

    // Static variables hold the data - initialized once at startup, reused for all
    // requests
    // This is efficient because we don't reload data for every request
    private static FlightGraph flightNetwork; // Graph structure: airports connected by flights
    private static AirportStore airportStore; // Provides airport lookup by code
    private static Collection<Flight> allFlights; // Every flight at its quiet-day fare
    private static HashMap<String, ArrayList<Flight>> flightIndex; // Flights indexed by route (e.g., "JFKLAX")

    // Instantiated at startup; getToken() is called lazily on first use.
    // If the env vars are absent the client exists but every call will fail fast with an auth error.
    private static final RouteStackClient routeStackClient = new RouteStackClient(
            System.getenv("ROUTESTACK_API_KEY"),
            System.getenv("ROUTESTACK_API_SECRET"));

    // Matches the RouteStack plan. Raise the variable if the plan changes.
    private static final int ROUTESTACK_MONTHLY_TOKENS =
            Integer.parseInt(System.getenv().getOrDefault("ROUTESTACK_MONTHLY_TOKENS", "1000"));
    private static ApiUsageStore routeStackUsage;

    // RateLimiter(maxRequests, windowMillis): multicity search is expensive (full graph traversal),
    // so 1 req/2 s per IP in DB mode. A live search issues up to 180 external API calls and can
    // take 25-30s, so the limit tightens to 1 req/60s to prevent token exhaustion.
    // Airport search is lightweight but called on every keystroke, so 1 req/1 s;
    // route-builder endpoints are cheap DB queries fired interactively on each hop, so 10 req/10 s;
    // everything else shares a conservative 3 req/60 s.
    private static final RateLimiter MULTICITY_LIMITER = new RateLimiter(1, 2_000);
    private static final RateLimiter LIVE_MULTICITY_LIMITER = new RateLimiter(1, 60_000);
    private static final RateLimiter LIVE_USAGE_LIMITER = new RateLimiter(10, 60_000);
    private static final RateLimiter AIRPORT_SEARCH_LIMITER = new RateLimiter(1, 1_000);
    private static final RateLimiter ROUTE_LIMITER = new RateLimiter(10, 10_000);
    private static final RateLimiter NETWORK_LIMITER = new RateLimiter(10, 60_000);
    private static final RateLimiter DEFAULT_LIMITER = new RateLimiter(3, 60_000);

    public static void main(String[] args) {
        // Step 1: Load all flight data before starting the server
        initializeFlightData();

        // Step 2: Get port from environment variable
        // Railway sets PORT automatically; we default to 8080 for local development
        int port = Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));

        // Step 3: Create Javalin app with CORS enabled
        // CORS (Cross-Origin Resource Sharing) allows your frontend on Vercel
        // to call this API on Railway - without it, browsers block the request
        Javalin app = Javalin.create(config -> {
            config.bundledPlugins.enableCors(cors -> {
                cors.addRule(rule -> rule.anyHost()); // Allow requests from any domain
            });
            config.jsonMapper(new io.javalin.json.JavalinJackson().updateMapper(mapper ->
                mapper.disable(com.fasterxml.jackson.databind.SerializationFeature.WRITE_DATES_AS_TIMESTAMPS)
            ));
        });

        // Reject requests that exceed the per-IP rate limit before they reach any
        // handler.
        // Render sits behind a load balancer, so the real client IP is in
        // X-Forwarded-For.
        app.before(ctx -> {
            String ip = ctx.header("X-Forwarded-For");
            if (ip != null && !ip.isBlank()) {
                ip = ip.split(",")[0].trim();
            } else {
                ip = ctx.ip();
            }

            RateLimiter limiter;
            if (ctx.path().equals("/api/flights/multicity")) {
                limiter = isLiveRequest(ctx) ? LIVE_MULTICITY_LIMITER : MULTICITY_LIMITER;
            } else if (ctx.path().equals("/api/live/usage")) {
                limiter = LIVE_USAGE_LIMITER;
            } else if (ctx.path().equals("/api/airports/search")) {
                limiter = AIRPORT_SEARCH_LIMITER;
            } else if (ctx.path().startsWith("/api/routes/")) {
                limiter = ROUTE_LIMITER;
            } else if (ctx.path().equals("/api/flights/network")) {
                limiter = NETWORK_LIMITER;
            } else {
                limiter = DEFAULT_LIMITER;
            }

            if (!limiter.isAllowed(ip)) {
                ctx.status(429).json(Map.of("error", "Too many requests — please wait a moment and try again"));
                ctx.skipRemainingHandlers();
            }
        });

        // Step 4: Define routes (endpoints)
        // Each route maps a URL pattern to a handler function

        // Health check - Render uses this to know your app is running
        app.get("/health", ctx -> ctx.json(Map.of("status", "ok")));

        // List all airports - useful for populating dropdowns in the frontend
        app.get("/api/airports", Server::getAirports);

        // Search flights between two airports
        // Example: /api/flights/search?from=JFK&to=LAX
        app.get("/api/flights/search", Server::searchFlights);

        // Every airport and flight at once, for screens that compare trips in the browser
        app.get("/api/flights/network", Server::getFlightNetwork);

        // Find cheapest route using Dijkstra's algorithm
        // Example: /api/routes/cheapest?from=JFK
        // Returns cheapest price to reach every other airport from the origin
        app.get("/api/routes/cheapest", Server::findCheapestRoutes);

        // Multi-city search: permute destinations and find valid routes with flights
        // per leg
        // Example: /api/flights/multicity?from=YYZ&destinations=JFK,LAX,FCO
        app.get("/api/flights/multicity", Server::searchMultiCity);

        // Search airports by city name (partial, case-insensitive)
        // Example: /api/airports/search?city=london
        app.get("/api/airports/search", Server::searchAirportsByCity);

        // All distinct airport-to-airport connections in the flight graph
        // Used to render the full network on the Route Map page
        app.get("/api/graph/connections", Server::getGraphConnections);

        // Returns the top 20 cheapest flights departing from the given airport, one per destination.
        // Optional: exclude=A,B,C omits those destinations (visited-city exclusion for route building).
        app.get("/api/routes/search", Server::searchRoutes);

        // Returns cheapest route home — direct if possible, Dijkstra multi-leg otherwise.
        app.get("/api/routes/home", Server::getFlightHome);

        // How many live multi-city searches are left this month. Needs the passphrase header.
        app.get("/api/live/usage", Server::getLiveUsage);

        // Step 5: Start the server
        app.start(port);
        // System.out.println("Server started on port " + port);
        // System.out.println("Endpoints:");
        // System.out.println("  GET /health");
        // System.out.println("  GET /api/airports");
        // System.out.println("  GET /api/flights/search?from=XXX&to=YYY");
        // System.out.println("  GET /api/routes/cheapest?from=XXX");
        // System.out.println("  GET /api/flights/multicity?from=XXX&destinations=YYY,ZZZ");
        // System.out.println("  GET /api/airports/search?city=XXX");
    }

    /**
     * Loads all flight data into memory - runs once at startup
     *
     * This is the same logic as Main.java's main() method, but without the menu.
     * We load everything into static variables so it's available for all requests.
     */
    private static void initializeFlightData() {
        // Connect to database and run migrations
        DatabaseManager.initialize();

        airportStore = new AirportStore(DatabaseManager.getDataSource());
        routeStackUsage = new ApiUsageStore(DatabaseManager.getDataSource(), "routestack", ROUTESTACK_MONTHLY_TOKENS);

        if (!DatabaseManager.areNewTablesPopulated()) {
            System.out
                    .println("WARNING: Database tables are empty. Run backend/scripts/seed_database.sh to load data.");
            System.exit(1);
        }

        Airport[] airports = airportStore.getAirports();

        flightNetwork = FlightGraph.initalizeFlightGraph(airports);

        FlightStore flightStore = new FlightStore(DatabaseManager.getDataSource(), airportStore);
        HashMap<String, Flight> flightList = flightStore.readFlights();

        flightIndex = FlightGenerator.flightMapper(flightList);
        allFlights = flightList.values();

        FlightGraph.addFlightEdges(flightNetwork, flightIndex);

        // System.out.println("Loaded " + airports.length + " airports and " + flightList.size() + " flights");
    }

    /** The optional "date" parameter. Null when it is missing. */
    private static LocalDate getDateParam(Context ctx) {
        String date = ctx.queryParam("date");
        if (date == null || date.isBlank()) return null;
        try {
            return LocalDate.parse(date.trim());
        } catch (DateTimeParseException e) {
            throw new BadRequestResponse("Invalid date format — use YYYY-MM-DD");
        }
    }

    /** GET /api/flights/network?date=2027-07-02 — fares are for the date, or for a quiet day without one. */
    private static void getFlightNetwork(Context ctx) {
        FlightNetwork network = FlightNetwork.from(allFlights, getDateParam(ctx));
        // The flights only change when the server restarts and loads the database again
        ctx.header("Cache-Control", "public, max-age=3600");
        ctx.json(network);
    }

    private static boolean isLiveRequest(Context ctx) {
        return ctx.header(LiveAccess.HEADER) != null;
    }

    /** Answers the request with an error and returns false unless it may spend RouteStack tokens. */
    private static boolean checkLiveAccess(Context ctx) {
        if (!LiveAccess.isAllowed(ctx.header(LiveAccess.HEADER))) {
            ctx.status(401).json(Map.of("error", "Wrong passphrase for live fares"));
            return false;
        }
        if (System.getenv("ROUTESTACK_API_KEY") == null || System.getenv("ROUTESTACK_API_SECRET") == null) {
            ctx.status(503).json(Map.of("error", "Live fares aren't set up on the server"));
            return false;
        }
        return true;
    }

    private static void getLiveUsage(Context ctx) {
        if (!checkLiveAccess(ctx)) return;
        try {
            ctx.json(Map.of(
                "left", routeStackUsage.remaining(LocalDate.now(ZoneOffset.UTC)),
                "limit", routeStackUsage.getMonthlyLimit()
            ));
        } catch (SQLException e) {
            ctx.status(500).json(Map.of("error", "Could not read the live search count"));
        }
    }

    private static void searchRoutes(Context ctx) {
        String origin = ctx.queryParam("origin");
        if (origin == null) {
            ctx.status(400).json(Map.of("error", "origin is required"));
            return;
        }
        String excludeParam = ctx.queryParam("exclude");
        List<String> exclude = (excludeParam != null && !excludeParam.isBlank())
            ? List.of(excludeParam.split(","))
            : List.of();
        LocalDate date = getDateParam(ctx);
        try (Connection conn = DatabaseManager.getDataSource().getConnection()) {
            ctx.json(RouteStore.searchFlights(origin, exclude, date, conn));
        } catch (SQLException e) {
            ctx.status(500).json(Map.of("error", e.getMessage()));
        }
    }

    private static void getFlightHome(Context ctx) {
        String from = ctx.queryParam("from");
        String home = ctx.queryParam("home");
        if (from == null || home == null) {
            ctx.status(400).json(Map.of("error", "from and home are required"));
            return;
        }
        LocalDate date = getDateParam(ctx);
        try (Connection conn = DatabaseManager.getDataSource().getConnection()) {
            ctx.json(RouteStore.routeHome(from, home, date, flightNetwork, conn));
        } catch (SQLException e) {
            ctx.status(500).json(Map.of("error", e.getMessage()));
        }
    }

    /**
     * GET /api/graph/connections
     * Returns all airports and all distinct (undirected) connections between them
     * drawn from the flight graph's edge list. Used to render the full route
     * network.
     */
    private static void getGraphConnections(Context ctx) {
        // Canonical key for undirected deduplication: always put the lexically smaller
        // code first so A-B and B-A collapse to the same entry.
        Set<String> seen = new HashSet<>();
        List<Map<String, String>> connections = new ArrayList<>();
        Set<String> usedCodes = new HashSet<>();

        for (AirportVertex vertex : flightNetwork.getVertices()) {
            for (var edge : vertex.getEdges()) {
                String from = edge.getStart().getData().getCode();
                String to = edge.getEnd().getData().getCode();
                String key = from.compareTo(to) < 0 ? from + "-" + to : to + "-" + from;

                if (seen.add(key)) {
                    Map<String, String> conn = new HashMap<>();
                    conn.put("from", from);
                    conn.put("to", to);
                    connections.add(conn);
                    usedCodes.add(from);
                    usedCodes.add(to);
                }
            }
        }

        // Only include airports that appear in at least one connection
        List<Map<String, Object>> airports = new ArrayList<>();
        for (AirportVertex vertex : flightNetwork.getVertices()) {
            Airport a = vertex.getData();
            if (!usedCodes.contains(a.getCode()))
                continue;
            Map<String, Object> entry = new HashMap<>();
            entry.put("code", a.getCode());
            entry.put("city", a.getCity());
            entry.put("country", a.getCountry());
            entry.put("lat", a.getLat());
            entry.put("lon", a.getLon());
            airports.add(entry);
        }

        ctx.json(Map.of("airports", airports, "connections", connections));
    }

    /**
     * GET /api/airports
     * Returns a JSON array of all airports
     *
     * Example response:
     * [
     * {"code": "JFK", "name": "John F. Kennedy International Airport", "latitude":
     * 40.6413, ...},
     * {"code": "LAX", "name": "Los Angeles International Airport", ...},
     * ...
     * ]
     */
    private static void getAirports(Context ctx) {
        Airport[] airports = airportStore.getAirports();

        // Convert Airport objects to Maps for JSON serialization
        // We do this manually to control exactly what fields are included
        List<Map<String, Object>> result = new ArrayList<>();
        for (Airport airport : airports) {
            result.add(toAirportData(airport));
        }

        // ctx.json() converts the List to JSON and sends it as the response
        ctx.json(result);
    }

    private static Map<String, Object> toAirportData(Airport airport) {
        Map<String, Object> airportData = new HashMap<>();
        airportData.put("code", airport.getCode());
        airportData.put("name", airport.getName());
        airportData.put("latitude", airport.getLat());
        airportData.put("longitude", airport.getLon());
        airportData.put("elevation", airport.getElevation());
        airportData.put("runwayLengthFt", airport.getRunwayLengthFt());
        airportData.put("city", airport.getCity());
        airportData.put("country", airport.getCountry());
        airportData.put("placeName", airportStore.getPlaceName(airport));
        return airportData;
    }

    /**
     * GET /api/airports/search?city=XXX
     * Returns airports whose city, code or name matches the query (case-insensitive, partial
     * match).
     * Returns an empty array if no airports match.
     */
    private static void searchAirportsByCity(Context ctx) {
        String city = ctx.queryParam("city");

        if (city == null || city.isBlank()) {
            ctx.status(400).json(Map.of("error", "Missing or blank 'city' parameter"));
            return;
        }

        Airport[] airports = airportStore.searchByCity(city);

        List<Map<String, Object>> result = new ArrayList<>();
        for (Airport airport : airports) {
            result.add(toAirportData(airport));
        }

        ctx.json(result);
    }

    /**
     * GET /api/flights/search?from=XXX&to=YYY
     * Returns direct flights between two airports
     *
     * Query parameters:
     * from - origin airport code (e.g., "JFK")
     * to - destination airport code (e.g., "LAX")
     *
     * Example response:
     * {
     * "from": "JFK",
     * "to": "LAX",
     * "flights": [
     * {"flightNumber": "AA 1234", "price": 350, "durationMinutes": 330, ...},
     * ...
     * ]
     * }
     */
    private static void searchFlights(Context ctx) {
        // Get query parameters from URL
        String from = ctx.queryParam("from");
        String to = ctx.queryParam("to");
        String sortBy = ctx.queryParam("sortBy");

        // Validate that both parameters were provided
        if (from == null || to == null) {
            ctx.status(400).json(Map.of("error", "Missing 'from' or 'to' parameter"));
            return;
        }

        // Normalize to uppercase (airport codes are always uppercase)
        from = from.toUpperCase();
        to = to.toUpperCase();

        // Validate that the airport codes exist in our data
        if (!airportStore.isValidAirportCode(from)) {
            ctx.status(400).json(Map.of("error", "Invalid origin airport code: " + from));
            return;
        }
        if (!airportStore.isValidAirportCode(to)) {
            ctx.status(400).json(Map.of("error", "Invalid destination airport code: " + to));
            return;
        }

        // Look up flights using our index (O(1) lookup)
        // The key format is "ORIGIN-DESTINATION" (e.g., "JFK-LAX")
        String routeKey = from + "-" + to;
        ArrayList<Flight> flights = flightIndex.get(routeKey);

        // Handle case where no direct flights exist
        if (flights == null || flights.isEmpty()) {
            ctx.json(Map.of(
                    "from", from,
                    "to", to,
                    "flights", new ArrayList<>(),
                    "message", "No direct flights found"));
            return;
        }

        if ("duration".equalsIgnoreCase(sortBy)) {
            flights.sort(Comparator.comparingLong(f -> f.getDuration().toMinutes()));
        } else {
            flights.sort(Comparator.comparingInt(Flight::getPrice));
        }

        // Convert Flight objects to JSON-friendly Maps
        List<Map<String, Object>> flightData = new ArrayList<>();
        for (Flight f : flights) {
            Map<String, Object> fd = new HashMap<>();
            fd.put("flightNumber", f.getFlightNumber());
            fd.put("from", f.getOrigin().getCode());
            fd.put("to", f.getDestination().getCode());
            fd.put("departureTime", f.getDepartureTime().toString());
            fd.put("arrivalTime", f.getArrivalTime().toString());
            fd.put("durationMinutes", f.getDuration().toMinutes());
            fd.put("price", f.getPrice());
            fd.put("distance", f.getDistance());
            flightData.add(fd);
        }

        ctx.json(Map.of(
                "from", from,
                "to", to,
                "flights", flightData));
    }

    /**
     * GET /api/routes/cheapest?from=XXX
     * Uses Dijkstra's algorithm to find the cheapest route from origin to ALL other
     * airports
     *
     * This is the main feature! Dijkstra's algorithm explores the graph to find
     * the shortest (cheapest) path from one vertex to every other vertex.
     *
     * Query parameters:
     * from - origin airport code (e.g., "JFK")
     *
     * Example response:
     * {
     * "from": "JFK",
     * "routes": [
     * {"destination": "LAX", "destinationName": "Los Angeles International
     * Airport", "cheapestPrice": 350},
     * {"destination": "ORD", "destinationName": "O'Hare International Airport",
     * "cheapestPrice": 180},
     * ...
     * ]
     * }
     */
    private static void findCheapestRoutes(Context ctx) {
        String from = ctx.queryParam("from");
        String sortBy = ctx.queryParam("sortBy");

        if (from == null) {
            ctx.status(400).json(Map.of("error", "Missing 'from' parameter"));
            return;
        }

        from = from.toUpperCase();

        if (!airportStore.isValidAirportCode(from)) {
            ctx.status(400).json(Map.of("error", "Invalid airport code: " + from));
            return;
        }

        AirportVertex originVertex = flightNetwork.getVertex(from);

        List<Map<String, Object>> routes = new ArrayList<>();

        if ("duration".equalsIgnoreCase(sortBy)) {
            @SuppressWarnings("unchecked")
            Map<Airport, java.time.Duration> durations = Dijkstra.searchByDuration(flightNetwork, originVertex)[0];
            for (Map.Entry<Airport, java.time.Duration> entry : durations.entrySet()) {
                // Filter out unreachable airports (Duration.ofHours(99)) and origin
                // (Duration.ZERO)
                if (entry.getValue() != null && entry.getValue().toMinutes() > 0
                        && entry.getValue().compareTo(java.time.Duration.ofHours(99)) < 0) {
                    Map<String, Object> route = new HashMap<>();
                    route.put("destination", entry.getKey().getCode());
                    route.put("destinationName", entry.getKey().getName());
                    route.put("cheapestDurationMinutes", entry.getValue().toMinutes());
                    routes.add(route);
                }
            }
        } else {
            // Run Dijkstra's algorithm - returns two Maps:
            // result[0] = Map<Airport, Integer> - cheapest price to reach each airport
            // result[1] = Map<Airport, AirportVertex> - previous vertex in path (for
            // reconstructing route)
            @SuppressWarnings("unchecked")
            Map<Airport, Integer> distances = Dijkstra.searchByPrice(flightNetwork, originVertex)[0];
            // Filter out unreachable airports (price = MAX_VALUE) and the origin itself
            // (price = 0)
            for (Map.Entry<Airport, Integer> entry : distances.entrySet()) {
                if (entry.getValue() != null && entry.getValue() != Integer.MAX_VALUE) {
                    Map<String, Object> route = new HashMap<>();
                    route.put("destination", entry.getKey().getCode());
                    route.put("destinationName", entry.getKey().getName());
                    route.put("cheapestPrice", entry.getValue());
                    routes.add(route);
                }
            }
        }

        ctx.json(Map.of(
                "from", from,
                "routes", routes));
    }

    /**
     * GET
     * /api/flights/multicity?from=YYZ&destinations=JFK,LAX&departureDate=2026-04-15&daysAtEachDestination=3,4&optimizeBy=price
     * Permutes destination order, finds valid routes on the specified dates, and
     * returns flights per leg.
     */
    private static void searchMultiCity(Context ctx) {
        String from = ctx.queryParam("from");
        String destinationsParam = ctx.queryParam("destinations");
        String departureDateParam = ctx.queryParam("departureDate");
        String daysParam = ctx.queryParam("daysAtEachDestination");
        String optimizeBy = ctx.queryParam("optimizeBy");

        if (from == null) {
            ctx.status(400).json(Map.of("error", "Please add a home airport"));
            return;
        }
        if (destinationsParam == null) {
            ctx.status(400).json(Map.of("error", "Please enter a destination airport"));
            return;
        }
        if (departureDateParam == null) {
            ctx.status(400).json(Map.of("error", "Please enter a departure date"));
            return;
        }
        if (daysParam == null) {
            ctx.status(400).json(Map.of("error", "Please enter days to spend at each destination"));
            return;
        }

        from = from.trim().toUpperCase();

        if (!airportStore.isValidAirportCode(from)) {
            ctx.status(400).json(Map.of("error", "Airport not supported: " + from));
            return;
        }

        String[] destinations = destinationsParam.split(",");
        for (int i = 0; i < destinations.length; i++) {
            destinations[i] = destinations[i].trim().toUpperCase();
        }

        if (destinations.length < 1 || destinations.length > 5) {
            ctx.status(400).json(Map.of("error", "Must have between 1 and 5 destinations"));
            return;
        }

        for (String dest : destinations) {
            if (!airportStore.isValidAirportCode(dest)) {
                ctx.status(400).json(Map.of("error", "Airport not supported: " + dest));
                return;
            }
        }

        LocalDate departureDate;
        try {
            departureDate = LocalDate.parse(departureDateParam.trim());
        } catch (DateTimeParseException e) {
            ctx.status(400).json(Map.of("error", "Invalid departure date format — use YYYY-MM-DD"));
            return;
        }

        String[] dayTokens = daysParam.split(",");
        if (dayTokens.length != destinations.length) {
            ctx.status(400).json(Map.of("error",
                    "daysAtEachDestination must have one value per destination (" + destinations.length
                            + " expected)"));
            return;
        }

        Map<String, Integer> daysAtAirport = new HashMap<>();
        for (int i = 0; i < destinations.length; i++) {
            int days;
            try {
                days = Integer.parseInt(dayTokens[i].trim());
            } catch (NumberFormatException e) {
                ctx.status(400).json(Map.of("error", "daysAtEachDestination values must be integers"));
                return;
            }
            if (days < 1) {
                ctx.status(400).json(Map.of("error", "Days at each destination must be at least 1"));
                return;
            }
            daysAtAirport.put(destinations[i], days);
        }

        if (optimizeBy == null || (!optimizeBy.equalsIgnoreCase("price") && !optimizeBy.equalsIgnoreCase("duration"))) {
            optimizeBy = "price";
        }

        boolean isLive = isLiveRequest(ctx);
        HashMap<String, ArrayList<Flight>> activeIndex;
        if (isLive) {
            if (!checkLiveAccess(ctx)) return;
            var legs = RouteStackFlightIndexBuilder.legsToPrice(from, destinations, departureDate, daysAtAirport);
            try {
                if (!routeStackUsage.reserve(legs.size(), LocalDate.now(ZoneOffset.UTC))) {
                    ctx.status(402).json(Map.of("error", "This search needs " + legs.size()
                            + " live searches, more than are left this month. Try fewer cities, or turn live fares off."));
                    return;
                }
                activeIndex = RouteStackFlightIndexBuilder.build(legs, airportStore, routeStackClient);
            } catch (Exception e) {
                ctx.status(502).json(Map.of("error", "Flight data unavailable — " + e.getMessage()));
                return;
            }
        } else {
            activeIndex = flightIndex;
        }

        MultiCitySearch multiCitySearch = new MultiCitySearch(airportStore, activeIndex);
        ArrayList<Route> validRoutes = isLive
                ? multiCitySearch.searchOnDates(from, destinations, optimizeBy, departureDate, daysAtAirport)
                : multiCitySearch.searchWithDateFares(from, destinations, optimizeBy, departureDate, daysAtAirport);

        // Connection search via Dijkstra is only available in DB mode — it validates
        // time gaps between flights, which requires real schedule data not present in
        // RouteStack responses.
        if (validRoutes.isEmpty() && !isLive) {
            validRoutes = multiCitySearch.searchByDateWithConnections(
                    from, destinations, optimizeBy, flightNetwork, departureDate, daysAtAirport);
        }

        if (validRoutes.isEmpty()) {
            ctx.json(Map.of("from", from, "routes", new ArrayList<>()));
            return;
        }

        List<Map<String, Object>> routeData = new ArrayList<>();
        for (Route route : validRoutes) {
            Map<String, Object> routeMap = new HashMap<>();
            routeMap.put("airports", route.getAirports());
            routeMap.put("cheapestTotalPrice", route.getCheapestTotalPrice());
            routeMap.put("shortestTotalDurationMinutes", route.getShortestTotalDurationMinutes());
            routeMap.put("hasConnections", route.hasConnections());

            List<Map<String, Object>> legs = new ArrayList<>();
            String[] airports = route.getAirports();
            ArrayList<ArrayList<Flight>> flightsByLeg = route.getFlights();

            LocalDate[] legDates = route.computeLegDates(departureDate, daysAtAirport);

            for (int i = 0; i < flightsByLeg.size(); i++) {
                Map<String, Object> leg = new HashMap<>();
                leg.put("from", airports[i]);
                leg.put("to", airports[i + 1]);
                leg.put("date", legDates[i].toString());
                leg.put("isConnection", route.isConnectionLeg(i));
                if (route.isConnectionLeg(i)) {
                    leg.put("connectionMinutes", route.computeConnectionMinutes(i));
                    leg.put("isOvernightConnection", route.isOvernightConnectionLeg(i));
                }

                ArrayList<Flight> legFlights = flightsByLeg.get(i);
                // Resolve airport metadata from the store using the leg's airport codes,
                // not from the flight object — flight templates can have wrong cities when
                // flight numbers are shared across routes in the seed data.
                Airport fromAirport = airportStore.getAirportByCode(airports[i]);
                Airport toAirport = airportStore.getAirportByCode(airports[i + 1]);
                leg.put("fromCity", fromAirport != null ? fromAirport.getCity() : "");
                leg.put("fromCountry", fromAirport != null ? fromAirport.getCountry() : "");
                leg.put("fromLat", fromAirport != null ? fromAirport.getLat() : 0.0);
                leg.put("fromLon", fromAirport != null ? fromAirport.getLon() : 0.0);
                leg.put("toCity", toAirport != null ? toAirport.getCity() : "");
                leg.put("toCountry", toAirport != null ? toAirport.getCountry() : "");
                leg.put("toLat", toAirport != null ? toAirport.getLat() : 0.0);
                leg.put("toLon", toAirport != null ? toAirport.getLon() : 0.0);

                int cheapestPrice = Integer.MAX_VALUE;
                for (Flight f : legFlights) {
                    if (f.getPrice() < cheapestPrice)
                        cheapestPrice = f.getPrice();
                }

                List<Map<String, Object>> flightData = new ArrayList<>();
                for (Flight f : legFlights) {
                    Map<String, Object> fd = new HashMap<>();
                    fd.put("flightNumber", f.getFlightNumber());
                    fd.put("price", f.getPrice());
                    fd.put("departureTime", f.getDepartureTime().toString());
                    fd.put("arrivalTime", f.getArrivalTime().toString());
                    fd.put("durationMinutes", f.getDuration().toMinutes());
                    fd.put("cheapest", f.getPrice() == cheapestPrice);
                    fd.put("airlineName", f.getAirlineName());
                    fd.put("aircraftName", f.getAircraftName());
                    flightData.add(fd);
                }
                leg.put("flights", flightData);
                legs.add(leg);
            }
            routeMap.put("legs", legs);
            routeData.add(routeMap);
        }

        ctx.json(Map.of("from", from, "routes", routeData));
    }
}
