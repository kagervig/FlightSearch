#!/usr/bin/env python3
"""
add_route_flights.py — Insert flights derived from a route CSV into the flights table.

Reads a route export (one row per origin->destination pair, with an
`airlineroutes` list of carriers) and inserts individual flight rows that are
not already present. Each route contributes `flights_per_day` flights, spread
across the day and assigned round-robin to the route's carriers.

Rules:
  - Skip a route when either endpoint's IATA code is absent from the airports table.
  - When a carrier's IATA code is absent from the airlines table, fall back to
    Ryanair (FR), the default carrier.
  - Aircraft codes absent from the planes table are stored as NULL.
  - A flight is "new" when no existing flight shares its (origin, destination,
    airline_code); existing combinations are skipped, so reruns are idempotent.

Usage:
    python add_route_flights.py <connection-string> <routes-csv> [--dry-run]
"""

import argparse
import ast
import csv
import re
import sys
from collections import defaultdict

import psycopg2
from psycopg2.extras import execute_values

# The carrier substituted when a route's carrier code is not a known airline.
DEFAULT_CARRIER = "FR"

# Flights are spread across this window (minutes past midnight): 06:00–22:00.
DAY_START_MIN = 6 * 60
DAY_END_MIN = 22 * 60

# Fallback pricing when the route's price is missing or non-positive
# (ticket_price has a CHECK > 0 constraint).
FALLBACK_PRICE_PER_MIN = 0.5
MIN_FALLBACK_PRICE = 20
DEFAULT_PRICE = 50

# flight_number is VARCHAR(8) UNIQUE. Generated numbers start here per airline.
FLIGHT_NUMBER_START = 6001
FLIGHT_NUMBER_MAX_LEN = 8


def parse_flight_count(raw: str) -> int:
    """Parse a flights_per_day bucket (e.g. "0-1 flights", "2 flights", "0").

    Returns the upper bound of the range, with a minimum of one so that any
    listed route yields at least one flight.
    """
    nums = [int(n) for n in re.findall(r"\d+", raw or "")]
    return max(1, max(nums)) if nums else 1


def spread_times(count: int) -> list[str]:
    """Return `count` HH:MM:00 departure times evenly spread across the day."""
    if count <= 1:
        return [_format_minutes(DAY_START_MIN)]
    step = (DAY_END_MIN - DAY_START_MIN) / (count - 1)
    return [_format_minutes(int(DAY_START_MIN + step * i)) for i in range(count)]


def _format_minutes(total: int) -> str:
    return f"{total // 60:02d}:{total % 60:02d}:00"


def resolve_price(raw: str, duration: str) -> int:
    """Return a positive ticket price, falling back to a duration-based estimate."""
    try:
        price = float(raw)
        if price > 0:
            return round(price)
    except (TypeError, ValueError):
        pass
    try:
        minutes = float(duration)
        return max(MIN_FALLBACK_PRICE, round(minutes * FALLBACK_PRICE_PER_MIN))
    except (TypeError, ValueError):
        return DEFAULT_PRICE


def parse_carriers(raw: str) -> list[tuple[str, str | None]]:
    """Parse the airlineroutes field into unique (carrier, aircraft_code) pairs.

    The field is a Python-literal list of dicts using single quotes, so it is
    read with ast.literal_eval rather than json.
    """
    try:
        entries = ast.literal_eval(raw) if raw else []
    except (ValueError, SyntaxError):
        return []

    seen: set[str] = set()
    carriers: list[tuple[str, str | None]] = []
    for entry in entries:
        code = entry.get("carrier")
        if not isinstance(code, str) or not code.strip():
            continue
        code = code.strip()
        if code in seen:
            continue
        seen.add(code)
        carriers.append((code, _first_aircraft(entry.get("aircraft_codes"))))
    return carriers


def _first_aircraft(value) -> str | None:
    """Return the first aircraft code from a value like "320,321", or None."""
    if not isinstance(value, str):
        return None
    first = value.split(",")[0].strip()
    return first or None


