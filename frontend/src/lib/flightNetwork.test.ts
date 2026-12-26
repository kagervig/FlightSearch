/** Tests for searching the database's flights in the browser. */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createFlightNetwork, type FlightNetworkData } from "./flightNetwork";
import { setFlightSource } from "./flightSource";
import { buildRoute, onwardOptions, type RoutePlan } from "./routePlan";
import { alternativesTo } from "./sampleFlights";
import { formatFare, priceTrip } from "./sampleRouting";

const WINTER = "2027-02-12";
const HOUR = 60;

const PLACES = {
  LGW: { name: "London Gatwick", city: "London", country: "United Kingdom", lat: 51.1, lng: -0.2, timezone: "Europe/London" },
  LHR: { name: "London Heathrow", city: "London", country: "United Kingdom", lat: 51.5, lng: -0.5, timezone: "Europe/London" },
  EWR: { name: "Newark Liberty", city: "Newark", country: "United States", lat: 40.7, lng: -74.2, timezone: "America/New_York" },
  FCO: { name: "Rome Fiumicino", city: "Rome", country: "Italy", lat: 41.8, lng: 12.2, timezone: "Europe/Rome" },
  JFK: { name: "New York JFK", city: "New York", country: "United States", lat: 40.6, lng: -73.8, timezone: "America/New_York" },
  BHX: { name: "Birmingham", city: "Birmingham", country: "United Kingdom", lat: 52.5, lng: -1.7, timezone: "Europe/London" },
  BHM: { name: "Birmingham Shuttlesworth", city: "Birmingham", country: "United States", lat: 33.6, lng: -86.8, timezone: "America/Chicago" },
  DEL: { name: "Delhi Indira Gandhi", city: "Delhi", country: "India", lat: 28.6, lng: 77.1, timezone: null },
};
type Code = keyof typeof PLACES;
type Row = [from: Code, to: Code, departs: number, minutes: number, price: number];

function createNetwork(rows: Row[]) {
  const codes = Object.keys(PLACES) as Code[];
  const data: FlightNetworkData = {
    airports: codes.map((code) => ({ code, ...PLACES[code], utcOffset: code === "DEL" ? 5.5 : 0 })),
    airlines: ["easyJet", "Delta"],
    flights: rows.map(([from, to, departs, minutes, price], i) => [
      codes.indexOf(from), codes.indexOf(to), i % 2, `U2${100 + i}`, departs, minutes, price,
    ]),
  };
  return createFlightNetwork(data);
}

const RETURN_TO_ROME: Row[] = [
  ["LGW", "FCO", 6 * HOUR, 150, 80],
  ["LGW", "FCO", 18 * HOUR, 150, 40],
  ["FCO", "LGW", 9 * HOUR, 150, 60],
];
const VIA_ROME: Row[] = [
  ...RETURN_TO_ROME,
  ["FCO", "JFK", 12 * HOUR, 540, 200],
  ["JFK", "FCO", 20 * HOUR, 480, 210],
];

beforeEach(() => vi.stubGlobal("localStorage", { getItem: () => null }));
afterEach(() => {
  setFlightSource(null);
  vi.unstubAllGlobals();
});

describe("direct flights", () => {
  it("should list the cheapest first", () => {
    expect(createNetwork(RETURN_TO_ROME).flightsBetween("LGW", "FCO", WINTER).map((f) => f.price)).toEqual([40, 80]);
  });

  it("should land in the destination's local time", () => {
    expect(createNetwork(RETURN_TO_ROME).flightsBetween("LGW", "FCO", WINTER)[0].arriveTime).toBe("21:30");
  });

  it("should allow for summer time starting on different days", () => {
    const network = createNetwork([["LGW", "JFK", 12 * HOUR, 480, 300], ["JFK", "LGW", 12 * HOUR, 420, 300]]);
    // The United States has changed its clocks by 20 March, and the United Kingdom hasn't
    const arrivals = [WINTER, "2027-03-20"].map((date) => network.flightsBetween("LGW", "JFK", date)[0].arriveTime);
    expect(arrivals).toEqual(["15:00", "16:00"]);
  });

  it("should land the next day after a flight past midnight", () => {
    const network = createNetwork([["LGW", "FCO", 23 * HOUR, 150, 40], ["FCO", "LGW", 9 * HOUR, 150, 60]]);
    expect(network.flightsBetween("LGW", "FCO", WINTER)[0]).toMatchObject({ dayShift: 1, arrivalDate: "2027-02-13" });
  });

  it("should use the fixed offset where the time zone is missing", () => {
    const network = createNetwork([["LGW", "DEL", 9 * HOUR, 510, 400], ["DEL", "LGW", 9 * HOUR, 560, 400]]);
    expect(network.flightsBetween("LGW", "DEL", WINTER)[0].arriveTime).toBe("23:00");
  });
});

