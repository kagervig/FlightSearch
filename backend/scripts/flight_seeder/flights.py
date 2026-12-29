"""Turns the current flights into ones with airlines, aircraft, routes and fares that make sense."""

from collections import Counter, defaultdict
from dataclasses import dataclass, replace
from math import asin, cos, radians, sin, sqrt

from added_routes import added_services
from aircraft import choose_aircraft
from airlines import FLEETS, REMOVED, kind_of, successor_of
from fares import quiet_day_fare
from stable_hash import fraction

EARTH_RADIUS_KM = 6371
MINUTES_PER_DAY = 1440
# Matches FlightDurationCalculator closely enough to schedule by
CRUISE_KMH = 852
TAXI_MINUTES = 24

SLOT_MINUTES = 5
FIRST_DEPARTURE, LAST_DEPARTURE = 6 * 60, 23 * 60
EARLIEST_ARRIVAL, LATEST_ARRIVAL = 5 * 60, 23 * 60 + 30

LOWEST_NUMBER, HIGHEST_NUMBER = 100, 9999

# The source confuses San Cristóbal in the Galápagos (SCY) with the Seychelles (SEZ).
# Every wrong flight also exists with the right airport, so the wrong one can go.
GALAPAGOS = "SCY"
GALAPAGOS_COUNTRY = "Ecuador"


@dataclass(frozen=True)
class Airport:
    code: str
    country: str
    lat: float
    lon: float
    utc_offset: float


@dataclass(frozen=True)
class Flight:
    flight_id: int | None
    airline: str
    origin: str
    destination: str
    aircraft: str | None
    number: str
    departs: int
    price: float


def distance_km(a: Airport, b: Airport) -> float:
    lat = radians(b.lat - a.lat)
    lon = radians(b.lon - a.lon)
    h = sin(lat / 2) ** 2 + cos(radians(a.lat)) * cos(radians(b.lat)) * sin(lon / 2) ** 2
    return EARTH_RADIUS_KM * 2 * asin(sqrt(min(h, 1)))


def rebuild(flights: list[Flight], airports: dict[str, Airport]) -> tuple[list[Flight], Counter]:
    """The full replacement timetable, and a count of what changed."""
    changes: Counter = Counter()
    flights = remove_impossible_routes(flights, airports, changes)
    flights = replace_closed_airlines(flights, changes)
    flights = add_missing_routes(flights, airports, changes)
    flights = assign_aircraft(flights, airports, changes)
    return price(flights, airports), changes


def remove_impossible_routes(flights: list[Flight], airports: dict[str, Airport], changes: Counter) -> list[Flight]:
    def is_possible(flight: Flight) -> bool:
        if flight.origin == flight.destination:
            return False
        ends = {flight.origin, flight.destination}
        return GALAPAGOS not in ends or {airports[code].country for code in ends} == {GALAPAGOS_COUNTRY}

    kept = [f for f in flights if is_possible(f)]
    changes["removed: impossible route"] = len(flights) - len(kept)
    return kept


def replace_closed_airlines(flights: list[Flight], changes: Counter) -> list[Flight]:
    used = {f.number for f in flights}
    unchanged = [f for f in flights if successor_of(f.airline, f.origin, f.destination) == f.airline]
    departures = {(f.airline, f.origin, f.destination, f.departs) for f in unchanged}
    result = list(unchanged)
    for flight in flights:
        successor = successor_of(flight.airline, flight.origin, flight.destination)
        if successor == flight.airline:
            continue
        if successor is REMOVED:
            changes["removed: route nobody took on"] += 1
            continue
        departure = (successor, flight.origin, flight.destination, flight.departs)
        if departure in departures:
            # The two airlines were selling seats on the same plane
            changes["removed: successor already has this flight"] += 1
            continue
        departures.add(departure)
        result.append(replace(flight, airline=successor, number=free_number(successor, flight.number, used)))
        changes["moved to a successor airline"] += 1
    return result


def add_missing_routes(flights: list[Flight], airports: dict[str, Airport], changes: Counter) -> list[Flight]:
    used = {f.number for f in flights}
    flown = {(f.airline, f.origin, f.destination) for f in flights}
    added = []
    for airline, base, away, daily in added_services():
        for origin, destination in ((base, away), (away, base)):
            if (airline, origin, destination) in flown:
                continue
            flown.add((airline, origin, destination))
            for departs in departure_times(airports[origin], airports[destination], daily, airline):
                number = free_number(airline, f"{airline}{origin}{destination}{departs}", used)
                added.append(Flight(None, airline, origin, destination, None, number, departs, 0))
    changes["added"] = len(added)
    return flights + added


def departure_times(origin: Airport, destination: Airport, daily: int, airline: str) -> list[int]:
    """Spreads the day's flights over the hours when both airports are awake, where such hours exist."""
    minutes = distance_km(origin, destination) / CRUISE_KMH * 60 + TAXI_MINUTES
    clock_change = (destination.utc_offset - origin.utc_offset) * 60
    slots = range(FIRST_DEPARTURE, LAST_DEPARTURE + 1, SLOT_MINUTES)
    civil = [
        slot for slot in slots
        if EARLIEST_ARRIVAL <= (slot + minutes + clock_change) % MINUTES_PER_DAY <= LATEST_ARRIVAL
    ] or list(slots)
    shift = fraction(f"departures {airline}{origin.code}{destination.code}")
    return sorted({civil[int((i + shift) / daily * len(civil))] for i in range(daily)})


def free_number(airline: str, key: str, used: set[str]) -> str:
    count = HIGHEST_NUMBER - LOWEST_NUMBER + 1
    start = int(fraction(f"number {key}") * count)
    for step in range(count):
        number = f"{airline}{LOWEST_NUMBER + (start + step) % count}"
        if number not in used:
            used.add(number)
            return number
    raise ValueError(f"{airline} has no flight numbers left")


def assign_aircraft(flights: list[Flight], airports: dict[str, Airport], changes: Counter) -> list[Flight]:
    result = []
    for flight in flights:
        km = distance_km(airports[flight.origin], airports[flight.destination])
        aircraft = choose_aircraft(flight.aircraft, FLEETS[flight.airline], km, f"aircraft {flight.number}")
        if aircraft is None:
            changes["removed: airline has nothing that flies this far"] += 1
            continue
        if flight.aircraft and aircraft != flight.aircraft:
            changes["changed aircraft"] += 1
        result.append(replace(flight, aircraft=aircraft))
    return result


def price(flights: list[Flight], airports: dict[str, Airport]) -> list[Flight]:
    airlines_by_route = defaultdict(set)
    for flight in flights:
        airlines_by_route[flight.origin, flight.destination].add(flight.airline)
    return [
        replace(flight, price=quiet_day_fare(
            airports[flight.origin].country,
            airports[flight.destination].country,
            distance_km(airports[flight.origin], airports[flight.destination]),
            kind_of(flight.airline),
            len(airlines_by_route[flight.origin, flight.destination]),
            flight.departs // 60,
            flight.number,
        ))
        for flight in flights
    ]
