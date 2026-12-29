/** Tests for the trip rules behind the route builder. */

import { beforeAll, describe, expect, it, vi } from "vitest";
import { cityOf } from "./airports";
import { formatMoney } from "./currency";
import { shiftIsoDate } from "./dates";
import { setFlightSource } from "./flightSource";
import { flightsBetween } from "./flights";
import {
  addStop,
  buildRoute,
  changeHome,
  describeChange,
  groupByRegion,
  LIST_SIZE,
  onwardOptions,
  removeStop,
  SHORT_HAUL_MINUTES,
  toRouteText,
  weekendOptions,
  type RoutePlan,
} from "./routePlan";
import { SAMPLE_FLIGHTS } from "./testing/sampleFlights";

setFlightSource(SAMPLE_FLIGHTS);
beforeAll(() => vi.stubGlobal("localStorage", { getItem: () => null }));

const DATE = "2027-02-12";
const EMPTY: RoutePlan = { home: "LGW", date: DATE, stops: [], ending: { kind: "open" } };
const ROME = { code: "FCO", nights: 3, arriveBy: "flight", variant: 0 } as const;
const BANGKOK = { code: "BKK", nights: 5, arriveBy: "flight", variant: 0 } as const;
const HANOI = { code: "HAN", nights: 4, arriveBy: "overland", variant: 0 } as const;

