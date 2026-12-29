package com.kristian.flightsearch.routestack;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/** Turns RouteStack's answer to one search, which can hold hundreds of offers, into the few worth showing. */
public class RouteStackOfferParser {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final int MAX_CHEAPEST = 8;
    private static final Comparator<RouteStackOffer> CHEAPEST_FIRST =
            Comparator.comparingInt(RouteStackOffer::price).thenComparingLong(RouteStackOffer::minutes);

    private RouteStackOfferParser() {}

    /** The cheapest offers and the quickest one, cheapest first. Empty when nobody flies the route that day. */
    public static List<RouteStackOffer> parse(JsonNode response, ZoneId originZone, ZoneId destinationZone)
            throws IOException {
        // The same plane is offered at several fares, and only the lowest matters
        Map<String, RouteStackOffer> cheapestByPlane = new LinkedHashMap<>();
        for (JsonNode offer : offersIn(response)) {
            RouteStackOffer parsed = parseOffer(offer, originZone, destinationZone);
            if (parsed == null) continue;
            cheapestByPlane.merge(parsed.flightNumber() + parsed.departs(), parsed,
                    (a, b) -> a.price() <= b.price() ? a : b);
        }

        List<RouteStackOffer> offers = new ArrayList<>(cheapestByPlane.values());
        offers.sort(CHEAPEST_FIRST);
        if (offers.size() <= MAX_CHEAPEST) return offers;
        LinkedHashSet<RouteStackOffer> kept = new LinkedHashSet<>(offers.subList(0, MAX_CHEAPEST));
        offers.stream().min(Comparator.comparingLong(RouteStackOffer::minutes)).ifPresent(kept::add);
        return List.copyOf(kept);
    }

    /** The offers are in structuredContent, or in some answers as JSON inside a text field. */
    private static JsonNode offersIn(JsonNode response) throws IOException {
        if (response == null) throw new IOException("RouteStack sent an empty answer");
        JsonNode result = response.path("result");
        if (response.has("error") || result.path("isError").asBoolean()) {
            throw new IOException("RouteStack refused the search");
        }
        JsonNode structured = result.path("structuredContent").path("result");
        if (structured.isArray()) return structured;
        String text = result.path("content").path(0).path("text").asText("");
        return text.isBlank() ? MAPPER.createArrayNode() : MAPPER.readTree(text).path("result");
    }

    private static RouteStackOffer parseOffer(JsonNode offer, ZoneId originZone, ZoneId destinationZone) {
        double price = offer.path("ourprice").asDouble(offer.path("totalFare").asDouble());
        JsonNode planes = offer.path("flights");
        if (price <= 0 || !planes.isArray() || planes.isEmpty()) return null;

        List<String> airlines = new ArrayList<>();
        List<String> numbers = new ArrayList<>();
        List<String> via = new ArrayList<>();
        for (int i = 0; i < planes.size(); i++) {
            JsonNode plane = planes.get(i);
            String airline = plane.path("airline").asText();
            if (!airlines.contains(airline)) airlines.add(airline);
            numbers.add((plane.path("flightCode").asText() + " " + plane.path("flightNumber").asText()).trim());
            if (i > 0) via.add(plane.path("departure").asText());
        }

        String departs = planes.get(0).path("departureTime").asText("");
        String arrives = planes.get(planes.size() - 1).path("arrivalTime").asText("");
        if (departs.isBlank() || arrives.isBlank()) return null;
        LocalDateTime departure = LocalDateTime.parse(departs);
        LocalDateTime arrival = LocalDateTime.parse(arrives);
        long minutes = ChronoUnit.MINUTES.between(departure.atZone(originZone), arrival.atZone(destinationZone));
        return new RouteStackOffer(String.join(" and ", airlines), String.join(" and ", numbers),
                departure.truncatedTo(ChronoUnit.MINUTES).toString(), arrival.truncatedTo(ChronoUnit.MINUTES).toString(),
                via, minutes, (int) Math.round(price));
    }
}
