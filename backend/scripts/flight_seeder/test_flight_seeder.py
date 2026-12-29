"""Tests for the flight seeder. Run from this folder with: python3 -m unittest"""

import csv
import unittest
from collections import Counter

from added_routes import ADDED_AIRPORTS, added_services
from aircraft import AIRCRAFT, can_fly, choose_aircraft
from airlines import FLEETS, LOW_COST, SUCCESSORS, SUCCESSORS_BY_ROUTE, ULTRA_LOW_COST, FULL, successor_of
from fares import market_fare, quiet_day_fare
from flights import (
    Airport, Flight, add_missing_routes, departure_times, distance_km, rebuild, replace_closed_airlines,
)
from seed_flights import AIRPORTS_CSV, read_added_airports, to_airport

LHR = Airport("LHR", "United Kingdom", 51.47, -0.46, 0)
JFK = Airport("JFK", "United States", 40.64, -73.78, -5)
DOH = Airport("DOH", "Qatar", 25.27, 51.61, 3)
AKL = Airport("AKL", "New Zealand", -37.0, 174.79, 12)
SCY = Airport("SCY", "Ecuador", -0.91, -89.62, -6)
AIRPORTS = {a.code: a for a in (LHR, JFK, DOH, AKL, SCY)}


def flight(airline="BA", origin="LHR", destination="JFK", aircraft="77W", number="BA100", departs=600, flight_id=1):
    return Flight(flight_id, airline, origin, destination, aircraft, number, departs, 9.0)


def fare(km=1000, kind=FULL, rivals=2, hour=12, number="BA100"):
    return quiet_day_fare("France", "Spain", km, kind, rivals, hour, number)


def world_airports():
    """A stand-in for every airport the added routes use, so that they can be scheduled without a database."""
    codes = {code for _, base, away, _ in added_services() for code in (base, away)}
    return {code: Airport(code, "France", i % 60, i % 170, 0) for i, code in enumerate(sorted(codes))}


class FareTests(unittest.TestCase):
    def test_should_give_the_same_fare_every_time(self):
        self.assertEqual(fare(), fare())

    def test_should_cost_more_to_fly_further(self):
        self.assertLess(fare(km=1000), fare(km=5000))

    def test_should_cost_less_on_a_no_frills_airline(self):
        self.assertLess(fare(kind=ULTRA_LOW_COST), fare(kind=LOW_COST))

    def test_should_cost_more_without_rivals(self):
        self.assertLess(fare(rivals=5), fare(rivals=1))

    def test_should_keep_a_five_hour_budget_flight_above_100_dollars(self):
        cheapest = min(fare(4000, ULTRA_LOW_COST, 9, 5, f"FR{n}") for n in range(500))
        self.assertGreater(cheapest, 100)

    def test_should_price_new_york_to_london_near_its_published_average(self):
        self.assertAlmostEqual(market_fare("United States", "United Kingdom", 5540), 420, delta=60)


class AircraftTests(unittest.TestCase):
    def test_should_keep_an_aircraft_that_fits(self):
        self.assertEqual(choose_aircraft("320", ["319", "320"], 1000, "key"), "320")

    def test_should_replace_an_aircraft_without_the_range(self):
        self.assertEqual(choose_aircraft("738", ["738", "77W"], 12000, "key"), "77W")

    def test_should_replace_an_aircraft_the_airline_does_not_own(self):
        self.assertEqual(choose_aircraft("744", ["738"], 1000, "key"), "738")

    def test_should_prefer_a_narrow_body_on_a_short_route(self):
        self.assertEqual(choose_aircraft(None, ["77W", "738"], 2000, "key"), "738")

    def test_should_use_a_wide_body_on_a_short_route_when_there_is_nothing_smaller(self):
        self.assertEqual(choose_aircraft(None, ["388"], 400, "key"), "388")

    def test_should_mostly_cross_the_atlantic_on_a_wide_body(self):
        flown = [choose_aircraft(None, ["32Q", "772", "77W", "789"], 5540, str(n)) for n in range(200)]
        self.assertLess(flown.count("32Q"), 80)

    def test_should_find_nothing_when_no_aircraft_reaches(self):
        self.assertIsNone(choose_aircraft(None, ["738"], 9000, "key"))


