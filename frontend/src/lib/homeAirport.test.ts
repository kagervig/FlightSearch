/** Tests for the home airport every search starts from. */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setFlightSource } from "./flightSource";
import { SAMPLE_FLIGHTS } from "./testing/sampleFlights";
import { DEFAULT_HOME, getHomeAirport, setHomeAirport, subscribeToHome } from "./homeAirport";

function stubStorage(saved: Record<string, string> = {}) {
  const items = new Map(Object.entries(saved));
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  });
}

beforeEach(() => {
  setFlightSource(SAMPLE_FLIGHTS);
  stubStorage();
});
afterEach(() => vi.unstubAllGlobals());

describe("home airport", () => {
  it("should start as the default home", () => {
    expect(getHomeAirport()).toBe(DEFAULT_HOME);
  });

  it("should keep the airport that was set", () => {
    setHomeAirport("DUB");
    expect(getHomeAirport()).toBe("DUB");
  });

  it("should ignore a saved airport we don't have", () => {
    stubStorage({ cityhopper_home: "XXX" });
    expect(getHomeAirport()).toBe(DEFAULT_HOME);
  });

  it("should tell every search about a change", () => {
    const seen: string[] = [];
    const unsubscribe = subscribeToHome(() => seen.push(getHomeAirport()));
    setHomeAirport("DUB");
    unsubscribe();
    expect(seen).toEqual(["DUB"]);
  });
});
