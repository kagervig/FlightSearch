/** Tests for ISO days and clock times. */

import { describe, expect, it } from "vitest";
import { formatClock, formatDay, nextFriday, shiftIsoDate } from "./dates";

describe("shiftIsoDate", () => {
  it("should cross month boundaries", () => {
    expect(shiftIsoDate("2027-02-27", 3)).toBe("2027-03-02");
  });

  it("should go back across a year", () => {
    expect(shiftIsoDate("2027-01-01", -1)).toBe("2026-12-31");
  });
});

describe("nextFriday", () => {
  it("should find the Friday of this week", () => {
    expect(nextFriday("2026-12-29")).toBe("2027-01-01");
  });

  it("should move on to next week from Friday itself, because the day's flights may have left", () => {
    expect(nextFriday("2027-01-01")).toBe("2027-01-08");
    expect(nextFriday("2027-01-02")).toBe("2027-01-08");
  });
});

describe("formatDay", () => {
  it("should show the day it was given in any time zone", () => {
    expect(formatDay("2027-02-12")).toBe("12 Feb");
  });
});

describe("formatClock", () => {
  it("should pad hours and minutes", () => {
    expect(formatClock(65)).toBe("01:05");
  });
});
