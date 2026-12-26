/** Tests for choosing which poster an airport uses. */

import { describe, expect, it } from "vitest";
import { pickScene } from "./posterScenes";

const DRAWN_CITIES = new Set(["LGW", "PRG"]);

describe("pickScene", () => {
  it("should share one poster between a city's airports", () => {
    const stansted = { code: "STN", country: "United Kingdom", lat: 51.88, lng: 0.24 };
    expect(pickScene(stansted, DRAWN_CITIES)).toBe("LGW");
  });

  it("should use the city's own poster when it has one", () => {
    const prague = { code: "PRG", country: "Czechia", lat: 50.1, lng: 14.26 };
    expect(pickScene(prague, DRAWN_CITIES)).toBe("PRG");
  });

  it("should use the country's nearest scene when the city has no poster", () => {
    const sanya = { code: "SYX", country: "China", lat: 18.3, lng: 109.41 };
    expect(pickScene(sanya, DRAWN_CITIES)).toBe("china-beach");
  });

  it("should give another part of the same country a different scene", () => {
    const hohhot = { code: "HET", country: "China", lat: 40.85, lng: 111.82 };
    expect(pickScene(hohhot, DRAWN_CITIES)).toBe("china-grassland");
  });

  it("should recognize a country by either of its names", () => {
    const brno = { code: "BRQ", lat: 49.15, lng: 16.69 };
    expect(pickScene({ ...brno, country: "Czech Republic" }, DRAWN_CITIES)).toBe(
      pickScene({ ...brno, country: "Czechia" }, DRAWN_CITIES),
    );
  });

  it("should have no scene for a country without one", () => {
    const suva = { code: "SUV", country: "Fiji", lat: -18.04, lng: 178.56 };
    expect(pickScene(suva, DRAWN_CITIES)).toBeUndefined();
  });
});
