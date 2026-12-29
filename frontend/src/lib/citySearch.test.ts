/** Tests for matching what a traveller types to an airport, and for naming airports. */

import { describe, expect, it } from "vitest";
import { setFlightSource } from "./flightSource";
import { SAMPLE_FLIGHTS } from "./testing/sampleFlights";
import { findCities, placeOf, sharingCity } from "./citySearch";
import { listAirports } from "./airports";

setFlightSource(SAMPLE_FLIGHTS);

const search = (query: string, exclude: string[] = []) => findCities(query, listAirports(), exclude);
const codes = (query: string, exclude: string[] = []) => search(query, exclude).matches.map((a) => a.code);

describe("findCities", () => {
  it("should match a city, country or airport code in any case", () => {
    expect(["budapest", "HUNGARY", "bud"].map((q) => codes(q)[0])).toEqual(["BUD", "BUD", "BUD"]);
  });

  it("should list every airport in a city", () => {
    expect(codes("london").sort()).toEqual(["LGW", "LHR", "LTN", "STN"]);
  });

  it("should match an airport by its own name", () => {
    expect(codes("malpensa")).toEqual(["MXP"]);
  });

  it("should match words that aren't next to each other", () => {
    expect(codes("gaulle paris")).toEqual(["CDG"]);
  });

  it("should ignore accents", () => {
    expect(codes("bogota")).toEqual(["BOG"]);
  });

  it("should put an exact airport code first", () => {
    expect(codes("lin")[0]).toBe("LIN");
  });

  it("should put cities that start with the text before other matches", () => {
    expect(search("ma").matches[0].city.startsWith("Ma")).toBe(true);
  });

  it("should keep a city's airports together", () => {
    const cities = search("").matches.map((a) => a.city);
    expect(cities.filter((city, i) => city !== cities[i - 1])).toHaveLength(new Set(cities).size);
  });

  it("should leave out excluded airports", () => {
    expect(codes("budapest", ["BUD"])).toEqual([]);
  });

  it("should report the excluded airport that was typed", () => {
    expect(search("budapest", ["BUD"]).excluded?.code).toBe("BUD");
  });

  it("should not report an excluded airport while others match", () => {
    expect(search("spain", ["BCN"]).excluded).toBeUndefined();
  });
});

describe("placeOf", () => {
  it("should name the airport where a city has several", () => {
    expect(["LGW", "MXP"].map(placeOf)).toEqual(["London Gatwick", "Milan Malpensa"]);
  });

  it("should name just the city where it has one", () => {
    expect(placeOf("BUD")).toBe("Budapest");
  });
});

describe("sharingCity", () => {
  it("should return every airport in the same cities", () => {
    expect(sharingCity(["LGW", "BUD"]).sort()).toEqual(["BUD", "LGW", "LHR", "LTN", "STN"]);
  });
});
