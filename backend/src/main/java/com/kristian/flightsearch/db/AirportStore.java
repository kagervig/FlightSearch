package com.kristian.flightsearch.db;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Objects;

import javax.sql.DataSource;

import com.kristian.flightsearch.models.Airport;

/*
 * DB-backed airport store. Replaces AirportFileReader with a lazy-loaded,
 * cached view of the airports table.
 */
public class AirportStore {

    private final DataSource dataSource;
    private HashMap<String, Airport> cache;

    public AirportStore(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    /*
     * Loads all airports from the DB on first call and caches them.
     */
    public Airport[] getAirports() {
        ensureLoaded();
        return cache.values().toArray(new Airport[0]);
    }

    public Airport getAirportByCode(String code) {
        ensureLoaded();
        return cache.get(code);
    }

    public boolean isValidAirportCode(String code) {
        if (code == null || code.isBlank()) return false;
        ensureLoaded();
        return cache.containsKey(code);
    }

    /** The city, or the airport's own name where the city has more than one airport. */
    public String getPlaceName(Airport airport) {
        ensureLoaded();
        long airportsInCity = cache.values().stream()
                .filter(a -> Objects.equals(a.getCity(), airport.getCity())
                        && Objects.equals(a.getCountry(), airport.getCountry()))
                .count();
        return airportsInCity > 1 ? withCity(airport.getName(), airport.getCity()) : airport.getCity();
    }

    /** Shortens an official name and adds the city where the name doesn't already mention it. */
    public static String withCity(String airportName, String city) {
        String shortName = airportName.replaceAll(" (International|Airport|Airpark)\\b", "").trim();
        // The start is enough to match, since names use local spellings such as Milano for Milan
        String cityStart = city.substring(0, Math.min(3, city.length())).toLowerCase();
        boolean mentionsCity = Arrays.stream(shortName.toLowerCase().split("[^\\p{L}]+"))
                .anyMatch(word -> word.startsWith(cityStart));
        return mentionsCity ? shortName : city + " " + shortName;
    }

    /*
     * Returns airports whose city, code or own name matches (case-insensitive, start of a word for names).
     */
    public Airport[] searchByCity(String cityName) {
        // LHR and LGW are ordered first, then exact IATA matches, then exact city matches, then prefix matches
        String sql = "SELECT airport_id, iata_code, icao_code, name, city, country, latitude, longitude, "
                + "utc_offset, timezone, elevation_ft, max_runway_length_ft "
                + "FROM airports WHERE (city ILIKE ? OR iata_code ILIKE ? OR ' ' || name ILIKE ?) "
                + "ORDER BY CASE "
                + "WHEN iata_code = 'LHR' THEN 0 "
                + "WHEN iata_code = 'LGW' THEN 1 "
                + "WHEN iata_code ILIKE ? THEN 2 "
                + "WHEN city ILIKE ? THEN 3 "
                + "WHEN city ILIKE ? THEN 4 "
                + "ELSE 5 END, name";

        ArrayList<Airport> results = new ArrayList<>();
        try (Connection conn = dataSource.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setString(1, cityName + "%");
            pstmt.setString(2, cityName + "%");
            pstmt.setString(3, "% " + cityName + "%");
            pstmt.setString(4, cityName);
            pstmt.setString(5, cityName);
            pstmt.setString(6, cityName + "%");
            try (ResultSet rs = pstmt.executeQuery()) {
                while (rs.next()) {
                    results.add(mapRow(rs));
                }
            }
        } catch (Exception e) {
            System.out.println("Error searching airports by city: " + e.getMessage());
        }
        return results.toArray(new Airport[0]);
    }

    /*
     * Searches airports by IATA code, city, or name (case-insensitive).
     * Results are ordered by relevance: exact code match, code prefix, city prefix, then name match.
     */
    public Airport[] searchByQuery(String query, int limit) {
        String sql = "SELECT iata_code, icao_code, name, city, country, latitude, longitude, "
                + "utc_offset, timezone, elevation_ft, max_runway_length_ft "
                + "FROM airports "
                + "WHERE UPPER(iata_code) = UPPER(?) OR iata_code ILIKE ? OR city ILIKE ? OR name ILIKE ? "
                + "ORDER BY "
                + "  CASE "
                + "    WHEN UPPER(iata_code) = UPPER(?) THEN 0 "
                + "    WHEN iata_code ILIKE ? THEN 1 "
                + "    WHEN city ILIKE ? THEN 2 "
                + "    WHEN name ILIKE ? THEN 3 "
                + "    ELSE 4 "
                + "  END, city "
                + "LIMIT ?";

        ArrayList<Airport> results = new ArrayList<>();
        try (Connection conn = dataSource.getConnection();
                PreparedStatement pstmt = conn.prepareStatement(sql)) {
            String prefix = query + "%";
            String contains = "%" + query + "%";
            pstmt.setString(1, query);     // WHERE: exact code
            pstmt.setString(2, prefix);    // WHERE: code prefix
            pstmt.setString(3, contains);  // WHERE: city contains
            pstmt.setString(4, contains);  // WHERE: name contains
            pstmt.setString(5, query);     // ORDER: exact code
            pstmt.setString(6, prefix);    // ORDER: code prefix
            pstmt.setString(7, prefix);    // ORDER: city prefix
            pstmt.setString(8, prefix);    // ORDER: name prefix
            pstmt.setInt(9, limit);
            try (ResultSet rs = pstmt.executeQuery()) {
                while (rs.next()) {
                    results.add(mapRow(rs));
                }
            }
        } catch (Exception e) {
            System.out.println("Error searching airports by query: " + e.getMessage());
        }
        return results.toArray(new Airport[0]);
    }

    private void ensureLoaded() {
        if (cache != null) return;

        cache = new HashMap<>();
        String sql = "SELECT airport_id, iata_code, icao_code, name, city, country, latitude, longitude, "
                + "utc_offset, timezone, elevation_ft, max_runway_length_ft FROM airports";

        try (Connection conn = dataSource.getConnection();
                Statement stmt = conn.createStatement();
                ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                Airport airport = mapRow(rs);
                if (airport.getCode() != null) {
                    cache.put(airport.getCode(), airport);
                }
            }
            System.out.println("Loaded " + cache.size() + " airports from database");
        } catch (Exception e) {
            System.out.println("Error loading airports: " + e.getMessage());
        }
    }

    private Airport mapRow(ResultSet rs) throws Exception {
        String iataCode = rs.getString("iata_code");
        String icaoCode = rs.getString("icao_code");
        String name = rs.getString("name");
        String city = rs.getString("city");
        String country = rs.getString("country");
        double lat = rs.getDouble("latitude");
        double lon = rs.getDouble("longitude");
        double utcOffset = rs.getDouble("utc_offset");
        String timezone = rs.getString("timezone");
        int elevationFt = rs.getInt("elevation_ft");
        int runwayLengthFt = rs.getInt("max_runway_length_ft");

        return new Airport(iataCode, name, lat, lon, runwayLengthFt, elevationFt, city, country, icaoCode, timezone, utcOffset);
    }
}
