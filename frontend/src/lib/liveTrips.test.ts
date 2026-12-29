/** Tests for searching live prices: which searches are made, and what the rest of the app then sees. */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { shiftIsoDate } from "./dates";
import { getFlightSource, setFlightSource } from "./flightSource";
import { flightsBetween } from "./flights";
import type { Leg, LiveOffer } from "./liveFares";
import type { ExploreFare } from "./explore";
import type { RoutePlan } from "./routePlan";
import { SAMPLE_FLIGHTS } from "./testing/sampleFlights";

const DATE = "2027-02-12";
const HOME = "LGW";
const ROME = { code: "FCO", nights: 3 };
const PARIS = { code: "CDG", nights: 2 };
const BANGKOK = { code: "BKK", nights: 4 };

const offer = (date: string, price: number, lands = date): LiveOffer => ({
  airline: "Test Air", flightNumber: "TA 1", departs: `${date}T09:00`, arrives: `${lands}T11:30`, via: [], minutes: 150, price,
});

/** Every search is answered with one flight, unless the test says otherwise. */
let answer: (leg: Leg) => LiveOffer[] | null;
let explored: ExploreFare[];
let searches: Leg[];
let saved: Map<string, string>;

function stubServer() {
  searches = [];
  explored = [];
  answer = ({ date }) => [offer(date, 50)];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url.startsWith("/api/live/explore")) return Response.json(explored);
    const legs: Leg[] = JSON.parse(String(init.body));
    searches.push(...legs);
    return Response.json(legs.map((leg) => ({ ...leg, flights: answer(leg) })));
  });
}

// Loaded afresh each time, because prices found are kept for as long as the page is open
async function openApp() {
  vi.resetModules();
  const [source, live, trips, fares, data] = await Promise.all([
    import("./flightSource"), import("./liveSource"), import("./liveTrips"), import("./liveFares"), import("./trips"),
  ]);
  source.setFlightSource(live.createLiveSource(SAMPLE_FLIGHTS));
  return { ...trips, ...fares, ...data, ...(await import("./routePlan")), ...(await import("./flights")), ...source };
}

beforeEach(() => {
  saved = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  });
  vi.stubGlobal("sessionStorage", { getItem: () => "password" });
  stubServer();
});

describe("loadTrip", () => {
  it("should search each route and date once however many orders use it", async () => {
    const app = await openApp();
    await app.loadTrip(HOME, [ROME, PARIS], DATE, () => {});
    const keys = searches.map((leg) => Object.values(leg).join());
    expect(new Set(keys).size).toBe(keys.length);
    // Two ways out, one leg between the cities each way, two ways home
    expect(keys).toHaveLength(6);
  });

  it("should use the number of searches it estimated when nothing lands the next day", async () => {
    const app = await openApp();
    const stops = [ROME, PARIS, BANGKOK];
    const estimate = app.estimateSearches(HOME, stops, DATE);
    await app.loadTrip(HOME, stops, DATE, () => {});
    expect(searches).toHaveLength(estimate);
  });

  it("should need no searches the second time, even after the page is opened again", async () => {
    await (await openApp()).loadTrip(HOME, [ROME, PARIS], DATE, () => {});
    expect((await openApp()).estimateSearches(HOME, [ROME, PARIS], DATE)).toBe(0);
  });

  it("should count nights from the day a flight lands", async () => {
    const nextDay = shiftIsoDate(DATE, 1);
    answer = ({ to, date }) => [offer(date, 50, to === "BKK" ? nextDay : date)];
    const app = await openApp();
    await app.loadTrip(HOME, [BANGKOK], DATE, () => {});
    expect(searches.at(-1)).toEqual({ from: "BKK", to: HOME, date: shiftIsoDate(nextDay, BANGKOK.nights) });
  });

  it("should stop with an error when a search fails, and only search for the rest next time", async () => {
    answer = ({ to, date }) => (to === "CDG" ? null : [offer(date, 50)]);
    const app = await openApp();
    await expect(app.loadTrip(HOME, [ROME, PARIS], DATE, () => {})).rejects.toThrow("Try again");
    searches = [];
    answer = ({ date }) => [offer(date, 50)];
    await app.loadTrip(HOME, [ROME, PARIS], DATE, () => {});
    expect(searches).not.toContainEqual({ from: HOME, to: "FCO", date: DATE });
  });
});