class AirlineTests(unittest.TestCase):
    def test_should_know_every_aircraft_in_every_fleet(self):
        self.assertEqual({code for fleet in FLEETS.values() for code in fleet} - set(AIRCRAFT), set())

    def test_should_know_the_fleet_of_every_successor(self):
        successors = {*SUCCESSORS.values(), *SUCCESSORS_BY_ROUTE.values()} - {None}
        self.assertEqual(successors - set(FLEETS), set())

    def test_should_never_hand_routes_to_another_closed_airline(self):
        self.assertEqual({*SUCCESSORS.values(), *SUCCESSORS_BY_ROUTE.values()} & set(SUCCESSORS), set())

    def test_should_list_route_successors_in_alphabetical_order_so_they_are_found(self):
        self.assertEqual([r for r in SUCCESSORS_BY_ROUTE if r[1] > r[2]], [])

    def test_should_use_the_route_successor_in_both_directions(self):
        self.assertEqual(successor_of("BE", "TAY", "HEL"), "AY")


class ReplaceClosedAirlinesTests(unittest.TestCase):
    def test_should_renumber_a_flight_for_its_successor(self):
        moved = replace_closed_airlines([flight("OZ", number="OZ201")], Counter())
        self.assertRegex(moved[0].number, r"^KE\d{3,4}$")

    def test_should_drop_a_flight_the_successor_already_has(self):
        both = [flight("OZ", number="OZ201", flight_id=1), flight("KE", number="KE81", flight_id=2)]
        self.assertEqual([f.number for f in replace_closed_airlines(both, Counter())], ["KE81"])


class AddedRouteTests(unittest.TestCase):
    def test_should_have_airport_details_for_every_added_airport(self):
        self.assertEqual({row["iata_code"] for row in read_added_airports()}, set(ADDED_AIRPORTS))

    def test_should_use_the_listed_country_for_every_added_airport(self):
        countries = {row["iata_code"]: to_airport(row).country for row in read_added_airports()}
        self.assertEqual(countries, {code: country for code, (_, country, _) in ADDED_AIRPORTS.items()})

    def test_should_only_add_routes_the_airline_can_fly(self):
        with open(AIRPORTS_CSV, newline="") as f:
            airports = {row["iata_code"]: to_airport(row) for row in csv.DictReader(f)}
        out_of_reach = [
            (airline, base, away) for airline, base, away, _ in added_services()
            if not any(can_fly(code, distance_km(airports[base], airports[away])) for code in FLEETS[airline])
        ]
        self.assertEqual(out_of_reach, [])

    def test_should_add_a_flight_back_for_every_route_out(self):
        added = {(f.airline, f.origin, f.destination) for f in add_missing_routes([], world_airports(), Counter())}
        self.assertEqual({(a, d, o) for a, o, d in added}, added)

    def test_should_not_reuse_a_flight_number(self):
        numbers = [f.number for f in add_missing_routes([], world_airports(), Counter())]
        self.assertEqual(len(numbers), len(set(numbers)))

    def test_should_not_add_a_route_the_airline_already_flies(self):
        added = add_missing_routes([flight("BA", "LHR", "JFK")], world_airports(), Counter())[1:]
        self.assertNotIn(("BA", "LHR", "JFK"), {(f.airline, f.origin, f.destination) for f in added})

    def test_should_fly_as_often_as_asked(self):
        self.assertEqual(len(departure_times(LHR, JFK, 8, "BA")), 8)

    def test_should_land_when_the_airport_is_awake(self):
        landings = [(t + 414 + 300) % 1440 for t in departure_times(JFK, LHR, 8, "BA")]
        self.assertEqual([t for t in landings if not 295 <= t <= 1415], [])


class RebuildTests(unittest.TestCase):
    def rebuilt(self, *flights):
        return {f.flight_id: f for f in rebuild(list(flights), AIRPORTS | world_airports() | AIRPORTS)[0]}

    def test_should_remove_a_flight_to_where_it_started(self):
        self.assertNotIn(1, self.rebuilt(flight(destination="LHR")))

    def test_should_remove_long_haul_flights_filed_under_the_galapagos(self):
        self.assertNotIn(1, self.rebuilt(flight(destination="SCY")))

    def test_should_send_an_aircraft_that_reaches_auckland(self):
        flown = self.rebuilt(flight("QR", "DOH", "AKL", "738", "QR920"))[1]
        self.assertGreater(AIRCRAFT[flown.aircraft].range_km, 14500)

    def test_should_change_nothing_the_second_time(self):
        airports = AIRPORTS | world_airports() | AIRPORTS
        first, _ = rebuild([flight("OZ", number="OZ201"), flight("QR", "DOH", "AKL", "738", "QR920", flight_id=2)], airports)
        self.assertEqual(rebuild(first, airports)[0], first)


if __name__ == "__main__":
    unittest.main()