describe("onwardOptions", () => {
  it("should list at most twenty flights", () => {
    expect(onwardOptions(EMPTY, "any", "price")).toHaveLength(LIST_SIZE);
  });

  it("should keep short haul under four hours", () => {
    const longest = Math.max(...onwardOptions(EMPTY, "short", "price").map((f) => f.minutes));
    expect(longest).toBeLessThan(SHORT_HAUL_MINUTES);
  });

  it("should offer the direct flight when a city's cheapest one is slowed by a stop", () => {
    const madrid = onwardOptions(EMPTY, "short", "price").find((f) => f.to === "MAD");
    expect(madrid?.via).toBeUndefined();
  });

  it("should put every city in short or long haul", () => {
    const count = (haul: "any" | "short" | "long") =>
      groupByRegion(EMPTY, haul, "price").reduce((sum, g) => sum + g.flights.length, 0);
    expect(count("short") + count("long")).toBe(count("any"));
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

  it("should add the days an overland journey takes", () => {
    const { leaveDate } = buildRoute({ ...EMPTY, stops: [BANGKOK, HANOI] });
    const slower = buildRoute({ ...EMPTY, stops: [BANGKOK, { ...HANOI, travelDays: 2 }] });
    expect(slower.leaveDate).toBe(shiftIsoDate(leaveDate, 2));
  });

  it("should let the trip finish at a different airport", () => {
    const route = buildRoute({ ...EMPTY, stops: [ROME], ending: { kind: "flight", to: "DUB", variant: 0 } });
    expect(route.segments.at(-1)).toMatchObject({ flight: { to: "DUB" } });
  });
});

describe("buildRoute with a flight that isn't on the route", () => {
  it("should fall back to the cheapest", () => {
    const [cheapest] = flightsBetween("LGW", "FCO", DATE);
    expect(buildRoute({ ...EMPTY, stops: [{ ...ROME, code: "FCO", variant: 9 }] }).price).toBe(cheapest.price);
  });
});

describe("onwardOptions with a slow connection", () => {
  it("should not suggest one that takes most of a day", () => {
    const slowly = (from: string, to: string, date: string) =>
      SAMPLE_FLIGHTS.flightsBetween(from, to, date).map((f) => (to === "FCO" ? { ...f, via: ["AMS"], minutes: f.directMinutes + 600 } : f));
    setFlightSource({ ...SAMPLE_FLIGHTS, flightsBetween: slowly });
    const codes = groupByRegion(EMPTY, "any", "price").flatMap((g) => g.flights).map((f) => f.to);
    setFlightSource(SAMPLE_FLIGHTS);
    expect(codes).not.toContain("FCO");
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

  it("should take the cheapest flight to the next stop, which now leaves from another city", () => {
    const plan: RoutePlan = { ...EMPTY, stops: [ROME, { ...BANGKOK, variant: 3 }] };
    expect(removeStop(plan, 0).stops).toEqual([BANGKOK]);
  });

  it("should take the cheapest last flight when the city it left from goes", () => {
    const plan: RoutePlan = { ...EMPTY, stops: [ROME, BANGKOK], ending: { kind: "flight", to: "LGW", variant: 3 } };
    expect(removeStop(plan, 1).ending).toEqual({ kind: "flight", to: "LGW", variant: 0 });
  });

  it("should keep the last flight when the city it leaves from stays", () => {
    const plan: RoutePlan = { ...EMPTY, stops: [ROME, BANGKOK], ending: { kind: "flight", to: "LGW", variant: 3 } };
    expect(removeStop(plan, 0).ending).toEqual(plan.ending);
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

  it("should keep both flights within the length asked for", () => {
    const longest = Math.max(...options.flatMap((o) => [o.out.minutes, o.back.minutes]));
    expect(longest).toBeLessThan(SHORT_HAUL_MINUTES);
  });
});

describe("changeHome", () => {
  const roundTrip: RoutePlan = {
    ...EMPTY,
    stops: [{ ...ROME, variant: 2 }, BANGKOK],
    ending: { kind: "flight", to: "LGW", variant: 1 },
  };

  it("should keep the stops", () => {
    expect(changeHome(roundTrip, "DUB").stops.map((s) => s.code)).toEqual(["FCO", "BKK"]);
  });

  it("should start with the cheapest flight from the new home", () => {
    expect(changeHome(roundTrip, "DUB").stops[0].variant).toBe(0);
  });

  it("should fly back to the new home", () => {
    expect(changeHome(roundTrip, "DUB").ending).toEqual({ kind: "flight", to: "DUB", variant: 0 });
  });

  it("should leave an ending at another airport alone", () => {
    const openJaw: RoutePlan = { ...roundTrip, ending: { kind: "flight", to: "BCN", variant: 1 } };
    expect(changeHome(openJaw, "DUB").ending).toEqual(openJaw.ending);
  });

  it("should drop a stop in the new home city", () => {
    expect(changeHome(roundTrip, "CIA").stops.map((s) => s.code)).toEqual(["BKK"]);
  });
});

describe("cities with several airports", () => {
  const cityCount = (flights: { to: string }[]) => new Set(flights.map((f) => cityOf(f.to))).size;

  it("should list each city once", () => {
    const flights = groupByRegion(EMPTY, "any", "price").flatMap((g) => g.flights);
    expect(cityCount(flights)).toBe(flights.length);
  });

  it("should offer the cheapest airport in a city", () => {
    const listed = groupByRegion(EMPTY, "any", "price").flatMap((g) => g.flights).find((f) => cityOf(f.to) === "Milan")!;
    const fares = ["MXP", "LIN", "BGY"].map((code) => flightsBetween("LGW", code, DATE)[0].price);
    expect(listed.price).toBe(Math.min(...fares));
  });

  it("should not offer another airport in a city already visited", () => {
    const plan = addStop(EMPTY, ROME);
    expect(groupByRegion(plan, "any", "price").flatMap((g) => g.flights).map((f) => f.to)).not.toContain("CIA");
  });

  it("should not add a stop in the home city", () => {
    expect(addStop(EMPTY, { ...ROME, code: "LHR" }).stops).toEqual([]);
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

describe("describeChange", () => {
  const PARIS = { code: "CDG", nights: 2, arriveBy: "flight", variant: 0 } as const;
  const before: RoutePlan = { ...EMPTY, stops: [ROME, PARIS] };

  it("should say nothing when no later flight changes", () => {
    expect(describeChange(before, { ...before, stops: [ROME, { ...PARIS, nights: 5 }] })).toBeNull();
  });

  it("should say later flights moved, with the old and new totals", () => {
    const after = { ...before, stops: [{ ...ROME, nights: 6 }, PARIS] };
    expect(describeChange(before, after)).toBe(
      `Later flights moved to new dates. Total ${formatMoney(buildRoute(after).price)}, was ${formatMoney(buildRoute(before).price)}.`
    );
  });

  it("should name the next city when its flight leaves from somewhere else", () => {
    expect(describeChange(before, removeStop(before, 0))).toContain("Your flight to Paris now leaves from London.");
  });

  it("should name a city whose overland journey became a flight", () => {
    const overland = { ...EMPTY, stops: [BANGKOK, HANOI] };
    expect(describeChange(overland, removeStop(overland, 0))).toContain("You now fly to Hanoi from London.");
  });
});
