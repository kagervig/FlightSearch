/** Tests for finding a route's flights and putting one into words. */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setFlightSource } from "./flightSource";
import { alternativesTo, comparing, describeDayShift, describeFlight, describeStops, flightAt, flightsBetween } from "./flights";
import { SAMPLE_FLIGHTS } from "./testing/sampleFlights";

const DATE = "2027-02-12";

beforeEach(() => {
  setFlightSource(SAMPLE_FLIGHTS);
  vi.stubGlobal("localStorage", { getItem: () => null });
});
afterEach(() => vi.unstubAllGlobals());

describe("flightAt", () => {
  it("should return the flight that was chosen", () => {
    expect(flightAt("LGW", "FCO", DATE, 2).variant).toBe(2);
  });

  it("should fall back to the cheapest where the route has fewer flights", () => {
    expect(flightAt("LGW", "FCO", DATE, 99).variant).toBe(0);
  });
});

describe("alternativesTo", () => {
  it("should include the flight itself", () => {
    const [flight] = flightsBetween("LGW", "FCO", DATE);
    expect(alternativesTo(flight)).toContainEqual(flight);
  });
});

describe("comparing", () => {
  const flights = [{ price: 50, minutes: 90 }, { price: 40, minutes: 120 }, { price: 40, minutes: 60 }];

  it("should put the lowest fare first and settle a tie on time", () => {
    expect([...flights].sort(comparing("price"))[0]).toEqual({ price: 40, minutes: 60 });
  });

  it("should put the shortest first when sorting by duration", () => {
    expect([...flights].sort(comparing("duration")).map((f) => f.minutes)).toEqual([60, 90, 120]);
  });
});

describe("describing a flight", () => {
  const flight = () => flightAt("LGW", "FCO", DATE, 3);

  it("should say when there is no stop", () => {
    expect(describeStops({ ...flight(), via: undefined })).toBe("Direct");
  });

  it("should name the city of a stop", () => {
    expect(describeStops({ ...flight(), via: ["AMS"] })).toBe("1 stop in Amsterdam");
  });

  it("should say when it lands the next day", () => {
    expect(describeDayShift({ ...flight(), dayShift: 1 })).toBe("next day");
  });

  it("should give the airline, number and fare on one line", () => {
    const { airline, flightNumber, price } = flight();
    expect(describeFlight(flight())).toMatch(new RegExp(`${airline} ${flightNumber}, .*\\$${price}$`));
  });
});