describe("loadTrip once it is no longer wanted", () => {
  it("should make no more searches after the stage underway", async () => {
    const app = await openApp();
    let isWanted = true;
    await app.loadTrip(HOME, [ROME, PARIS], DATE, () => { isWanted = false; }, () => isWanted);
    // Only the two ways out, not the legs that depend on when they land
    expect(searches.map((leg) => leg.from)).toEqual([HOME, HOME]);
  });
});

describe("searchTrips with live prices", () => {
  it("should leave out an order with a leg nobody flies", async () => {
    answer = ({ from, to, date }) => (from === "FCO" && to === "CDG" ? [] : [offer(date, 50)]);
    const app = await openApp();
    await app.loadTrip(HOME, [ROME, PARIS], DATE, () => {});
    expect(app.searchTrips(HOME, [ROME, PARIS], DATE).map((t) => t.id)).toEqual(["CDG-FCO"]);
  });

  it("should total the live prices", async () => {
    const app = await openApp();
    await app.loadTrip(HOME, [ROME, PARIS], DATE, () => {});
    expect(app.rankTrips(HOME, [ROME, PARIS], DATE, "price")[0].price).toBe(150);
  });
});

describe("live flights", () => {
  it("should mark a stored flight shown in place of a live one", async () => {
    const app = await openApp();
    expect(app.flightsBetween(HOME, "FCO", DATE).every((f) => f.isStored)).toBe(true);
  });

  it("should not mark stored flights while live prices are off", () => {
    setFlightSource(SAMPLE_FLIGHTS);
    expect(getFlightSource().live).toBeUndefined();
    expect(flightsBetween(HOME, "FCO", DATE).some((f) => f.isStored)).toBe(false);
  });

  it("should describe a change of planes at an airport the app doesn't have", async () => {
    answer = ({ date }) => [{ ...offer(date, 50), via: ["XQZ"] }];
    const app = await openApp();
    await app.loadLegs([{ from: HOME, to: "FCO", date: DATE }]);
    expect(app.describeStops(app.flightsBetween(HOME, "FCO", DATE)[0])).toBe("1 stop in XQZ");
  });
});

describe("route builder with live prices", () => {
  const plan: RoutePlan = { home: HOME, date: DATE, stops: [], ending: { kind: "open" } };
  const inParis = { ...plan, stops: [{ ...PARIS, arriveBy: "flight" as const, variant: 0 }] };

  it("should list the places one search found, leaving out airports the app doesn't have", async () => {
    explored = [
      { to: "FCO", airline: "Test Air", minutes: 150, stops: 0, price: 40 },
      { to: "XQZ", airline: "Test Air", minutes: 150, stops: 0, price: 30 },
    ];
    const app = await openApp();
    await app.loadExplore(HOME, DATE);
    expect(app.onwardOptions(plan, "any", "price").map((f) => [f.to, f.price])).toEqual([["FCO", 40]]);
  });

  it("should price a return trip as one fare", async () => {
    explored = [{ to: "FCO", airline: "Test Air", minutes: 150, stops: 0, price: 90 }];
    const app = await openApp();
    await app.loadExplore(HOME, DATE, shiftIsoDate(DATE, 2));
    expect(app.weekendOptions(HOME, DATE, 2, "short", "price").map((o) => o.price)).toEqual([90]);
  });

  it("should wait for a flight's landing day before searching for the one after it", async () => {
    const app = await openApp();
    expect(app.legsToPrice(inParis, null)).toEqual([{ from: HOME, to: "CDG", date: DATE }]);
    await app.loadLegs(app.legsToPrice(inParis, null));
    expect(app.legsToPrice(inParis, null)).toEqual([{ from: "CDG", to: HOME, date: shiftIsoDate(DATE, PARIS.nights) }]);
  });
});
