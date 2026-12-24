/** Tests for turning SerpAPI responses into the app's own flight shapes. */

import { describe, expect, it } from "vitest";
import { toHomeOptions, toOnwardFlights } from "./serpApi";

const destination = (code: string, price: number) => ({
  name: `City ${code}`,
  destination_airport: { code },
  flight_price: price,
  flight_duration: 95,
  airline: "easyJet",
  airline_code: "U2",
  number_of_stops: 0,
});

const OVERNIGHT = {
  price: 210,
  total_duration: 420,
  flights: [
    {
      departure_airport: { id: "JFK", time: "2027-06-15 21:30" },
      arrival_airport: { id: "LHR", name: "Heathrow Airport", time: "2027-06-16 09:30" },
      duration: 420,
      airline: "British Airways",
      flight_number: "BA 178",
    },
  ],
};

describe("toOnwardFlights", () => {
  it("should list the cheapest first", () => {
    const flights = toOnwardFlights({ destinations: [destination("ROM", 90), destination("AMS", 40)] }, "LGW", []);
    expect(flights.map((f) => f.destination)).toEqual(["AMS", "ROM"]);
  });

  it("should leave out airports already in the trip", () => {
    const flights = toOnwardFlights({ destinations: [destination("AMS", 40)] }, "LGW", ["AMS"]);
    expect(flights).toEqual([]);
  });

  it("should leave out places without a fare", () => {
    const flights = toOnwardFlights({ destinations: [{ ...destination("AMS", 0), flight_price: undefined }] }, "LGW", []);
    expect(flights).toEqual([]);
  });

  it("should return nothing when there are no results", () => {
    expect(toOnwardFlights({}, "LGW", [])).toEqual([]);
  });
});

describe("toHomeOptions", () => {
  it("should keep the departure time", () => {
    expect(toHomeOptions({ best_flights: [OVERNIGHT] })[0].legs[0].departureTime).toBe("21:30");
  });

  it("should keep the local arrival time and day", () => {
    expect(toHomeOptions({ best_flights: [OVERNIGHT] })[0].legs[0].arrival).toEqual({ arriveTime: "09:30", dayShift: 1 });
  });

  it("should put the cheapest first", () => {
    const options = toHomeOptions({ best_flights: [OVERNIGHT], other_flights: [{ ...OVERNIGHT, price: 150 }] });
    expect(options.map((o) => o.totalPrice)).toEqual([150, 210]);
  });

  it("should leave out flights without a fare", () => {
    expect(toHomeOptions({ best_flights: [{ ...OVERNIGHT, price: undefined }] })).toEqual([]);
  });
});
