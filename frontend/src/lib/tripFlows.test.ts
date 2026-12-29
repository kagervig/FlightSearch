/** Tests for keeping a separate trip for each kind of trip the route builder plans. */

import { beforeEach, describe, expect, it } from "vitest";
import { setFlightSource } from "./flightSource";
import type { RoutePlan } from "./routePlan";
import { SAMPLE_FLIGHTS } from "./testing/sampleFlights";
import { hasStarted, keepKnownPlaces, switchFlow, usesKnownPlaces, type FlowTrip } from "./tripFlows";

const EMPTY: RoutePlan = { home: "LGW", date: "2027-02-12", stops: [], ending: { kind: "open" } };
const tripTo = (code: string): FlowTrip => ({
  plans: [EMPTY, { ...EMPTY, stops: [{ code, nights: 2, arriveBy: "flight", variant: 0 }] }],
  pending: null,
});
const FRESH: FlowTrip = { plans: [EMPTY], pending: null };
const CLOSED = "ZZZ";

beforeEach(() => setFlightSource(SAMPLE_FLIGHTS));

describe("switchFlow", () => {
  it("should open a fresh trip in a flow that hasn't been used", () => {
    expect(switchFlow("budget", tripTo("FCO"), {}, "weekend", FRESH).current).toEqual(FRESH);
  });

  it("should save the trip being left", () => {
    expect(switchFlow("budget", tripTo("FCO"), {}, "weekend", FRESH).saved).toEqual({ budget: tripTo("FCO") });
  });

  it("should bring back the saved trip on returning to its flow", () => {
    const away = switchFlow("budget", tripTo("FCO"), {}, "weekend", FRESH);
    expect(switchFlow("weekend", tripTo("LIS"), away.saved, "budget", FRESH).current).toEqual(tripTo("FCO"));
  });

  it("should not save a flow with nothing chosen", () => {
    expect(switchFlow("budget", FRESH, {}, "weekend", FRESH).saved).toEqual({});
  });

  it("should leave the trip alone when the flow stays the same", () => {
    expect(switchFlow("budget", tripTo("FCO"), {}, "budget", FRESH).current).toEqual(tripTo("FCO"));
  });
});

describe("hasStarted", () => {
  it("should count a city still waiting for its nights", () => {
    expect(hasStarted({ ...FRESH, pending: { code: "FCO", nights: 3, arriveBy: "flight", variant: 0 } })).toBe(true);
  });
});

describe("keepKnownPlaces", () => {
  it("should leave a trip alone when all its places can be searched", () => {
    expect(keepKnownPlaces(tripTo("FCO"))).toEqual(tripTo("FCO"));
  });

  it("should go back to before an airport that is no longer in the flights", () => {
    expect(keepKnownPlaces(tripTo(CLOSED))).toEqual(FRESH);
  });

  it("should drop a city waiting for its nights when it is no longer in the flights", () => {
    const pending = { code: CLOSED, nights: 3, arriveBy: "flight", variant: 0 } as const;
    expect(keepKnownPlaces({ ...FRESH, pending })).toEqual(FRESH);
  });

  it("should return nothing when the trip starts from an airport that is gone", () => {
    expect(keepKnownPlaces({ plans: [{ ...EMPTY, home: CLOSED }], pending: null })).toBeNull();
  });
});

describe("usesKnownPlaces", () => {
  it("should notice a last flight to an airport that is gone", () => {
    const [, plan] = tripTo("FCO").plans;
    const plans: RoutePlan[] = [{ ...plan, ending: { kind: "flight", to: CLOSED, variant: 0 } }];
    expect(usesKnownPlaces({ plans, pending: null })).toBe(false);
  });
});