def load_reference_data(cur):
    """Load the sets needed to validate and de-duplicate generated flights."""
    cur.execute("SELECT iata_code FROM airports WHERE iata_code IS NOT NULL")
    airports = {row[0].strip() for row in cur.fetchall()}

    cur.execute("SELECT airline_code FROM airlines")
    airlines = {row[0].strip() for row in cur.fetchall()}

    cur.execute("SELECT iata_code FROM planes")
    planes = {row[0].strip() for row in cur.fetchall()}

    cur.execute("SELECT origin, destination, airline_code FROM flights")
    existing_routes = {
        (o.strip(), d.strip(), a.strip()) for o, d, a in cur.fetchall()
    }

    cur.execute("SELECT flight_number FROM flights")
    flight_numbers = {row[0].strip() for row in cur.fetchall()}

    return airports, airlines, planes, existing_routes, flight_numbers


def next_flight_number(code: str, counters: dict[str, int], used: set[str]) -> str:
    """Generate a unique flight number of the form <code><sequence>."""
    n = counters.get(code, FLIGHT_NUMBER_START)
    while True:
        candidate = f"{code}{n}"
        n += 1
        if len(candidate) <= FLIGHT_NUMBER_MAX_LEN and candidate not in used:
            counters[code] = n
            used.add(candidate)
            return candidate


def build_flights(csv_path, airports, airlines, planes, existing_routes, flight_numbers):
    """Build the list of new flight tuples and a summary of what was skipped."""
    counters: dict[str, int] = {}
    stats = defaultdict(int)
    rows: list[tuple] = []

    with open(csv_path, newline="") as f:
        for route in csv.DictReader(f):
            stats["routes"] += 1
            origin = route["iata_from"].strip()
            destination = route["iata_to"].strip()

            if origin not in airports or destination not in airports:
                stats["skipped_missing_airport"] += 1
                continue

            carriers = parse_carriers(route["airlineroutes"])
            if not carriers:
                stats["skipped_no_carrier"] += 1
                continue

            count = parse_flight_count(route["flights_per_day"])
            price = resolve_price(route["price"], route["common_duration"])

            for i, departure in enumerate(spread_times(count)):
                code, aircraft = carriers[i % len(carriers)]
                if code not in airlines:
                    code = DEFAULT_CARRIER
                    stats["carrier_substituted"] += 1
                if code not in airlines:
                    stats["skipped_missing_airline"] += 1
                    continue

                if (origin, destination, code) in existing_routes:
                    stats["skipped_existing"] += 1
                    continue

                aircraft_type = aircraft if aircraft in planes else None
                flight_number = next_flight_number(code, counters, flight_numbers)
                rows.append(
                    (code, origin, destination, aircraft_type,
                     flight_number, departure, price)
                )
                stats["inserted"] += 1

    return rows, stats


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("connection", help="PostgreSQL connection string")
    parser.add_argument("csv_path", help="Route CSV to import")
    parser.add_argument("--dry-run", action="store_true",
                        help="Report what would be inserted without writing")
    args = parser.parse_args()

    conn = psycopg2.connect(args.connection)
    try:
        with conn.cursor() as cur:
            reference = load_reference_data(cur)
        rows, stats = build_flights(args.csv_path, *reference)

        print(f"Routes read:               {stats['routes']:,}", file=sys.stderr)
        print(f"Skipped (missing airport): {stats['skipped_missing_airport']:,}", file=sys.stderr)
        print(f"Skipped (no carrier):      {stats['skipped_no_carrier']:,}", file=sys.stderr)
        print(f"Skipped (already exists):  {stats['skipped_existing']:,}", file=sys.stderr)
        print(f"Skipped (missing airline): {stats['skipped_missing_airline']:,}", file=sys.stderr)
        print(f"Carriers substituted (FR): {stats['carrier_substituted']:,}", file=sys.stderr)
        print(f"Flights to insert:         {stats['inserted']:,}", file=sys.stderr)

        if args.dry_run:
            print("Dry run — no rows written.", file=sys.stderr)
            return
        if not rows:
            print("Nothing to insert.", file=sys.stderr)
            return

        with conn.cursor() as cur:
            execute_values(
                cur,
                """INSERT INTO flights (airline_code, origin, destination,
                       aircraft_type, flight_number, departure_time, ticket_price)
                   VALUES %s ON CONFLICT (flight_number) DO NOTHING""",
                rows,
            )
        conn.commit()
        print(f"Inserted {len(rows):,} flights.", file=sys.stderr)
    finally:
        conn.close()


if __name__ == "__main__":
    main()
