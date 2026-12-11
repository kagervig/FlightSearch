#!/usr/bin/env python3
"""
generate_flights.py — Build a flight seed CSV for a target airport set.

For each target airport:
  1. Collects matching flights from the source CSV (both endpoints in target).
  2. Tops up to --min departures (default: 45) with synthetic routes.

Synthetic routes connect airports to nearby hubs first, then other nearby
target airports. Airlines are drawn from a country-level map built from the
source data; unknown countries fall back to a regional default list.
Both directions are generated for every synthetic route.

Usage:
    python generate_flights.py <target_airports_file> [output_file] [--min N]
"""

import csv
import math
import random
import re
import sys
from collections import defaultdict
from pathlib import Path

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
DATA_DIR     = Path("/Users/kristianallin/Code/Flightdata/July 2026 re-seed")
AIRLINES_CSV = DATA_DIR / "airlines.csv"
AIRPORTS_CSV = DATA_DIR / "airports.csv"
FLIGHTS_CSV  = DATA_DIR / "flights.csv"
PLANES_CSV   = DATA_DIR / "planes.csv"

FIELDS = [
    "airline_code", "origin", "destination",
    "aircraft_type", "flight_number", "departure_time", "ticket_price",
]

# ---------------------------------------------------------------------------
# Hub airports — preferred synthetic destinations
# ---------------------------------------------------------------------------
HUB_AIRPORTS = set(
    "SIN HKG CAN PVG ICN SYD SCL EZE GIG GRU CPT ADD FCO BCN LIS BOM "
    "DEL MAD KUL MNL YYZ YVR YUL SFO LGA DEN MIA MCO DFW LIM AUH DXB IST BER"
    .split()
)

# ---------------------------------------------------------------------------
# Aircraft
# ---------------------------------------------------------------------------
RANGE_FACTOR = 0.95

AIRCRAFT_MAX_RANGE_KM: dict[str, int] = {
    "AN4": 2000, "AT5": 1600, "ATR": 1600, "AT7": 1900,
    "BE1": 2800, "BEC": 2800, "BEH": 2800,
    "CNA": 1500, "DHT": 1500, "DH8": 2500,
    "F50": 1750, "JST": 1400, "SF3": 1700,
    "EM2": 1800, "ER4": 3000, "ERD": 3000, "ERJ": 3000,
    "E70": 3700, "E75": 3700, "EMJ": 4100,
    "CR2": 3000, "CRJ": 3800, "CR7": 3800, "CR9": 3800,
    "AR1": 2000, "AR8": 2000, "146": 2900,
    "E90": 4100, "E95": 4100,
    "318": 5000, "319": 6800, "320": 6100, "32S": 6300, "321": 5900,
    "732": 3000, "733": 4800, "734": 4200, "735": 5000, "736": 5700,
    "73G": 6200, "737": 5000, "738": 5765, "739": 6300, "73M": 6570,
    "M80": 4600, "SU1": 4500, "T20": 6800, "YK2": 3600, "IL9": 9800,
    "752": 7600, "753": 6700, "757": 7600,
    "310": 8700, "AB3": 8700,
    "330": 10500, "332": 11750, "333": 10200,
    "763": 9400,  "764": 10400, "767": 9400,
    "340": 12500, "342": 12000, "343": 12500, "345": 14800, "346": 14600,
    "772": 9700,  "773": 11100, "777": 13500, "77L": 17395, "77W": 13650,
    "787": 13620, "788": 13620, "350": 15000,
    "380": 15200, "388": 15200,
    "744": 13450, "747": 13450,
}

AIRCRAFT_MIN_DISTANCE_KM: dict[str, int] = {
    "747": 1500, "744": 1500, "380": 1800, "388": 1800,
    "777": 1500, "772": 1500, "77L": 2000, "77W": 2000, "773": 1500,
    "787": 1200, "788": 1200, "350": 1200,
    "340": 1200, "342": 1200, "343": 1200, "345": 2000, "346": 2000,
    "330": 600,  "332": 600,  "333": 600,
    "767": 600,  "763": 600,  "764": 800,
    "752": 600,  "753": 800,  "757": 500,
    "310": 700,  "AB3": 700,
}

