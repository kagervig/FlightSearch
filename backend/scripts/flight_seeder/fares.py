"""
The fare for a flight on a quiet day, in US dollars, one way in economy.

The server adds a surcharge for busy dates, so these sit below yearly averages.
Fitted by eye to three published sources:
  - US Department of Transportation Consumer Airfare Report, 2025: about $195 for
    500-1,000 km and $390 for over 4,000 km, with Spirit and Frontier near 40% of Delta
  - Ryanair's average fare for the year to March 2026: about EUR 51
  - OAG's 2025 averages for the busiest routes, such as $585 for New York to London,
    $62 for Kuala Lumpur to Singapore and $67 for Hanoi to Ho Chi Minh City
"""

from airlines import FULL, HYBRID, LOW_COST, PREMIUM, ULTRA_LOW_COST
from stable_hash import fraction

FIXED_COST = 70
PER_KM = 0.06
# Fuel and crew cost less per km once a flight is in the cruise for most of the way
LONG_HAUL_KM = 6000
LONG_HAUL_PER_KM = 0.04

# Domestic US and Canadian fares start high and climb slowly with distance
NORTH_AMERICA = {"United States", "Canada"}
NORTH_AMERICA_FIXED_COST = 133
NORTH_AMERICA_PER_KM = 0.0375

LOWER_FARE_COUNTRIES = {
    "Cambodia", "China", "India", "Indonesia", "Malaysia", "Philippines", "Singapore", "Sri Lanka", "Thailand",
    "Vietnam", "Nepal", "Bangladesh", "Pakistan",
}
LOWER_FARE_LEVEL = 0.75

# Share of a full-service fare on short and long flights. No-frills savings shrink with distance.
AIRLINE_LEVEL = {
    ULTRA_LOW_COST: (0.38, 0.65),
    LOW_COST: (0.55, 0.75),
    HYBRID: (0.80, 0.90),
    FULL: (1.00, 1.00),
    PREMIUM: (1.10, 1.10),
}
SHORT_FLIGHT_KM = 1500
LONG_FLIGHT_KM = 6000

LARGEST_VARIATION = 0.08

LOWEST_FARE = 20
LOWEST_FARE_PER_KM = 0.03


def market_fare(origin_country: str, destination_country: str, km: float) -> float:
    if {origin_country, destination_country} <= NORTH_AMERICA:
        return NORTH_AMERICA_FIXED_COST + NORTH_AMERICA_PER_KM * km
    fare = FIXED_COST + PER_KM * min(km, LONG_HAUL_KM) + LONG_HAUL_PER_KM * max(km - LONG_HAUL_KM, 0)
    is_lower_fare_market = {origin_country, destination_country} <= LOWER_FARE_COUNTRIES
    return fare * (LOWER_FARE_LEVEL if is_lower_fare_market else 1)


def airline_level(kind: str, km: float) -> float:
    short, long = AIRLINE_LEVEL[kind]
    progress = min(max((km - SHORT_FLIGHT_KM) / (LONG_FLIGHT_KM - SHORT_FLIGHT_KM), 0), 1)
    return short + (long - short) * progress


def competition_level(airlines_on_route: int) -> float:
    if airlines_on_route <= 1:
        return 1.10
    if airlines_on_route == 2:
        return 1.00
    return 0.94 if airlines_on_route <= 4 else 0.90


def departure_level(hour: int) -> float:
    if hour < 6 or hour >= 21:
        return 0.92
    if 7 <= hour < 10 or 16 <= hour < 20:
        return 1.06
    return 1.00


def quiet_day_fare(
    origin_country: str, destination_country: str, km: float, kind: str, airlines_on_route: int,
    departure_hour: int, flight_number: str,
) -> int:
    variation = 1 + LARGEST_VARIATION * (2 * fraction(f"fare {flight_number}") - 1)
    fare = (
        market_fare(origin_country, destination_country, km)
        * airline_level(kind, km)
        * competition_level(airlines_on_route)
        * departure_level(departure_hour)
        * variation
    )
    return round(max(fare, LOWEST_FARE + LOWEST_FARE_PER_KM * km))
