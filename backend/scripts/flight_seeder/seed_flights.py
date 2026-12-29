"""
Rebuilds the flights table in place: open airlines, aircraft that fit, missing
routes, and quiet-day fares in US dollars.

Usage:
    python3 seed_flights.py <connection-string>           # report what would change
    python3 seed_flights.py <connection-string> --apply   # change it, in one transaction

The result depends only on what is in the database, so a second run changes nothing.
Restart the backend afterwards, because it reads flights once as it starts.
"""

import argparse
import csv
import io
import subprocess
import tempfile
from pathlib import Path

from added_routes import ADDED_AIRPORTS
from aircraft import AIRCRAFT
from flights import Airport, Flight, rebuild

AIRPORTS_CSV = Path(__file__).resolve().parents[2] / "data" / "airports.csv"
AIRPORT_COLUMNS = [
    "airport_id", "iata_code", "icao_code", "name", "city", "country", "latitude", "longitude", "utc_offset", "dst",
    "timezone", "elevation_ft", "max_runway_length_ft",
]

LOAD_SQL = """
\\set ON_ERROR_STOP on
BEGIN;
LOCK TABLE flights IN SHARE ROW EXCLUSIVE MODE;
CREATE TEMP TABLE new_planes (iata_code VARCHAR(4), name TEXT) ON COMMIT DROP;
\\copy new_planes FROM '{folder}/planes.csv' CSV
INSERT INTO planes SELECT * FROM new_planes ON CONFLICT DO NOTHING;

CREATE TEMP TABLE new_airports (LIKE airports) ON COMMIT DROP;
\\copy new_airports ({airport_columns}) FROM '{folder}/airports.csv' CSV
INSERT INTO airports ({airport_columns}) SELECT {airport_columns} FROM new_airports ON CONFLICT DO NOTHING;

CREATE TEMP TABLE rebuilt (
    flight_id BIGINT, airline_code VARCHAR(3), origin CHAR(3), destination CHAR(3), aircraft_type VARCHAR(4),
    flight_number VARCHAR(8), departure_time TIME, ticket_price NUMERIC(8,2)
) ON COMMIT DROP;
\\copy rebuilt FROM '{folder}/flights.csv' CSV
DELETE FROM flights f WHERE NOT EXISTS (SELECT 1 FROM rebuilt r WHERE r.flight_id = f.flight_id);
UPDATE flights f
    SET airline_code = r.airline_code, aircraft_type = r.aircraft_type, flight_number = r.flight_number,
        ticket_price = r.ticket_price
    FROM rebuilt r
    WHERE r.flight_id = f.flight_id
      AND (f.airline_code, f.aircraft_type, f.flight_number, f.ticket_price)
          IS DISTINCT FROM (r.airline_code, r.aircraft_type, r.flight_number, r.ticket_price);
INSERT INTO flights (airline_code, origin, destination, aircraft_type, flight_number, departure_time, ticket_price)
    SELECT airline_code, origin, destination, aircraft_type, flight_number, departure_time, ticket_price
    FROM rebuilt WHERE flight_id IS NULL ORDER BY flight_number;
COMMIT;
"""


def main():
    args = parse_args()
    added_airports = read_added_airports()
    airports = read_airports(args.connection)
    for row in added_airports:
        airports.setdefault(row["iata_code"], to_airport(row))
    current = read_flights(args.connection)

    rebuilt, changes = rebuild(current, airports)

    print(f"{len(current):,} flights now, {len(rebuilt):,} after")
    for change, count in sorted(changes.items()):
        print(f"  {count:6,}  {change}")
    if not args.apply:
        print("Nothing written. Add --apply to write this to the database.")
        return
    write(args.connection, rebuilt, added_airports)
    print("Written. Restart the backend to load it.")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Rebuild the flights table with realistic flights and fares.")
    parser.add_argument("connection", help="PostgreSQL connection string or database name")
    parser.add_argument("--apply", action="store_true", help="write the result instead of only reporting it")
    return parser.parse_args()


def read_added_airports() -> list[dict]:
    with open(AIRPORTS_CSV, newline="") as f:
        return [row for row in csv.DictReader(f) if row["iata_code"] in ADDED_AIRPORTS]


def to_airport(row: dict) -> Airport:
    return Airport(
        row["iata_code"], row["country"], float(row["latitude"]), float(row["longitude"]), float(row["utc_offset"]))


def read_airports(connection: str) -> dict[str, Airport]:
    rows = query(connection, "SELECT iata_code, country, latitude, longitude, utc_offset FROM airports"
                             " WHERE iata_code IS NOT NULL")
    return {row["iata_code"]: to_airport(row) for row in rows}


def read_flights(connection: str) -> list[Flight]:
    rows = query(
        connection,
        "SELECT flight_id, airline_code, origin, destination, aircraft_type, flight_number, ticket_price,"
        " (EXTRACT(EPOCH FROM departure_time) / 60)::int AS departs FROM flights ORDER BY flight_id")
    return [
        Flight(int(row["flight_id"]), row["airline_code"], row["origin"], row["destination"],
               row["aircraft_type"] or None, row["flight_number"], int(row["departs"]), float(row["ticket_price"]))
        for row in rows
    ]


def query(connection: str, sql: str) -> list[dict]:
    result = subprocess.run(
        ["psql", connection, "-XqAt", "-v", "ON_ERROR_STOP=1", "-c", f"COPY ({sql}) TO STDOUT CSV HEADER"],
        check=True, capture_output=True, text=True)
    return list(csv.DictReader(io.StringIO(result.stdout)))


def write(connection: str, flights: list[Flight], added_airports: list[dict]):
    with tempfile.TemporaryDirectory() as folder:
        write_csv(f"{folder}/planes.csv", [(code, plane.name) for code, plane in AIRCRAFT.items()])
        write_csv(f"{folder}/airports.csv", [[row[column] for column in AIRPORT_COLUMNS] for row in added_airports])
        write_csv(f"{folder}/flights.csv", [
            (f.flight_id, f.airline, f.origin, f.destination, f.aircraft, f.number,
             f"{f.departs // 60:02}:{f.departs % 60:02}", f.price)
            for f in flights
        ])
        sql = LOAD_SQL.format(folder=folder, airport_columns=", ".join(AIRPORT_COLUMNS))
        subprocess.run(["psql", connection, "-Xq"], input=sql, check=True, text=True)


def write_csv(path: str, rows: list):
    with open(path, "w", newline="") as f:
        csv.writer(f).writerows(rows)


if __name__ == "__main__":
    main()
