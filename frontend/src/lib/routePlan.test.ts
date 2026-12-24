/** Tests for the flights and trip rules behind the route builder prototype. */

import { describe, expect, it } from "vitest";
import { flightsBetween, SHORT_HAUL_MINUTES } from "./sampleFlights";
import {
  LIST_SIZE,
  addStop,
  buildRoute,
  groupByRegion,
  onwardOptions,
  removeStop,
  toRouteText,
  weekendOptions,
  type RoutePlan,
} from "./routePlan";
import { SAMPLE_AIRPORTS, shiftIsoDate } from "./sampleRouting";
import { EXTRA_AIRPORTS } from "./sampleHopAirports";

const DATE = "2027-02-12";
const EMPTY: RoutePlan = { home: "LGW", date: DATE, stops: [], ending: { kind: "open" } };
const ROME = { code: "FCO", nights: 3, arriveBy: "flight", variant: 0 } as const;
const BANGKOK = { code: "BKK", nights: 5, arriveBy: "flight", variant: 0 } as const;
const HANOI = { code: "HAN", nights: 4, arriveBy: "overland", variant: 0 } as const;

describe("flightsBetween", () => {
  const flights = flightsBetween("LGW", "FCO", DATE);

  it("should list the cheapest flight first", () => {
    const prices = flights.map((f) => f.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it("should give every flight an airline, a number and both airport names", () => {
    expect(flights.every((f) => f.airline && /^[A-Z0-9]{2} \d+$/.test(f.flightNumber) && f.fromName && f.toName)).toBe(true);
  });

  it("should know every airport", () => {
    const codes = [...SAMPLE_AIRPORTS, ...EXTRA_AIRPORTS].map((a) => a.code);
    const cheapest = codes.filter((c) => c !== "LGW").map((c) => flightsBetween("LGW", c, DATE)[0]);
    expect(cheapest.every((f) => f.price > 0 && f.airline)).toBe(true);
  });

  it("should give arrival in local time", () => {
    const [flight] = flightsBetween("LGW", "FCO", DATE);
    const [dh, dm] = flight.departureTime.split(":").map(Number);
    const [ah, am] = flight.arriveTime.split(":").map(Number);
    const elapsed = (ah * 60 + am - dh * 60 - dm + 1440 * (1 + flight.dayShift)) % 1440;
    expect(elapsed).toBe((flight.minutes + 60) % 1440);
  });
});

describe("onwardOptions", () => {
  it("should list at most twenty flights", () => {
    expect(onwardOptions(EMPTY, "any", "price")).toHaveLength(LIST_SIZE);
  });

  it("should keep short haul under four hours", () => {
    const longest = Math.max(...onwardOptions(EMPTY, "short", "price").map((f) => f.minutes));
    expect(longest).toBeLessThan(SHORT_HAUL_MINUTES);
  });

  it("should keep nearby cities out of long haul, even when a stop makes the flight slow", () => {
    const codes = onwardOptions(EMPTY, "long", "price").map((f) => f.to);
    expect(codes).not.toContain("MAD");
  });

  it("should keep long haul to places at least four hours away direct", () => {
    const nearest = Math.min(...onwardOptions(EMPTY, "long", "price").map((f) => f.directMinutes));
    expect(nearest).toBeGreaterThanOrEqual(SHORT_HAUL_MINUTES);
  });

  it("should leave after the nights spent in the last city, counted from landing", () => {
    const plan = { ...EMPTY, stops: [BANGKOK] };
    const [arrival] = flightsBetween("LGW", "BKK", DATE);
    expect(onwardOptions(plan, "any", "price")[0]).toMatchObject({
      from: "BKK",
      date: shiftIsoDate(DATE, arrival.dayShift + 5),
    });
  });

  it("should not offer a city already in the trip", () => {
    const codes = onwardOptions({ ...EMPTY, stops: [ROME] }, "any", "price").map((f) => f.to);
    expect(codes).not.toContain("FCO");
  });
});

describe("buildRoute", () => {
  it("should not price a flight home before one is chosen", () => {
    const [out] = flightsBetween("LGW", "FCO", DATE);
    expect(buildRoute({ ...EMPTY, stops: [ROME] }).price).toBe(out.price);
  });

  it("should add the chosen flight home", () => {
    const route = buildRoute({ ...EMPTY, stops: [ROME], ending: { kind: "flight", to: "LGW", variant: 1 } });
    expect(route.segments.at(-1)).toMatchObject({ kind: "flight", flight: { from: "FCO", to: "LGW", variant: 1 } });
  });

  it("should charge nothing for an overland gap", () => {
    const flown = buildRoute({ ...EMPTY, stops: [BANGKOK] }).price;
    expect(buildRoute({ ...EMPTY, stops: [BANGKOK, HANOI] }).price).toBe(flown);
  });

  it("should fly on from the city reached overland", () => {
    expect(buildRoute({ ...EMPTY, stops: [BANGKOK, HANOI] }).origin).toBe("HAN");
  });

  it("should let the trip finish at a different airport", () => {
    const route = buildRoute({ ...EMPTY, stops: [ROME], ending: { kind: "flight", to: "DUB", variant: 0 } });
    expect(route.segments.at(-1)).toMatchObject({ flight: { to: "DUB" } });
  });
});

describe("addStop", () => {
  it("should not visit a city twice", () => {
    const plan = { ...EMPTY, stops: [ROME] };
    expect(addStop(plan, ROME)).toBe(plan);
  });
});

describe("removeStop", () => {
  it("should turn an overland arrival into a flight when the city before it goes", () => {
    expect(removeStop({ ...EMPTY, stops: [BANGKOK, HANOI] }, 0).stops).toEqual([{ ...HANOI, arriveBy: "flight" }]);
  });

  it("should reopen the trip when no stops are left", () => {
    const plan: RoutePlan = { ...EMPTY, stops: [ROME], ending: { kind: "flight", to: "LGW", variant: 0 } };
    expect(removeStop(plan, 0).ending).toEqual({ kind: "open" });
  });
});

describe("weekendOptions", () => {
  const options = weekendOptions("LGW", DATE, 2, "short", "price");

  it("should price both flights together", () => {
    expect(options.every((o) => o.price === o.out.price + o.back.price)).toBe(true);
  });

  it("should fly back on the chosen day", () => {
    expect(new Set(options.map((o) => o.back.date))).toEqual(new Set([shiftIsoDate(DATE, 2)]));
  });
});

describe("groupByRegion", () => {
  const titlesFrom = (home: string) => groupByRegion({ ...EMPTY, home }, "any", "price").map((g) => g.title);

  it("should call flights from Europe to North America transatlantic", () => {
    expect(titlesFrom("LGW")).toContain("Transatlantic");
  });

  it("should call flights from North America to Europe transatlantic", () => {
    expect(titlesFrom("JFK")).toContain("Transatlantic");
  });

  it("should put the traveller's own region first", () => {
    expect(titlesFrom("LGW")[0]).toBe("Europe");
  });
});

describe("toRouteText", () => {
  it("should mark overland gaps as the traveller's to arrange", () => {
    expect(toRouteText({ ...EMPTY, stops: [BANGKOK, HANOI] })).toContain("Bangkok to Hanoi overland, not included");
  });
});