# (max_distance_km, candidates)
DISTANCE_BANDS: list[tuple[float, list[str]]] = [
    (400,      ["DH8", "AT7", "AT5", "SF3", "CR2"]),
    (1200,     ["AT7", "CR7", "CR9", "E75", "E90", "DH8"]),
    (3000,     ["319", "320", "738", "E90", "E95", "CR9", "73G"]),
    (5500,     ["320", "321", "738", "739", "757", "752"]),
    (8500,     ["330", "332", "333", "767", "763", "757", "753"]),
    (11000,    ["777", "772", "787", "788", "767", "340", "343"]),
    (math.inf, ["777", "77W", "787", "788", "350", "380", "747", "744"]),
]

# ---------------------------------------------------------------------------
# Regional fallback airlines (used when source data has no airline for a country)
# ---------------------------------------------------------------------------
REGION_AIRLINES: dict[str, list[str]] = {
    "Europe":        ["LH","FR","U2","BA","AF","KL","IB","TP","SK","LO","OS","AY","VY","EW","TK"],
    "North America": ["AA","UA","DL","WN","AC","WS","B6","AS","NK","F9"],
    "South America": ["LA","AV","JJ","G3","AD","AR","CM","4M"],
    "Asia Pacific":  ["SQ","CX","QF","JL","KE","TG","MH","GA","PR","CI","VN","OZ"],
    "Middle East":   ["EK","EY","QR","GF","WY","RJ","ME"],
    "Africa":        ["ET","SA","AT","MS","KQ","RB","TU"],
    "Caribbean":     ["BW","CM","AA","DL"],
    "default":       ["AA","LH","EK","UA","AF"],
}

COUNTRY_REGION: dict[str, str] = {
    "United Kingdom":"Europe","Germany":"Europe","France":"Europe","Spain":"Europe",
    "Italy":"Europe","Netherlands":"Europe","Portugal":"Europe","Sweden":"Europe",
    "Norway":"Europe","Denmark":"Europe","Finland":"Europe","Switzerland":"Europe",
    "Austria":"Europe","Belgium":"Europe","Poland":"Europe","Czech Republic":"Europe",
    "Hungary":"Europe","Romania":"Europe","Bulgaria":"Europe","Greece":"Europe",
    "Croatia":"Europe","Slovenia":"Europe","Slovakia":"Europe","Serbia":"Europe",
    "Kosovo":"Europe","Latvia":"Europe","Lithuania":"Europe","Estonia":"Europe",
    "Ireland":"Europe","Iceland":"Europe","Luxembourg":"Europe","Malta":"Europe",
    "Cyprus":"Europe","Turkey":"Europe","Albania":"Europe","Bosnia and Herzegovina":"Europe",
    "North Macedonia":"Europe","Montenegro":"Europe","Ukraine":"Europe","Belarus":"Europe",
    "Moldova":"Europe","Russia":"Europe","Georgia":"Europe","Armenia":"Europe",
    "United States":"North America","Canada":"North America","Mexico":"North America",
    "Brazil":"South America","Argentina":"South America","Colombia":"South America",
    "Peru":"South America","Chile":"South America","Venezuela":"South America",
    "Ecuador":"South America","Bolivia":"South America","Paraguay":"South America",
    "Uruguay":"South America","Costa Rica":"South America","Guatemala":"South America",
    "Panama":"South America","Honduras":"South America","El Salvador":"South America",
    "Dominican Republic":"Caribbean","Jamaica":"Caribbean",
    "Trinidad and Tobago":"Caribbean","Cuba":"Caribbean","Barbados":"Caribbean",
    "Japan":"Asia Pacific","China":"Asia Pacific","South Korea":"Asia Pacific",
    "Australia":"Asia Pacific","New Zealand":"Asia Pacific","Singapore":"Asia Pacific",
    "Malaysia":"Asia Pacific","Indonesia":"Asia Pacific","Philippines":"Asia Pacific",
    "Thailand":"Asia Pacific","Vietnam":"Asia Pacific","India":"Asia Pacific",
    "Sri Lanka":"Asia Pacific","Nepal":"Asia Pacific","Myanmar":"Asia Pacific",
    "Cambodia":"Asia Pacific","Laos":"Asia Pacific","Bangladesh":"Asia Pacific",
    "Taiwan":"Asia Pacific","Hong Kong":"Asia Pacific","Macau":"Asia Pacific",
    "United Arab Emirates":"Middle East","Saudi Arabia":"Middle East",
    "Qatar":"Middle East","Bahrain":"Middle East","Kuwait":"Middle East",
    "Oman":"Middle East","Jordan":"Middle East","Lebanon":"Middle East",
    "Israel":"Middle East","Iraq":"Middle East","Iran":"Middle East","Yemen":"Middle East",
    "South Africa":"Africa","Ethiopia":"Africa","Kenya":"Africa","Morocco":"Africa",
    "Egypt":"Africa","Tanzania":"Africa","Ghana":"Africa","Nigeria":"Africa",
    "Senegal":"Africa","Tunisia":"Africa","Algeria":"Africa","Libya":"Africa",
    "Uganda":"Africa","Rwanda":"Africa","Mozambique":"Africa","Zambia":"Africa",
    "Zimbabwe":"Africa","Botswana":"Africa","Namibia":"Africa","Angola":"Africa",
    "Cameroon":"Africa","Ivory Coast":"Africa","Madagascar":"Africa",
    "Seychelles":"Africa",
}

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


