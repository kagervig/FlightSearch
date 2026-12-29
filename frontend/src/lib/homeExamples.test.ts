/** Tests for the example trips on the home page. */

import { describe, expect, it } from "vitest";
import { cityOf, getAirport } from "./airports";
import { setFlightSource } from "./flightSource";
import { budgetExample, inspireExample, orderExample, weekendExample } from "./homeExamples";
import { SAMPLE_FLIGHTS } from "./testing/sampleFlights";

setFlightSource(SAMPLE_FLIGHTS);

const DATE = "2027-02-12";
const HOMES = ["LGW", "YYZ", "FCO"];
const PICTURED = new Set(["CDG", "JFK", "BKK", "CPT", "FCO", "LIS", "ATH", "BCN", "AMS", "YYZ", "MIA", "RAK"]);

describe("weekendExample", () => {
  it("should list the cheapest returns, cheapest first", () => {
    const prices = weekendExample("LGW", DATE).map((o) => o.price);
    expect(prices).toHaveLength(5);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});

describe("budgetExample", () => {
  it.each(HOMES)("should end back in %s without going over the budget", (home) => {
    const flights = budgetExample(home, DATE, 600, PICTURED);
    expect(cityOf(flights[flights.length - 1].to)).toBe(cityOf(home));
    expect(flights.reduce((sum, f) => sum + f.price, 0)).toBeLessThanOrEqual(600);
  });

  it("should visit fewer cities on a smaller budget", () => {
    const full = budgetExample("LGW", DATE, 5000, PICTURED);
    const total = full.reduce((sum, f) => sum + f.price, 0);
    expect(full).toHaveLength(5);
    expect(budgetExample("LGW", DATE, total - 1, PICTURED).length).toBeLessThan(5);
  });

  it("should only visit well-known cities, the ones with a picture", () => {
    const visited = budgetExample("LGW", DATE, 5000, PICTURED).slice(0, -1).map((f) => f.to);
    expect(visited.every((code) => PICTURED.has(code))).toBe(true);
  });

  it("should be empty when the budget doesn't cover any trip", () => {
    expect(budgetExample("LGW", DATE, 1, PICTURED)).toEqual([]);
  });
});

describe("inspireExample", () => {
  it("should show one place per region, only where there is a picture", () => {
    const flights = inspireExample("LGW", DATE, PICTURED);
    const regions = flights.map((f) => getAirport(f.to).region);
    expect(flights.length).toBeGreaterThan(1);
    expect(new Set(regions).size).toBe(regions.length);
    expect(flights.every((f) => PICTURED.has(f.to))).toBe(true);
  });
});

describe("orderExample", () => {
  it.each(HOMES)("should price all 120 orders of five cities from %s, none of them home", (home) => {
    const trips = orderExample(home, DATE);
    expect(trips).toHaveLength(120);
    expect(trips[0].stops.map((s) => cityOf(s.code))).not.toContain(cityOf(home));
  });
});
