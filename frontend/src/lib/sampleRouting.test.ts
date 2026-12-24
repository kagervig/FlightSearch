/** Tests for the sample routing engine that powers the /design prototypes. */

import { describe, expect, it } from "vitest";
import {
  moveHome,
  SAMPLE_AIRPORTS,
  addCityCosts,
  cheapestByDepartureDate,
  legBetween,
  listOrders,
  paretoTrips,
  priceTrip,
  rankTrips,
  shiftIsoDate,
  toItineraryText,
} from "./sampleRouting";

const DATE = "2027-02-12";
const STOPS = [
  { code: "CDG", nights: 3 },
  { code: "FCO", nights: 2 },
  { code: "BUD", nights: 4 },
];

describe("listOrders", () => {
  it("should return every permutation", () => {
    expect(new Set(listOrders([1, 2, 3, 4]).map(String)).size).toBe(24);
  });

  it("should return the listed order first", () => {
    expect(listOrders(["a", "b", "c"])[0]).toEqual(["a", "b", "c"]);
  });
});

describe("shiftIsoDate", () => {
  it("should cross month boundaries", () => {
    expect(shiftIsoDate("2027-02-27", 3)).toBe("2027-03-02");
  });
});

describe("legBetween", () => {
  it("should return the same fare for the same inputs", () => {
    expect(legBetween("LGW", "CDG", DATE)).toEqual(legBetween("LGW", "CDG", DATE));
  });

  it("should give every pair of airports a positive fare", () => {
    const codes = SAMPLE_AIRPORTS.map((a) => a.code);
    const prices = codes.flatMap((from) =>
      codes.filter((to) => to !== from).map((to) => legBetween(from, to, DATE).price)
    );
    expect(Math.min(...prices)).toBeGreaterThan(0);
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

describe("priceTrip with an overnight flight", () => {
  const trip = priceTrip("LGW", [{ code: "BKK", nights: 3 }], DATE);

  it("should say when the flight lands", () => {
    expect(trip.legs[0].arrivalDate).toBe("2027-02-13");
  });

  it("should count nights from the day the flight lands", () => {
    expect(trip.legs[1].date).toBe("2027-02-16");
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

describe("paretoTrips", () => {
  it("should drop trips that another trip beats on both price and time", () => {
    const trips = rankTrips("LGW", STOPS, DATE, "price");
    const beaten = paretoTrips(trips).filter((t) =>
      trips.some((o) => o.price < t.price && o.minutes < t.minutes)
    );
    expect(beaten).toEqual([]);
  });

  it("should include the cheapest trip", () => {
    const trips = rankTrips("LGW", STOPS, DATE, "price");
    expect(paretoTrips(trips)[0].price).toBe(trips[0].price);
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
});

describe("cheapestByDepartureDate", () => {
  it("should return one entry per day", () => {
    expect(cheapestByDepartureDate("LGW", STOPS, DATE, 14)).toHaveLength(14);
  });
});

describe("toItineraryText", () => {
  it("should list one line per leg plus a total", () => {
    const text = toItineraryText(priceTrip("LGW", STOPS, DATE));
    expect(text.split("\n")).toHaveLength(5);
  });
});