def select_aircraft(distance_km: float) -> str:
    for threshold, candidates in DISTANCE_BANDS:
        if distance_km <= threshold:
            return random.choice(candidates)
    return random.choice(DISTANCE_BANDS[-1][1])


def is_plausible(aircraft_code: str, distance_km: float) -> bool:
    mx = AIRCRAFT_MAX_RANGE_KM.get(aircraft_code)
    if mx and distance_km > mx * RANGE_FACTOR:
        return False
    return distance_km >= AIRCRAFT_MIN_DISTANCE_KM.get(aircraft_code, 0)


def departure_times(distance_km: float) -> list[str]:
    if distance_km < 1500:
        return ["07:00:00", "13:00:00", "19:30:00"]
    if distance_km < 5000:
        return ["08:00:00", "18:30:00"]
    return ["22:00:00"]


def route_price(distance_km: float) -> int:
    base = max(50, int(distance_km * 0.09))
    return base + random.randint(-base // 5, base // 5)


def normalise_time(t: str) -> str:
    t = t.strip()
    return t + ":00" if len(t) == 5 else t


def resolve_conflict(fn: str, used: set[str]) -> str:
    if fn not in used:
        return fn
    m = re.match(r"^([A-Za-z]*)(\d+)(.*)$", fn)
    if not m:
        i = 1
        while f"{fn}_{i}" in used:
            i += 1
        return f"{fn}_{i}"
    pfx, dig, sfx = m.group(1), m.group(2), m.group(3)
    cdig = "9" + dig[1:]
    cand = pfx + cdig + sfx
    while cand in used:
        cdig = str(int(cdig) + 1)
        cand = pfx + cdig + sfx
    return cand

# ---------------------------------------------------------------------------
# Loaders
# ---------------------------------------------------------------------------

def load_target_airports(path: str) -> set[str]:
    codes: set[str] = set()
    with open(path) as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            for code in re.split(r"[\s,]+", line):
                code = code.strip().upper()
                if code:
                    codes.add(code)
    return codes


def load_airport_data(path: Path) -> tuple[dict[str, tuple[float, float]], dict[str, str]]:
    """Returns (iata → (lat, lon), iata → country)."""
    coords: dict[str, tuple[float, float]] = {}
    country: dict[str, str] = {}
    with open(path) as f:
        for row in csv.DictReader(f):
            iata = row["iata_code"].strip()
            if not iata:
                continue
            try:
                coords[iata] = (float(row["latitude"]), float(row["longitude"]))
                country[iata] = row["country"].strip()
            except (ValueError, KeyError):
                pass
    # BER not in airports.csv — inject manually
    coords["BER"] = (52.3667, 13.5033)
    country["BER"] = "Germany"
    return coords, country


def load_valid_set(path: Path, key: str) -> set[str]:
    with open(path) as f:
        return {row[key].strip() for row in csv.DictReader(f)}


def load_valid_airlines(path: Path) -> set[str]:
    with open(path) as f:
        return {row["Airline Code"].strip() for row in csv.DictReader(f)}


def build_country_airline_map(
    flights_csv: Path,
    airport_country: dict[str, str],
    valid_airlines: set[str],
) -> dict[str, list[str]]:
    """country → list of airline codes seen operating from airports in that country."""
    mapping: dict[str, set[str]] = defaultdict(set)
    with open(flights_csv) as f:
        for row in csv.DictReader(f):
            al = row["airline_code"].strip()
            if al not in valid_airlines:
                continue
            for iata in (row["origin"].strip(), row["destination"].strip()):
                ctry = airport_country.get(iata)
                if ctry:
                    mapping[ctry].add(al)
    return {c: list(als) for c, als in mapping.items()}

# ---------------------------------------------------------------------------
# Synthetic generation
# ---------------------------------------------------------------------------

def airlines_for_airport(
    iata: str,
    airport_country: dict[str, str],
    country_airline_map: dict[str, list[str]],
    valid_airlines: set[str],
) -> list[str]:
    ctry = airport_country.get(iata, "")
    options = country_airline_map.get(ctry)
    if options:
        return options
    region = COUNTRY_REGION.get(ctry, "default")
    fallback = [al for al in REGION_AIRLINES.get(region, REGION_AIRLINES["default"]) if al in valid_airlines]
    return fallback or list(valid_airlines)[:10]


def sorted_candidates(
    origin: str,
    target_airports: set[str],
    airport_coords: dict[str, tuple[float, float]],
    already_routed: set[tuple[str, str]],
) -> list[tuple[float, str]]:
    """Returns (distance_km, dest) sorted: hubs first by distance, then others by distance."""
    orig_coords = airport_coords.get(origin)
    if not orig_coords:
        return []

    hubs, others = [], []
    for dest in target_airports:
        if dest == origin:
            continue
        pair = (min(origin, dest), max(origin, dest))
        if pair in already_routed:
            continue
        dest_coords = airport_coords.get(dest)
        if not dest_coords:
            continue
        dist = haversine_km(*orig_coords, *dest_coords)
        (hubs if dest in HUB_AIRPORTS else others).append((dist, dest))

    hubs.sort()
    others.sort()
    return hubs + others

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    args = sys.argv[1:]
    if not args:
        print("Usage: generate_flights.py <airports_file> [output_file] [--min N]", file=sys.stderr)
        sys.exit(1)

    min_flights = 45
    if "--min" in args:
        idx = args.index("--min")
        min_flights = int(args[idx + 1])
        args = [a for i, a in enumerate(args) if i not in (idx, idx + 1)]

    airports_file = args[0]
    output_file = args[1] if len(args) > 1 else str(DATA_DIR / "flights_seed.csv")

    random.seed(42)

    target_airports = load_target_airports(airports_file)
    airport_coords, airport_country = load_airport_data(AIRPORTS_CSV)
    valid_aircraft = load_valid_set(PLANES_CSV, "iata_code")
    valid_airlines = load_valid_airlines(AIRLINES_CSV)
    country_airline_map = build_country_airline_map(FLIGHTS_CSV, airport_country, valid_airlines)

    missing_coords = {a for a in target_airports if a not in airport_coords}
    if missing_coords:
        print(f"Warning: no coordinates for {sorted(missing_coords)} — skipping", file=sys.stderr)
    target_airports -= missing_coords

    print(f"Target airports: {len(target_airports)}", file=sys.stderr)

    # ------------------------------------------------------------------
    # Phase 1: filter source flights
    # ------------------------------------------------------------------
    rows: list[dict] = []
    aircraft_replaced = 0
    already_routed: set[tuple[str, str]] = set()

    with open(FLIGHTS_CSV) as f:
        for row in csv.DictReader(f):
            orig = row["origin"].strip()
            dest = row["destination"].strip()
            al   = row["airline_code"].strip()
            if orig not in target_airports or dest not in target_airports:
                continue
            if al not in valid_airlines:
                continue
            oc = airport_coords.get(orig)
            dc = airport_coords.get(dest)
            if not oc or not dc:
                continue
            dist = haversine_km(*oc, *dc)
            ac = row["aircraft_type"].strip() or None
            if ac and ac not in valid_aircraft:
                ac = None
            if ac and not is_plausible(ac, dist):
                ac = select_aircraft(dist)
                aircraft_replaced += 1
            elif not ac:
                ac = select_aircraft(dist)
            rows.append({
                "airline_code":   al,
                "origin":         orig,
                "destination":    dest,
                "aircraft_type":  ac,
                "flight_number":  row["flight_number"].strip(),
                "departure_time": normalise_time(row["departure_time"]),
                "ticket_price":   row["ticket_price"].strip(),
            })
            already_routed.add((min(orig, dest), max(orig, dest)))

    print(f"Source flights loaded: {len(rows):,}  (aircraft replaced: {aircraft_replaced})", file=sys.stderr)

    # ------------------------------------------------------------------
    # Phase 2: synthetic top-up
    # ------------------------------------------------------------------
    departure_count: dict[str, int] = defaultdict(int)
    for r in rows:
        departure_count[r["origin"]] += 1

    fn_counters: dict[str, int] = defaultdict(lambda: 6001)
    used_fns = {r["flight_number"] for r in rows}

    synthetic = 0

    for airport in sorted(target_airports, key=lambda a: departure_count[a]):
        if departure_count[airport] >= min_flights:
            continue

        airlines = airlines_for_airport(airport, airport_country, country_airline_map, valid_airlines)
        candidates = sorted_candidates(airport, target_airports, airport_coords, already_routed)

        for dist, dest in candidates:
            if departure_count[airport] >= min_flights:
                break

            pair = (min(airport, dest), max(airport, dest))
            already_routed.add(pair)

            al = random.choice(airlines)
            ac = select_aircraft(dist)
            times = departure_times(dist)
            p = route_price(dist)

            for t in times:
                # outbound
                fn = resolve_conflict(f"{al}{fn_counters[al]}", used_fns)
                fn_counters[al] += 1
                used_fns.add(fn)
                rows.append({
                    "airline_code":   al,
                    "origin":         airport,
                    "destination":    dest,
                    "aircraft_type":  ac,
                    "flight_number":  fn,
                    "departure_time": t,
                    "ticket_price":   str(p + random.randint(-20, 20)),
                })
                departure_count[airport] += 1
                synthetic += 1

                # return
                fn = resolve_conflict(f"{al}{fn_counters[al]}", used_fns)
                fn_counters[al] += 1
                used_fns.add(fn)
                rows.append({
                    "airline_code":   al,
                    "origin":         dest,
                    "destination":    airport,
                    "aircraft_type":  ac,
                    "flight_number":  fn,
                    "departure_time": t,
                    "ticket_price":   str(p + random.randint(-20, 20)),
                })
                departure_count[dest] += 1
                synthetic += 1

    print(f"Synthetic flights generated: {synthetic:,}", file=sys.stderr)

    # ------------------------------------------------------------------
    # Phase 3: fix numeric-only flight numbers
    # ------------------------------------------------------------------
    fixed = 0
    for row in rows:
        fn = row["flight_number"]
        if re.match(r"^\d+$", fn):
            used_fns.discard(fn)
            new_fn = resolve_conflict(f"{row['airline_code']}{fn}", used_fns)
            used_fns.add(new_fn)
            row["flight_number"] = new_fn
            fixed += 1

    print(f"Numeric-only flight numbers prefixed: {fixed}", file=sys.stderr)

    # ------------------------------------------------------------------
    # Phase 4: write output
    # ------------------------------------------------------------------
    under = [a for a in target_airports if departure_count[a] < min_flights]
    if under:
        print(f"Warning: {len(under)} airports still under {min_flights} departures: {sorted(under)}", file=sys.stderr)

    with open(output_file, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)

    print(f"Written {len(rows):,} flights → {output_file}", file=sys.stderr)


if __name__ == "__main__":
    main()
