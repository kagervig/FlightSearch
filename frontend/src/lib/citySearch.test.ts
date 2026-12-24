/** Tests for matching what a traveller types to a city. */

import { describe, expect, it } from "vitest";
import { findCities } from "./citySearch";
import { SAMPLE_AIRPORTS } from "./sampleRouting";

const search = (query: string, exclude: string[] = []) => findCities(query, SAMPLE_AIRPORTS, exclude);

describe("findCities", () => {
  it("should match a city, country or airport code in any case", () => {
    expect(["rome", "ITALY", "fco"].map((q) => search(q).matches[0].code)).toEqual(["FCO", "FCO", "FCO"]);
  });

  it("should leave out excluded cities", () => {
    expect(search("rome", ["FCO"]).matches).toEqual([]);
  });

  it("should report the excluded city that was typed", () => {
    expect(search("rome", ["FCO"]).excluded?.code).toBe("FCO");
  });

  it("should not report an excluded city while other cities match", () => {
    expect(search("spain", ["CDG"]).excluded).toBeUndefined();
  });
});