describe("flight numbers", () => {
  it("should set the airline code apart", () => {
    expect(createNetwork(RETURN_TO_ROME).flightsBetween("FCO", "LGW", WINTER)[0].flightNumber).toBe("U2 102");
  });
});

describe("connections", () => {
  it("should change planes where nobody flies direct", () => {
    expect(createNetwork(VIA_ROME).flightsBetween("LGW", "JFK", WINTER)[0].via).toEqual(["FCO"]);
  });

  it("should add up both fares", () => {
    // The cheaper evening flight to Rome would mean waiting there overnight
    expect(createNetwork(VIA_ROME).flightsBetween("LGW", "JFK", WINTER)[0].price).toBe(80 + 200);
  });

  it("should count the wait between planes", () => {
    // Lands in Rome at 09:30 for the 12:00
    const network = createNetwork(VIA_ROME);
    expect(network.flightsBetween("LGW", "JFK", WINTER)[0].minutes).toBe(150 + 2.5 * HOUR + 540);
  });

  it("should wait for the next day when a connection is too tight", () => {
    // Lands in Rome at 09:30 for the 11:00
    const network = createNetwork([
      ["LGW", "FCO", 6 * HOUR, 150, 80], ["FCO", "LGW", 9 * HOUR, 150, 60],
      ["FCO", "JFK", 11 * HOUR, 540, 200], ["JFK", "FCO", 20 * HOUR, 480, 210],
    ]);
    expect(network.flightsBetween("LGW", "JFK", WINTER)[0].minutes).toBe(150 + 25.5 * HOUR + 540);
  });

  it("should name both airlines", () => {
    const [flight] = createNetwork(VIA_ROME).flightsBetween("LGW", "JFK", WINTER);
    expect(flight.airline).toBe("easyJet and Delta");
  });

  it("should make more than one stop when there is no other way", () => {
    const network = createNetwork([
      ...VIA_ROME, ["JFK", "BHM", 9 * HOUR, 150, 90], ["BHM", "JFK", 9 * HOUR, 150, 90],
    ]);
    expect(network.flightsBetween("LGW", "BHM", WINTER)[0].via).toEqual(["FCO", "JFK"]);
  });
});

describe("airports", () => {
  it("should leave out an airport nobody can fly out of", () => {
    const network = createNetwork([...RETURN_TO_ROME, ["LGW", "JFK", 9 * HOUR, 480, 300]]);
    expect(network.airports.map((a) => a.code).sort()).toEqual(["FCO", "LGW"]);
  });

  it("should add the country to the less busy of two cities with one name", () => {
    const network = createNetwork([
      ...VIA_ROME,
      ["LGW", "BHX", 540, 60, 30], ["BHX", "LGW", 540, 60, 30], ["BHX", "FCO", 540, 170, 50], ["FCO", "BHX", 540, 170, 50],
      ["JFK", "BHM", 540, 150, 90], ["BHM", "JFK", 540, 150, 90],
    ]);
    const cities = ["BHX", "BHM"].map((code) => network.airportByCode.get(code)?.city);
    expect(cities).toEqual(["Birmingham", "Birmingham, United States"]);
  });
});

