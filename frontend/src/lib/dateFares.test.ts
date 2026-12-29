/** Tests for the surcharge a date adds to a quiet-day fare. */

import { describe, expect, it } from "vitest";
import { fareOn, type FarePlace } from "./dateFares";
import { shiftIsoDate } from "./dates";

const BASE_FARE = 1000;
const QUIET_TUESDAY = "2027-02-23";

const LONDON = { lat: 51.5, country: "United Kingdom" };
const ROME = { lat: 41.8, country: "Italy" };
const NEW_YORK = { lat: 40.6, country: "United States" };
const LOS_ANGELES = { lat: 33.9, country: "United States" };
const SYDNEY = { lat: -33.9, country: "Australia" };
const MELBOURNE = { lat: -37.7, country: "Australia" };
const HONG_KONG = { lat: 22.3, country: "Hong Kong" };
const BEIJING = { lat: 40.1, country: "China" };
const CANCUN = { lat: 21, country: "Mexico" };

const fare = (from: FarePlace, to: FarePlace, date: string) => fareOn(BASE_FARE, "BA 100", from, to, date);

function faresThroughTheYear(from: FarePlace, to: FarePlace): number[] {
  return Array.from({ length: 365 }, (_, i) => fare(from, to, shiftIsoDate("2027-01-01", i)));
}

describe("fareOn", () => {
  it("should give the same fare for the same flight and date", () => {
    expect(fare(LONDON, ROME, QUIET_TUESDAY)).toBe(fare(LONDON, ROME, QUIET_TUESDAY));
  });

  it("should stay between the quiet-day fare and 1.9 times it", () => {
    for (const [from, to] of [[LONDON, ROME], [NEW_YORK, LOS_ANGELES], [HONG_KONG, BEIJING], [SYDNEY, MELBOURNE]]) {
      const fares = faresThroughTheYear(from, to);
      expect(Math.min(...fares)).toBeGreaterThanOrEqual(BASE_FARE);
      expect(Math.max(...fares)).toBeLessThanOrEqual(BASE_FARE * 1.9);
    }
  });

  it("should cost more in August than February in the north", () => {
    expect(fare(LONDON, ROME, "2027-08-03")).toBeGreaterThan(1.2 * fare(LONDON, ROME, QUIET_TUESDAY));
  });

  it("should cost more in January than August in the south", () => {
    expect(fare(SYDNEY, MELBOURNE, "2027-01-12")).toBeGreaterThan(fare(SYDNEY, MELBOURNE, "2027-08-03"));
  });

  it("should cost more in the tropics in winter than in spring", () => {
    expect(fare(CANCUN, CANCUN, "2027-01-12")).toBeGreaterThan(fare(CANCUN, CANCUN, "2027-05-18"));
  });

  it("should change gradually from one month to the next", () => {
    // Four weeks of Tuesdays across the end of June, away from any holiday
    const fares = ["2027-06-22", "2027-06-29", "2027-07-06", "2027-07-13"].map((date) => fare(LONDON, ROME, date));
    fares.slice(1).forEach((f, i) => expect(Math.abs(f / fares[i] - 1)).toBeLessThan(0.1));
  });

  it("should cost more on Friday than Tuesday", () => {
    expect(fare(LONDON, ROME, "2027-02-26")).toBeGreaterThan(fare(LONDON, ROME, QUIET_TUESDAY));
  });

  it("should cost more just before Christmas, and into the new year", () => {
    const quiet = fare(LONDON, ROME, "2027-12-08");
    expect(fare(LONDON, ROME, "2027-12-22")).toBeGreaterThan(1.2 * quiet);
    expect(fare(LONDON, ROME, "2027-01-02")).toBeGreaterThan(1.2 * quiet);
  });

  it.each([["2027-03-26", "2027-03-12"], ["2028-04-14", "2028-04-28"]])("should cost more on Good Friday %s", (goodFriday, other) => {
    expect(fare(LONDON, ROME, goodFriday)).toBeGreaterThan(1.1 * fare(LONDON, ROME, other));
  });

  it("should cost more around Thanksgiving in the United States only", () => {
    const [before, quiet] = ["2027-11-24", "2027-11-10"];
    expect(fare(NEW_YORK, LOS_ANGELES, before)).toBeGreaterThan(1.2 * fare(NEW_YORK, LOS_ANGELES, quiet));
    expect(fare(LONDON, ROME, before)).toBeLessThan(1.1 * fare(LONDON, ROME, quiet));
  });

  it("should cost more in China at Lunar New Year", () => {
    expect(fare(HONG_KONG, BEIJING, "2027-02-03")).toBeGreaterThan(1.2 * fare(HONG_KONG, BEIJING, QUIET_TUESDAY));
  });
});
