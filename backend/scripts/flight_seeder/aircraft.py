"""Which aircraft can fly a route, and which one an airline would send."""

from typing import NamedTuple

from stable_hash import pick


class Aircraft(NamedTuple):
    name: str
    size: str
    range_km: int


PROP, REGIONAL, NARROW, LONG_NARROW, WIDE = "prop", "regional", "narrow", "long narrow", "wide"

# Range in service with a full cabin, which is shorter than the maker's headline figure
AIRCRAFT = {
    "BEH": Aircraft("Beechcraft 1900", PROP, 900),
    "SF3": Aircraft("Saab 340", PROP, 1000),
    "AT5": Aircraft("Aerospatiale/Alenia ATR 42-500", PROP, 1300),
    "AT7": Aircraft("Aerospatiale/Alenia ATR 72", PROP, 1500),
    "DH8": Aircraft("de Havilland Canada Dash 8", PROP, 2000),
    "CR2": Aircraft("Canadair Regional Jet 200", REGIONAL, 2500),
    "CR7": Aircraft("Canadair Regional Jet 700", REGIONAL, 2600),
    "CR9": Aircraft("Canadair Regional Jet 900", REGIONAL, 2800),
    "ER4": Aircraft("Embraer RJ145", REGIONAL, 2800),
    "E70": Aircraft("Embraer 170", REGIONAL, 3700),
    "E75": Aircraft("Embraer 175", REGIONAL, 3700),
    "E90": Aircraft("Embraer 190", REGIONAL, 4300),
    "E95": Aircraft("Embraer 195", REGIONAL, 4100),
    "295": Aircraft("Embraer 195-E2", REGIONAL, 4800),
    "220": Aircraft("Airbus A220", NARROW, 6000),
    "319": Aircraft("Airbus A319", NARROW, 6000),
    "320": Aircraft("Airbus A320", NARROW, 5700),
    "32S": Aircraft("Airbus A320neo", NARROW, 6200),
    "321": Aircraft("Airbus A321", NARROW, 5600),
    "32Q": Aircraft("Airbus A321neo", LONG_NARROW, 7300),
    "733": Aircraft("Boeing 737-300", NARROW, 4000),
    "73G": Aircraft("Boeing 737-700", NARROW, 6000),
    "738": Aircraft("Boeing 737-800", NARROW, 5500),
    "739": Aircraft("Boeing 737-900", NARROW, 5400),
    "73M": Aircraft("Boeing 737 MAX 8", NARROW, 6400),
    "7M9": Aircraft("Boeing 737 MAX 9", NARROW, 6300),
    "752": Aircraft("Boeing 757-200", LONG_NARROW, 7000),
    "753": Aircraft("Boeing 757-300", LONG_NARROW, 6200),
    "332": Aircraft("Airbus A330-200", WIDE, 12800),
    "333": Aircraft("Airbus A330-300", WIDE, 11300),
    "339": Aircraft("Airbus A330-900neo", WIDE, 13000),
    "343": Aircraft("Airbus A340-300", WIDE, 13000),
    "346": Aircraft("Airbus A340-600", WIDE, 14000),
    "351": Aircraft("Airbus A350-1000", WIDE, 16000),
    "359": Aircraft("Airbus A350-900", WIDE, 15300),
    "388": Aircraft("Airbus A380-800", WIDE, 14800),
    "744": Aircraft("Boeing 747-400", WIDE, 13000),
    "74H": Aircraft("Boeing 747-8", WIDE, 14300),
    "763": Aircraft("Boeing 767-300", WIDE, 11000),
    "764": Aircraft("Boeing 767-400", WIDE, 10400),
    "772": Aircraft("Boeing 777-200", WIDE, 13500),
    "773": Aircraft("Boeing 777-300", WIDE, 10500),
    "77L": Aircraft("Boeing 777-200LR", WIDE, 15800),
    "77W": Aircraft("Boeing 777-300ER", WIDE, 14000),
    "788": Aircraft("Boeing 787-8", WIDE, 13500),
    "789": Aircraft("Boeing 787-9", WIDE, 14100),
    "78X": Aircraft("Boeing 787-10", WIDE, 11700),
}

# The distances each size is normally used for. Airlines do stray outside them, but never past the range.
USUAL_KM = {
    PROP: (0, 900),
    REGIONAL: (150, 2500),
    NARROW: (250, 5200),
    LONG_NARROW: (800, 7300),
    WIDE: (1200, 16000),
}

# Beyond this most airlines send a wide-body, even where a long-range narrow-body would reach
LONG_HAUL_KM = 4500


def can_fly(code: str, km: float) -> bool:
    return code in AIRCRAFT and km <= AIRCRAFT[code].range_km


def is_usual(code: str, km: float) -> bool:
    shortest, longest = USUAL_KM[AIRCRAFT[code].size]
    return can_fly(code, km) and shortest <= km <= longest


def choose_aircraft(current: str | None, fleet: list[str], km: float, key: str) -> str | None:
    """Keeps the current aircraft if the airline would really use it here, or picks another. None if nothing reaches."""
    usual = [code for code in fleet if is_usual(code, km)]
    if current in usual:
        return current
    # Wide-bodies fly some shorter routes, but an airline with something smaller sends that
    smaller = [code for code in usual if AIRCRAFT[code].size != WIDE and km <= LONG_HAUL_KM]
    options = smaller or usual or [code for code in fleet if can_fly(code, km)]
    return pick(options, key) if options else None
