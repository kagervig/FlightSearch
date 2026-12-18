import { describe, it, expect, beforeEach } from "vitest";
import { buildMultiCityKey, buildRouteCacheKey } from "./useSearchCache";

// ── buildMultiCityKey ─────────────────────────────────────────────────────────

describe("buildMultiCityKey", () => {
  it("produces the same key regardless of destination entry order", () => {
    const base = {
      from: "LHR",
      departureDate: "2027-06-01",
      optimizeBy: "price",
    };
    const a = buildMultiCityKey({ ...base, destinations: ["JFK", "CDG"], daysAtEachDestination: [3, 5] });
    const b = buildMultiCityKey({ ...base, destinations: ["CDG", "JFK"], daysAtEachDestination: [5, 3] });
    expect(a).toBe(b);
  });

  it("produces different keys when days differ for the same airports", () => {
    const base = { from: "LHR", destinations: ["JFK"], departureDate: "2027-06-01", optimizeBy: "price" };
    const a = buildMultiCityKey({ ...base, daysAtEachDestination: [3] });
    const b = buildMultiCityKey({ ...base, daysAtEachDestination: [5] });
    expect(a).not.toBe(b);
  });

  it("produces different keys when optimizeBy differs", () => {
    const base = { from: "LHR", destinations: ["JFK"], daysAtEachDestination: [3], departureDate: "2027-06-01" };
    const a = buildMultiCityKey({ ...base, optimizeBy: "price" });
    const b = buildMultiCityKey({ ...base, optimizeBy: "duration" });
    expect(a).not.toBe(b);
  });

  it("preserves destination-day pairing when sorting", () => {
    // CDG:7, JFK:2 must stay paired after sort (not CDG:2, JFK:7)
    const key = buildMultiCityKey({
      from: "LHR",
      destinations: ["JFK", "CDG"],
      daysAtEachDestination: [2, 7],
      departureDate: "2027-06-01",
      optimizeBy: "price",
    });
    expect(key).toContain("CDG,JFK");
    expect(key).toContain("7,2"); // CDG sorted first, so its days (7) come first
  });
});

// ── buildRouteCacheKey ────────────────────────────────────────────────────────

describe("buildRouteCacheKey", () => {
  it("produces the same key regardless of excluded airports order", () => {
    const a = buildRouteCacheKey("AMS", "2027-06-01", ["LHR", "CDG"]);
    const b = buildRouteCacheKey("AMS", "2027-06-01", ["CDG", "LHR"]);
    expect(a).toBe(b);
  });

  it("produces different keys for different origins", () => {
    const a = buildRouteCacheKey("AMS", "2027-06-01", ["LHR"]);
    const b = buildRouteCacheKey("LHR", "2027-06-01", ["AMS"]);
    expect(a).not.toBe(b);
  });

  it("produces different keys for different dates", () => {
    const a = buildRouteCacheKey("AMS", "2027-06-01", []);
    const b = buildRouteCacheKey("AMS", "2027-06-15", []);
    expect(a).not.toBe(b);
  });
});
