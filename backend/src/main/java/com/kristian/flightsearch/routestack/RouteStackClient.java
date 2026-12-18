package com.kristian.flightsearch.routestack;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

/**
 * HTTP client for the RouteStack MCP flight search API.
 *
 * Authentication uses HMAC-SHA256 to obtain a bearer token that is valid for
 * 24 hours. The token is cached in-memory so all legs within a single
 * multi-city search reuse the same token without re-authenticating.
 *
 * Usage:
 *   RouteStackClient client = new RouteStackClient(apiKey, apiSecret);
 *   client.createSession();
 *   List<RouteStackFare> fares = client.searchFlight("JFK", "LAX", LocalDate.of(2027, 6, 15));
 */
public class RouteStackClient {

    private static final String BASE_URL = "https://evolvemcp.routestack.ai";
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final String apiKey;
    private final String apiSecret;
    private final HttpClient http;

    private String cachedToken;
    private Instant tokenExpiry;

    public RouteStackClient(String apiKey, String apiSecret) {
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
        this.http = HttpClient.newHttpClient();
    }

    // ── Authentication ────────────────────────────────────────────────────────

    private String getToken() throws Exception {
        if (cachedToken != null && Instant.now().isBefore(tokenExpiry)) {
            return cachedToken;
        }

        long timestamp = Instant.now().getEpochSecond();
        String nonce = UUID.randomUUID().toString();
        String hmac = hmacSha256Base64Url(apiSecret, apiKey + ":" + timestamp + ":" + nonce);

        String body = MAPPER.writeValueAsString(new java.util.LinkedHashMap<String, Object>() {{
            put("apiKey", apiKey);
            put("timestamp", timestamp);
            put("nonce", nonce);
            put("hmac", hmac);
        }});

        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "/mcp/auth/partner-token"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
        if (res.statusCode() != 200) {
            throw new RuntimeException("RouteStack auth failed " + res.statusCode() + ": " + res.body());
        }

        JsonNode json = MAPPER.readTree(res.body());
        cachedToken = json.get("token").asText();
        // API returns expiresIn in seconds; subtract 60s to avoid using an expiring token
        long expiresIn = json.has("expiresIn") ? json.get("expiresIn").asLong() : 86400L;
        tokenExpiry = Instant.now().plusSeconds(expiresIn - 60);
        return cachedToken;
    }

