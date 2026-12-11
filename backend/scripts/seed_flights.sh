#!/bin/bash
# Replaces all rows in the flights table from a CSV file, leaving all other tables untouched.
# Usage: ./seed_flights.sh <connection-string> <flights-csv>

set -e

CONN="$1"
CSV_FILE="$2"

if [ -z "$CONN" ] || [ -z "$CSV_FILE" ]; then
    echo "Usage: $0 <connection-string> <flights-csv>"
    exit 1
fi

if [ ! -f "$CSV_FILE" ]; then
    echo "Error: file not found: $CSV_FILE"
    exit 1
fi

CSV_FILE="$(cd "$(dirname "$CSV_FILE")" && pwd)/$(basename "$CSV_FILE")"

echo "Clearing flights..."
psql "$CONN" -c "TRUNCATE flights;"

echo "Loading flights from $CSV_FILE..."
psql "$CONN" << SQL
CREATE TABLE flights_staging (
    airline_code   VARCHAR(3),
    origin         CHAR(3),
    destination    CHAR(3),
    aircraft_type  VARCHAR(4),
    flight_number  VARCHAR(8),
    departure_time TIME,
    ticket_price   NUMERIC(8,2)
);
\copy flights_staging FROM '$CSV_FILE' CSV HEADER NULL AS ''
INSERT INTO flights (airline_code, origin, destination,
                     aircraft_type, flight_number, departure_time, ticket_price)
    SELECT airline_code, origin, destination,
           aircraft_type, flight_number, departure_time, ticket_price
    FROM flights_staging
    WHERE airline_code   IN (SELECT airline_code FROM airlines)
      AND origin         IN (SELECT iata_code FROM airports)
      AND destination    IN (SELECT iata_code FROM airports)
      AND (aircraft_type IS NULL OR aircraft_type IN (SELECT iata_code FROM planes));
DROP TABLE flights_staging;
SQL

echo "Done."
