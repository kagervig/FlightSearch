#!/usr/bin/env python3
"""Tests for the pure parsing helpers in add_route_flights.py.

Run directly: `python test_add_route_flights.py`. Exits non-zero on failure.
These cover the CSV-parsing logic; the database interaction is excluded because
it requires a live connection.
"""

from add_route_flights import (
    parse_flight_count,
    spread_times,
    resolve_price,
    parse_carriers,
    _first_aircraft,
)


def test_flight_count_takes_upper_bound_of_range():
    assert parse_flight_count("0-1 flights") == 1
    assert parse_flight_count("2-3 flights") == 3
    assert parse_flight_count("6-9 flights") == 9


def test_flight_count_reads_single_value():
    assert parse_flight_count("5 flights") == 5


def test_flight_count_defaults_to_one_when_zero_or_blank():
    assert parse_flight_count("0") == 1
    assert parse_flight_count("") == 1


def test_spread_times_returns_requested_count():
    assert len(spread_times(4)) == 4


def test_spread_times_single_flight_uses_day_start():
    assert spread_times(1) == ["06:00:00"]


def test_spread_times_spans_the_day():
    times = spread_times(3)
    assert times[0] == "06:00:00"
    assert times[-1] == "22:00:00"


def test_resolve_price_uses_positive_route_price():
    assert resolve_price("70", "125") == 70


def test_resolve_price_falls_back_to_duration_when_missing():
    assert resolve_price("", "100") == 50


def test_resolve_price_uses_default_when_nothing_usable():
    assert resolve_price("0", "") == 50


def test_parse_carriers_reads_python_literal_list():
    raw = "[{'carrier': 'W6', 'aircraft_codes': '32S'}]"
    assert parse_carriers(raw) == [("W6", "32S")]


def test_parse_carriers_deduplicates_by_code():
    raw = "[{'carrier': 'W6', 'aircraft_codes': '32S'}, {'carrier': 'W6', 'aircraft_codes': '320'}]"
    assert parse_carriers(raw) == [("W6", "32S")]


def test_parse_carriers_returns_empty_on_malformed_input():
    assert parse_carriers("not a list") == []


def test_first_aircraft_handles_zero_and_lists():
    assert _first_aircraft(0) is None
    assert _first_aircraft("320,321") == "320"


def _run():
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for test in tests:
        test()
        print(f"ok  {test.__name__}")
    print(f"\n{len(tests)} passed")


if __name__ == "__main__":
    _run()
