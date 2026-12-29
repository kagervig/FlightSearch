/** Tests for laying out a month and moving around it with the keyboard. */

import { describe, expect, it } from "vitest";
import { bookableMonths, clampDate, latestDeparture, moveByKey, shiftMonth, weeksOf } from "./calendar";

const TODAY = "2027-02-04";
const LATEST = "2028-01-04";

describe("weeksOf", () => {
  it("should start weeks on Monday and leave other months' days empty", () => {
    expect(weeksOf("2027-05-20")[0]).toEqual([null, null, null, null, null, "2027-05-01", "2027-05-02"]);
  });

  it("should fill the last week with empty days", () => {
    expect(weeksOf("2027-05-20").at(-1)).toEqual(["2027-05-31", null, null, null, null, null, null]);
  });

  it("should fit a 28-day month that starts on a Monday into four weeks", () => {
    expect(weeksOf("2027-02-01")).toHaveLength(4);
  });

  it("should include a leap day", () => {
    expect(weeksOf("2028-02-01").flat()).toContain("2028-02-29");
  });
});

describe("shiftMonth", () => {
  it("should keep the day of the month", () => {
    expect(shiftMonth("2027-12-15", 1)).toBe("2028-01-15");
  });

  it("should stop at the end of a shorter month", () => {
    expect(shiftMonth("2027-01-31", 1)).toBe("2027-02-28");
  });
});

describe("moveByKey", () => {
  it.each([
    ["ArrowLeft", "2027-03-09"],
    ["ArrowRight", "2027-03-11"],
    ["ArrowUp", "2027-03-03"],
    ["ArrowDown", "2027-03-17"],
    ["Home", "2027-03-08"],
    ["End", "2027-03-14"],
    ["PageUp", "2027-02-10"],
    ["PageDown", "2027-04-10"],
  ])("should move with %s", (key, expected) => {
    expect(moveByKey("2027-03-10", key, TODAY, LATEST)).toBe(expected);
  });

  it("should not go before today", () => {
    expect(moveByKey("2027-02-05", "ArrowUp", TODAY, LATEST)).toBe(TODAY);
  });

  it("should not go past the last day on sale", () => {
    expect(moveByKey("2028-01-03", "PageDown", TODAY, LATEST)).toBe(LATEST);
  });

  it("should leave other keys alone", () => {
    expect(moveByKey("2027-03-10", "a", TODAY, LATEST)).toBeNull();
  });
});

describe("the search window", () => {
  it("should end 11 months from today", () => {
    expect(latestDeparture(TODAY)).toBe(LATEST);
  });

  it("should end on a real day when the last month is shorter", () => {
    expect(latestDeparture("2027-03-31")).toBe("2028-02-29");
  });

  it("should list each month once, even from the 31st", () => {
    expect(bookableMonths("2027-03-31")).toEqual([
      "2027-03", "2027-04", "2027-05", "2027-06", "2027-07", "2027-08",
      "2027-09", "2027-10", "2027-11", "2027-12", "2028-01", "2028-02",
    ]);
  });

  it.each([
    ["2027-01-01", TODAY],
    ["2027-06-01", "2027-06-01"],
    ["2028-06-01", LATEST],
  ])("should bring %s inside the window", (date, expected) => {
    expect(clampDate(date, TODAY, LATEST)).toBe(expected);
  });
});
