/** Tests for pricing and ranking multi-city trips. */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { setFlightSource } from "./flightSource";
import { SAMPLE_FLIGHTS } from "./testing/sampleFlights";
import { addCityCosts, flightsOf, listOrders, moveHome, priceTrip, rankTrips, toTripText } from "./trips";

const DATE = "2027-02-12";
const STOPS = [
  { code: "CDG", nights: 3 },
  { code: "FCO", nights: 2 },
  { code: "BUD", nights: 4 },
];

beforeEach(() => {
  setFlightSource(SAMPLE_FLIGHTS);
  vi.stubGlobal("localStorage", { getItem: () => null });
});

describe("listOrders", () => {
  it("should return every permutation", () => {
    expect(new Set(listOrders([1, 2, 3, 4]).map(String)).size).toBe(24);
  });

  it("should return the listed order first", () => {
    expect(listOrders(["a", "b", "c"])[0]).toEqual(["a", "b", "c"]);
  });
});

describe("priceTrip", () => {
  it("should start and end at home", () => {
    expect(priceTrip("LGW", STOPS, DATE).codes).toEqual(["LGW", "CDG", "FCO", "BUD", "LGW"]);
  });

  it("should total the leg fares", () => {
    const trip = priceTrip("LGW", STOPS, DATE);
    expect(trip.price).toBe(trip.legs.reduce((sum, leg) => sum + leg.price, 0));
  });

  it("should date each leg after the nights spent in the previous city", () => {
    expect(priceTrip("LGW", STOPS, DATE).legs.map((leg) => leg.date)).toEqual([
      "2027-02-12",
      "2027-02-15",
      "2027-02-17",
      "2027-02-21",
    ]);
  });
});

describe("priceTrip without any stops", () => {
  it("should cost nothing to go nowhere", () => {
    expect(priceTrip("LGW", [], DATE)).toMatchObject({ legs: [], price: 0 });
  });
});

describe("priceTrip with an overnight flight", () => {
  const priceBangkok = () => priceTrip("LGW", [{ code: "BKK", nights: 3 }], DATE);

  it("should say when the flight lands", () => {
    expect(priceBangkok().legs[0].arrivalDate).toBe("2027-02-13");
  });

  it("should count nights from the day the flight lands", () => {
    expect(priceBangkok().legs[1].date).toBe("2027-02-16");
  });
});

describe("rankTrips", () => {
  it("should put the lowest fare first when sorting by price", () => {
    const trips = rankTrips("LGW", STOPS, DATE, "price");
    expect(trips[0].price).toBe(Math.min(...trips.map((t) => t.price)));
  });

  it("should put the shortest travel time first when sorting by duration", () => {
    const trips = rankTrips("LGW", STOPS, DATE, "duration");
    expect(trips[0].minutes).toBe(Math.min(...trips.map((t) => t.minutes)));
  });
});

describe("moveHome", () => {
  const trip = { home: "LGW", stops: [{ code: "CDG", nights: 2 }, { code: "FCO", nights: 3 }] };

  it("should keep the stops", () => {
    expect(moveHome(trip, "DUB")).toEqual({ ...trip, home: "DUB" });
  });

  it("should give the old home the place of a stop in the new home city", () => {
    expect(moveHome(trip, "ORY").stops[0]).toEqual({ code: "LGW", nights: 2 });
  });
});

describe("addCityCosts", () => {
  it("should skip cities already in the trip", () => {
    const codes = addCityCosts("LGW", STOPS, DATE).map((c) => c.code);
    expect(codes).not.toContain("CDG");
  });

  it("should skip other airports in the home city", () => {
    expect(addCityCosts("LHR", STOPS, DATE).map((c) => c.code)).not.toContain("LGW");
  });

  it("should report the difference between the best trips with and without the city", () => {
    const [first] = addCityCosts("LGW", STOPS, DATE);
    const before = rankTrips("LGW", STOPS, DATE, "price")[0].price;
    const after = rankTrips("LGW", [...STOPS, { code: first.code, nights: 3 }], DATE, "price")[0].price;
    expect(first.extra).toBe(after - before);
  });

  it("should only price flights to the busiest airports, because pricing every one freezes the page", () => {
    const busiest = SAMPLE_FLIGHTS.airports[0];
    const quiet = Array.from({ length: 500 }, (_, i) => ({ ...busiest, code: `Q${i}`, city: `Quiet ${i}` }));
    const priced = new Set<string>();
    setFlightSource({
      ...SAMPLE_FLIGHTS,
      airports: [...SAMPLE_FLIGHTS.airports, ...quiet],
      airportByCode: new Map([...SAMPLE_FLIGHTS.airportByCode, ...quiet.map((a) => [a.code, a] as const)]),
      flightsBetween: (from, to, date) => {
        priced.add(to);
        const sampled = (code: string) => (code.startsWith("Q") ? busiest.code : code);
        return SAMPLE_FLIGHTS.flightsBetween(sampled(from), sampled(to), date);
      },
    });
    addCityCosts("LGW", STOPS, DATE);
    expect(priced.size).toBeLessThanOrEqual(100);
  });
});

describe("flightsOf", () => {
  const priceIt = () => priceTrip("LGW", [{ code: "FCO", nights: 3 }, { code: "BUD", nights: 2 }], DATE);

  it("should cost the same as the trip", () => {
    expect(flightsOf(priceIt()).reduce((sum, f) => sum + f.price, 0)).toBe(priceIt().price);
  });

  it("should take as long as the trip", () => {
    expect(flightsOf(priceIt()).reduce((sum, f) => sum + f.minutes, 0)).toBe(priceIt().minutes);
  });

  it("should put each airline and airport in the copied text", () => {
    const [first] = flightsOf(priceIt());
    expect(toTripText(priceIt())).toContain(`${first.airline} ${first.flightNumber}`);
  });
});