describe("cities with several airports", () => {
  const TWO_LONDONS: Row[] = [
    ["LGW", "FCO", 6 * HOUR, 150, 80], ["FCO", "LGW", 9 * HOUR, 150, 60],
    ["LHR", "FCO", 8 * HOUR, 150, 50], ["FCO", "LHR", 9 * HOUR, 150, 90],
  ];
  const network = createNetwork(TWO_LONDONS);

  it("should offer the city as one home, ahead of its airports", () => {
    expect(network.homes.filter((h) => h.city === "London").map((h) => h.name)).toEqual(["London", "London Gatwick", "London Heathrow"]);
  });

  it("should not offer a city with one airport twice", () => {
    expect(network.homes.filter((h) => h.city === "Rome")).toHaveLength(1);
  });

  it("should compare flights from every airport, cheapest first", () => {
    expect(network.flightsBetween("London*", "FCO", WINTER).map((f) => [f.from, f.price])).toEqual([["LHR", 50], ["LGW", 80]]);
  });

  it("should number the flights in the order they are listed", () => {
    expect(network.flightsBetween("London*", "FCO", WINTER).map((f) => f.variant)).toEqual([0, 1]);
  });

  it("should fly home to whichever airport is cheapest", () => {
    expect(network.flightsBetween("FCO", "London*", WINTER)[0].to).toBe("LGW");
  });

  it("should leave out connections when another airport flies direct", () => {
    const flights = createNetwork([
      ...VIA_ROME, ["LHR", "JFK", 9 * HOUR, 480, 900], ["JFK", "LHR", 9 * HOUR, 420, 900],
      ["LHR", "FCO", 8 * HOUR, 150, 50], ["FCO", "LHR", 9 * HOUR, 150, 90],
    ]).flightsBetween("London*", "JFK", WINTER);
    expect(flights.map((f) => f.from)).toEqual(["LHR"]);
  });

  it("should find the other flights on the whole city's route", () => {
    setFlightSource(network);
    const [cheapest] = network.flightsBetween("London*", "FCO", WINTER);
    expect(alternativesTo(cheapest).map((f) => f.from)).toEqual(["LHR", "LGW"]);
  });

  it("should count an airport filed under a nearby town as the city it serves", () => {
    const withNewark = createNetwork([
      ...VIA_ROME, ["LGW", "EWR", 9 * HOUR, 480, 300], ["EWR", "LGW", 9 * HOUR, 420, 300],
    ]);
    expect(withNewark.airportByCode.get("EWR")?.city).toBe("New York");
  });
});

describe("the designs on database flights", () => {
  const plan: RoutePlan = { home: "LGW", date: WINTER, stops: [], ending: { kind: "open" } };

  it("should offer the cheapest flight to each city", () => {
    setFlightSource(createNetwork(VIA_ROME));
    expect(onwardOptions(plan, "any", "price").map((f) => [f.to, f.price])).toEqual([["FCO", 40], ["JFK", 280]]);
  });

  it("should not suggest a connection that takes most of a day", () => {
    setFlightSource(createNetwork([
      ["LGW", "FCO", 6 * HOUR, 150, 40], ["FCO", "LGW", 9 * HOUR, 150, 60],
      ["FCO", "BHX", 20 * HOUR, 170, 20], ["BHX", "FCO", 9 * HOUR, 170, 20],
    ]));
    expect(onwardOptions(plan, "any", "price").map((f) => f.to)).toEqual(["FCO"]);
  });

  it("should fall back to the cheapest flight when a chosen one isn't on the route", () => {
    setFlightSource(createNetwork(RETURN_TO_ROME));
    const route = buildRoute({ ...plan, stops: [{ code: "FCO", nights: 2, arriveBy: "flight", variant: 9 }] });
    expect(route.price).toBe(40);
  });

  it("should price a multi-city trip", () => {
    setFlightSource(createNetwork(RETURN_TO_ROME));
    expect(priceTrip("LGW", [{ code: "FCO", nights: 2 }], WINTER).price).toBe(40 + 60);
  });

  it("should cost nothing to go nowhere", () => {
    setFlightSource(createNetwork(VIA_ROME));
    expect(priceTrip("JFK", [], WINTER)).toMatchObject({ legs: [], price: 0 });
  });

  it("should show the database's currency", () => {
    setFlightSource(createNetwork(RETURN_TO_ROME));
    expect(formatFare(40)).toBe("$40");
  });
});
