/** Tests for the flights and trip rules behind the route builder prototype. */

import { describe, expect, it } from "vitest";
import { flightsBetween, flightsOf, SHORT_HAUL_MINUTES } from "./sampleFlights";
import {
  LIST_SIZE,
  addStop,
  changeHome,
  buildRoute,
  describeChange,
  groupByRegion,
  onwardOptions,
  removeStop,
  toRouteText,
  toTripText,
  weekendOptions,
  type RoutePlan,
} from "./routePlan";
import { SAMPLE_AIRPORTS, cityOf, priceTrip, shiftIsoDate } from "./sampleRouting";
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
      `Later flights moved to new dates. Total £${buildRoute(after).price}, was £${buildRoute(before).price}.`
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

describe("flightsOf", () => {
  const trip = priceTrip("LGW", [{ code: "FCO", nights: 3 }, { code: "BUD", nights: 2 }], DATE);

  it("should cost the same as the trip", () => {
    expect(flightsOf(trip).reduce((sum, f) => sum + f.price, 0)).toBe(trip.price);
  });

  it("should take as long as the trip", () => {
    expect(flightsOf(trip).reduce((sum, f) => sum + f.minutes, 0)).toBe(trip.minutes);
  });

  it("should put each airline and airport in the copied text", () => {
    const [first] = flightsOf(trip);
    expect(toTripText(trip)).toContain(`${first.airline} ${first.flightNumber}`);
  });
});