    private static String hmacSha256Base64Url(String secret, String message) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] digest = mac.doFinal(message.getBytes(StandardCharsets.UTF_8));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(digest);
    }

    // ── MCP tool calls ────────────────────────────────────────────────────────

    /**
     * Creates a RouteStack flight session. Must be called once before the first
     * searchFlight call within a request lifecycle.
     */
    public void createSession() throws Exception {
        mcpToolCall("flight_session", MAPPER.createObjectNode());
    }

    /**
     * Searches for the cheapest Economy one-way flight on the given date.
     * Returns an empty list if no results are available for the route.
     */
    public List<RouteStackFare> searchFlight(String origin, String destination, LocalDate date) throws Exception {
        JsonNode args = MAPPER.createObjectNode().set("filter",
                MAPPER.createObjectNode()
                        .put("origin", origin)
                        .put("destination", destination)
                        .put("departureDate", date.toString())
                        .put("adults", 1)
                        .put("cabinClass", "Economy")
                        .put("type", "OneWay"));

        JsonNode response = mcpToolCall("flight_search", args);
        return parseFares(origin, destination, response);
    }

    // ── Response parsing ──────────────────────────────────────────────────────

    private List<RouteStackFare> parseFares(String origin, String destination, JsonNode response) {
        List<RouteStackFare> fares = new ArrayList<>();
        if (response == null) return fares;

        // The API returns results under result.structuredContent.result or as JSON
        // text in result.content[0].text depending on the response mode.
        JsonNode results = null;

        JsonNode structured = response.path("result").path("structuredContent").path("result");
        if (structured.isArray()) {
            results = structured;
        } else {
            try {
                String text = response.path("result").path("content").path(0).path("text").asText(null);
                if (text != null) {
                    JsonNode parsed = MAPPER.readTree(text);
                    if (parsed.path("result").isArray()) results = parsed.path("result");
                }
            } catch (Exception ignored) {}
        }

        if (results == null || !results.isArray()) return fares;

        for (JsonNode offer : results) {
            RouteStackFare fare = parseOffer(origin, destination, offer);
            if (fare != null) fares.add(fare);
        }
        return fares;
    }

    private RouteStackFare parseOffer(String origin, String destination, JsonNode offer) {
        // Price: prefer ourprice, fall back to totalFare
        double rawPrice = offer.has("ourprice") ? offer.get("ourprice").asDouble()
                        : offer.path("totalFare").asDouble(0);
        if (rawPrice <= 0) return null;

        int price = (int) Math.round(rawPrice);
        int stops = offer.path("stops").asInt(0);

        // Pull data from the first flight segment
        JsonNode flights = offer.path("flights");
        if (!flights.isArray() || flights.isEmpty()) return null;
        JsonNode firstFlight = flights.get(0);

        String flightCode = firstFlight.path("flightCode").asText("");
        String flightNum  = firstFlight.path("flightNumber").asText("");
        String flightNumber = (flightCode + " " + flightNum).trim();
        String airline = firstFlight.path("airline").asText("");

        // Sum triptime across all segments for total duration
        int totalDuration = 0;
        for (JsonNode seg : flights) {
            totalDuration += seg.path("triptime").asInt(0);
        }

        // Parse departure/arrival times from ISO datetime strings
        LocalTime departureTime = parseLocalTime(firstFlight.path("departureTime").asText(null));
        LocalTime arrivalTime   = parseLocalTime(flights.get(flights.size() - 1).path("arrivalTime").asText(null));

        // Fall back to computing arrivalTime from departure + duration if strings are absent
        if (departureTime == null) departureTime = LocalTime.NOON;
        if (arrivalTime == null && totalDuration > 0) {
            arrivalTime = departureTime.plusMinutes(totalDuration);
        } else if (arrivalTime == null) {
            arrivalTime = departureTime;
        }

        return new RouteStackFare(origin, destination, flightNumber, airline,
                departureTime, arrivalTime, price, totalDuration, stops);
    }

    private static LocalTime parseLocalTime(String isoDatetime) {
        if (isoDatetime == null || isoDatetime.isBlank()) return null;
        try {
            // "2026-12-20T11:30:00" → take the time part
            String timePart = isoDatetime.length() > 10 ? isoDatetime.substring(11) : isoDatetime;
            return LocalTime.parse(timePart.length() > 8 ? timePart.substring(0, 8) : timePart);
        } catch (DateTimeParseException e) {
            return null;
        }
    }

    // ── MCP transport ─────────────────────────────────────────────────────────

    private JsonNode mcpToolCall(String toolName, JsonNode arguments) throws Exception {
        String token = getToken();

        JsonNode payload = MAPPER.createObjectNode()
                .put("jsonrpc", "2.0")
                .put("id", 1)
                .put("method", "tools/call")
                .set("params", MAPPER.createObjectNode()
                        .put("name", toolName)
                        .set("arguments", arguments));

        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "/mcp"))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "application/json")
                .header("Accept", "application/json, text/event-stream")
                .POST(HttpRequest.BodyPublishers.ofString(MAPPER.writeValueAsString(payload)))
                .build();

        HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
        String contentType = res.headers().firstValue("content-type").orElse("");

        if (contentType.contains("text/event-stream")) {
            // SSE: pick the first data: line that parses as JSON
            for (String line : res.body().split("\n")) {
                if (line.startsWith("data:")) {
                    try { return MAPPER.readTree(line.substring(5).trim()); } catch (Exception ignored) {}
                }
            }
            return null;
        }

        return MAPPER.readTree(res.body());
    }
}
