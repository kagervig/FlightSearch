package com.kristian.flightsearch.routestack;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * HTTP client for the RouteStack flight search API. A signed request is exchanged for a bearer token that lasts
 * 24 hours, which is kept so that every search shares it.
 */
public class RouteStackClient {

    private static final String BASE_URL = "https://evolvemcp.routestack.ai";
    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final Duration TIMEOUT = Duration.ofSeconds(30);
    private static final long DAY_SECONDS = 86_400;
    private static final long EXPIRY_MARGIN_SECONDS = 60;

    private final String apiKey;
    private final String apiSecret;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(TIMEOUT).build();

    private String cachedToken;
    private Instant tokenExpiry;

    public RouteStackClient(String apiKey, String apiSecret) {
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
    }

    public boolean isSetUp() {
        return apiKey != null && !apiKey.isBlank() && apiSecret != null && !apiSecret.isBlank();
    }

    /** Has to be called before a group of searches. It isn't charged as one. */
    public void createSession() throws IOException, InterruptedException {
        callTool("flight_session", MAPPER.createObjectNode());
    }

    /** One-way economy flights on a date, for one adult. Costs one search. */
    public JsonNode searchFlights(String origin, String destination, LocalDate date)
            throws IOException, InterruptedException {
        JsonNode filter = MAPPER.createObjectNode()
                .put("origin", origin)
                .put("destination", destination)
                .put("departureDate", date.toString())
                .put("adults", 1)
                .put("cabinClass", "Economy")
                .put("type", "OneWay");
        return callTool("flight_search", MAPPER.createObjectNode().set("filter", filter));
    }

    private synchronized String getToken() throws IOException, InterruptedException {
        if (cachedToken != null && Instant.now().isBefore(tokenExpiry)) return cachedToken;

        long timestamp = Instant.now().getEpochSecond();
        String nonce = UUID.randomUUID().toString();
        String body = MAPPER.writeValueAsString(Map.of(
                "apiKey", apiKey,
                "timestamp", timestamp,
                "nonce", nonce,
                "hmac", sign(apiKey + ":" + timestamp + ":" + nonce)));
        HttpRequest request = HttpRequest.newBuilder(URI.create(BASE_URL + "/mcp/auth/partner-token"))
                .timeout(TIMEOUT)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new IOException("RouteStack sign-in failed with status " + response.statusCode());
        }
        JsonNode json = MAPPER.readTree(response.body());
        cachedToken = json.path("token").asText();
        long lifetime = json.path("expiresIn").asLong(DAY_SECONDS);
        tokenExpiry = Instant.now().plusSeconds(lifetime - EXPIRY_MARGIN_SECONDS);
        return cachedToken;
    }

    private String sign(String message) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(apiSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal(message.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(digest);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Could not sign the RouteStack request", e);
        }
    }

    private JsonNode callTool(String name, JsonNode arguments) throws IOException, InterruptedException {
        JsonNode params = MAPPER.createObjectNode().put("name", name).set("arguments", arguments);
        JsonNode payload = MAPPER.createObjectNode()
                .put("jsonrpc", "2.0")
                .put("id", 1)
                .put("method", "tools/call")
                .set("params", params);
        HttpRequest request = HttpRequest.newBuilder(URI.create(BASE_URL + "/mcp"))
                .timeout(TIMEOUT)
                .header("Authorization", "Bearer " + getToken())
                .header("Content-Type", "application/json")
                .header("Accept", "application/json, text/event-stream")
                .POST(HttpRequest.BodyPublishers.ofString(MAPPER.writeValueAsString(payload)))
                .build();

        HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new IOException("RouteStack answered with status " + response.statusCode());
        }
        boolean isStream = response.headers().firstValue("content-type").orElse("").contains("text/event-stream");
        return isStream ? firstEvent(response.body()) : MAPPER.readTree(response.body());
    }

    private static JsonNode firstEvent(String stream) throws IOException {
        for (String line : stream.split("\n")) {
            if (line.startsWith("data:")) return MAPPER.readTree(line.substring("data:".length()).trim());
        }
        throw new IOException("RouteStack sent an empty stream");
    }
}
