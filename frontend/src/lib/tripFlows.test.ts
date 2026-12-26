/** Tests for keeping a separate trip for each kind of trip the route builder plans. */

import { describe, expect, it } from "vitest";
import type { RoutePlan } from "./routePlan";
import { hasStarted, switchFlow, type FlowTrip } from "./tripFlows";

const EMPTY: RoutePlan = { home: "LGW", date: "2027-02-12", stops: [], ending: { kind: "open" } };
const tripTo = (code: string): FlowTrip => ({
  plans: [EMPTY, { ...EMPTY, stops: [{ code, nights: 2, arriveBy: "flight", variant: 0 }] }],
  pending: null,
});
const FRESH: FlowTrip = { plans: [EMPTY], pending: null };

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
