/** Tests against a recorded search from Heathrow, cut down to nine of its 67 places. */

import { describe, expect, it } from "vitest";
import { toExploreFares } from "./explore";
import recorded from "./testing/recordedExplore.json";

describe("toExploreFares", () => {
  const fares = toExploreFares(recorded);

  it("should list the cheapest first", () => {
    expect(fares.map((f) => f.to)).toEqual(["AMS", "DUB", "CDG", "BCN", "FCO", "ATH", "LIS"].sort(byRecordedPrice));
  });

  it("should leave out ideas that have no fare", () => {
    expect(fares).toHaveLength(recorded.destinations.length - 2);
  });

  it("should keep the stops and flying time", () => {
    expect(fares.find((f) => f.to === "FCO")).toMatchObject({ minutes: 445, stops: 1 });
  });

  it("should return nothing when there are no results", () => {
    expect(toExploreFares({})).toEqual([]);
  });
});

function byRecordedPrice(a: string, b: string): number {
  const priceOf = (code: string) => recorded.destinations.find((d) => d.destination_airport?.code === code)!.flight_price!;
  return priceOf(a) - priceOf(b);
}
