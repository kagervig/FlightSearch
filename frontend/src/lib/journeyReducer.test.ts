import { describe, it, expect } from "vitest";
import {
  journeyReducer,
  deriveJourney,
  initialState,
  computeLegTimes,
  toIsoDate,
  type JourneyState,
  type FlightLeg,
} from "./journeyReducer";

const HOME = "LHR";

function makeState(overrides: Partial<JourneyState> = {}): JourneyState {
  return { ...initialState(HOME), ...overrides };
}

// ---------------------------------------------------------------------------
// initialState
// ---------------------------------------------------------------------------

describe("initialState", () => {
  it("starts with a single hop at home with zero price and nights", () => {
    const s = initialState(HOME);
    expect(s.journey).toHaveLength(1);
    expect(s.journey[0]).toEqual({ code: HOME, nights: 0, price: 0 });
  });

  it("starts open", () => {
    expect(initialState(HOME).closed).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// APPEND_HOP
// ---------------------------------------------------------------------------

describe("APPEND_HOP", () => {
  it("adds a hop to the journey", () => {
    const s = journeyReducer(makeState(), {
      type: "APPEND_HOP",
      code: "CDG",
      price: 120,
    });
    expect(s.journey).toHaveLength(2);
    expect(s.journey[1]).toEqual({ code: "CDG", nights: 3, price: 120 });
  });

  it("does nothing when the journey is closed", () => {
    const s = makeState({ closed: true });
    const next = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    expect(next).toEqual(s);
  });

  it("does nothing when the destination is already in the journey", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    const next = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 80 });
    expect(next.journey).toHaveLength(2);
  });

  it("does nothing when revisiting the home airport mid-journey", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    const next = journeyReducer(s, { type: "APPEND_HOP", code: HOME, price: 50 });
    expect(next.journey).toHaveLength(2);
  });

  it("does nothing when the 10-city cap is reached", () => {
    let s = makeState();
    const codes = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
    for (const code of codes) {
      s = journeyReducer(s, { type: "APPEND_HOP", code, price: 100 });
    }
    expect(s.journey).toHaveLength(11); // home + 10 hops
    const next = journeyReducer(s, { type: "APPEND_HOP", code: "K", price: 100 });
    expect(next.journey).toHaveLength(11);
  });

  it("stores leg details when provided", () => {
    const leg: FlightLeg = {
      flightNumber: "BA223",
      airline: "British Airways",
      departureTime: "09:15:00",
      durationMinutes: 135,
      cityName: "Paris",
      arriveTime: "11:30",
      dayShift: 0,
    };
    const s = journeyReducer(makeState(), { type: "APPEND_HOP", code: "CDG", price: 120, leg });
    expect(s.journey[1].leg).toEqual(leg);
  });

  it("defaults new hops to 3 nights", () => {
    const s = journeyReducer(makeState(), {
      type: "APPEND_HOP",
      code: "CDG",
      price: 120,
    });
    expect(s.journey[1].nights).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// FLY_HOME
// ---------------------------------------------------------------------------

describe("FLY_HOME", () => {
  it("appends the home airport and closes the journey", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "FLY_HOME", price: 200 });
    expect(s.journey.at(-1)).toEqual({ code: HOME, nights: 0, price: 200 });
    expect(s.closed).toBe(true);
  });

  it("does not count the return leg toward the 10-city cap", () => {
    let s = makeState();
    const codes = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
    for (const code of codes) {
      s = journeyReducer(s, { type: "APPEND_HOP", code, price: 100 });
    }
    s = journeyReducer(s, { type: "FLY_HOME", price: 300 });
    expect(s.closed).toBe(true);
    expect(s.journey.at(-1)?.code).toBe(HOME);
    expect(s.journey).toHaveLength(12); // home + 10 hops + return
  });

  it("closes without appending when already at home", () => {
    const s = journeyReducer(makeState(), { type: "FLY_HOME", price: 0 });
    expect(s.journey).toHaveLength(1);
    expect(s.closed).toBe(true);
  });

  it("stores leg details on the return hop when provided", () => {
    const leg: FlightLeg = {
      flightNumber: "BA456",
      airline: "British Airways",
      departureTime: "14:00:00",
      durationMinutes: 120,
      cityName: "London",
      arriveTime: "16:00",
      dayShift: 0,
    };
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "FLY_HOME", price: 200, leg });
    expect(s.journey.at(-1)?.leg).toEqual(leg);
  });
});

// ---------------------------------------------------------------------------
// ONE_WAY
// ---------------------------------------------------------------------------

describe("ONE_WAY", () => {
  it("closes the journey without adding a return leg", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "ONE_WAY" });
    expect(s.closed).toBe(true);
    expect(s.journey.at(-1)?.code).toBe("CDG");
  });
});

// ---------------------------------------------------------------------------
// RESET
// ---------------------------------------------------------------------------

describe("RESET", () => {
  it("returns journey to the single home hop", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "RESET" });
    expect(s.journey).toHaveLength(1);
    expect(s.journey[0].code).toBe(HOME);
    expect(s.closed).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// SET_HOME
// ---------------------------------------------------------------------------

describe("SET_HOME", () => {
  it("resets the journey with the new home airport", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "SET_HOME", code: "JFK" });
    expect(s.journey).toHaveLength(1);
    expect(s.journey[0].code).toBe("JFK");
    expect(s.closed).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// SET_NIGHTS
// ---------------------------------------------------------------------------

describe("SET_NIGHTS", () => {
  it("updates nights for the given hop index", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "SET_NIGHTS", index: 1, nights: 3 });
    expect(s.journey[1].nights).toBe(3);
  });

  it("does not update nights below 1 for non-home hops", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "SET_NIGHTS", index: 1, nights: 0 });
    expect(s.journey[1].nights).toBe(1);
  });

  it("ignores out-of-bounds index", () => {
    const s = makeState();
    const next = journeyReducer(s, { type: "SET_NIGHTS", index: 99, nights: 5 });
    expect(next).toEqual(s);
  });
});

// ---------------------------------------------------------------------------
// deriveJourney
// ---------------------------------------------------------------------------

describe("deriveJourney", () => {
  const departure = new Date("2026-10-01");

  it("hopCount is zero for a fresh journey", () => {
    const { hopCount } = deriveJourney(makeState(), departure);
    expect(hopCount).toBe(0);
  });

  it("hopCount reflects added hops", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "APPEND_HOP", code: "IST", price: 90 });
    expect(deriveJourney(s, departure).hopCount).toBe(2);
  });

  it("runningTotal sums hop prices", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "APPEND_HOP", code: "IST", price: 90 });
    expect(deriveJourney(s, departure).runningTotal).toBe(210);
  });

  it("visitedSet contains all visited airport codes", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    const { visitedSet } = deriveJourney(s, departure);
    expect(visitedSet.has(HOME)).toBe(true);
    expect(visitedSet.has("CDG")).toBe(true);
  });

  it("daysAway equals the nights when every flight lands the same day", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "SET_NIGHTS", index: 1, nights: 2 });
    s = journeyReducer(s, { type: "APPEND_HOP", code: "IST", price: 90 });
    s = journeyReducer(s, { type: "SET_NIGHTS", index: 2, nights: 3 });
    expect(deriveJourney(s, departure).daysAway).toBe(5);
  });

  it("backHomeDate is departure plus daysAway", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "SET_NIGHTS", index: 1, nights: 6 });
    const { backHomeDate } = deriveJourney(s, departure);
    expect(backHomeDate.toISOString().slice(0, 10)).toBe("2026-10-07");
  });

  it("daysAway adds a day for a flight that lands the next day", () => {
    const leg: FlightLeg = {
      flightNumber: "BA 178", airline: "BA", departureTime: "21:30", durationMinutes: 420, cityName: "London", arriveTime: "09:30", dayShift: 1,
    };
    const s = journeyReducer(makeState(), { type: "APPEND_HOP", code: "CDG", price: 120, nights: 2, leg });
    expect(deriveJourney(s, departure).daysAway).toBe(3);
  });

  it("backHomeDate keeps to the calendar when the clocks change", () => {
    const s = journeyReducer(makeState(), { type: "APPEND_HOP", code: "CDG", price: 120, nights: 30 });
    expect(toIsoDate(deriveJourney(s, new Date("2027-03-10")).backHomeDate)).toBe("2027-04-09");
  });

  it("atCap is true when 10 hops are added", () => {
    let s = makeState();
    for (const code of ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"]) {
      s = journeyReducer(s, { type: "APPEND_HOP", code, price: 100 });
    }
    expect(deriveJourney(s, departure).atCap).toBe(true);
  });

  it("atCap is false before 10 hops", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 100 });
    expect(deriveJourney(s, departure).atCap).toBe(false);
  });

  it("cumulativeDistanceKm sums distanceKm from all hops", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120, distanceKm: 340 });
    s = journeyReducer(s, { type: "APPEND_HOP", code: "IST", price: 90, distanceKm: 2200 });
    expect(deriveJourney(s, departure).cumulativeDistanceKm).toBe(2540);
  });

  it("cumulativeDistanceKm is 0 when no distanceKm provided", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    expect(deriveJourney(s, departure).cumulativeDistanceKm).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// UNDO_HOP
// ---------------------------------------------------------------------------

describe("UNDO_HOP", () => {
  it("pops the last hop", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "APPEND_HOP", code: "IST", price: 90 });
    s = journeyReducer(s, { type: "UNDO_HOP" });
    expect(s.journey).toHaveLength(2);
    expect(s.journey.at(-1)?.code).toBe("CDG");
  });

  it("sets closed to false after undoing the return-home leg", () => {
    let s = makeState();
    s = journeyReducer(s, { type: "APPEND_HOP", code: "CDG", price: 120 });
    s = journeyReducer(s, { type: "FLY_HOME", price: 200 });
    expect(s.closed).toBe(true);
    s = journeyReducer(s, { type: "UNDO_HOP" });
    expect(s.closed).toBe(false);
    expect(s.journey.at(-1)?.code).toBe("CDG");
  });

  it("does nothing when only the home hop remains", () => {
    const s = makeState();
    const next = journeyReducer(s, { type: "UNDO_HOP" });
    expect(next).toEqual(s);
  });
});

// ---------------------------------------------------------------------------
// computeLegTimes
// ---------------------------------------------------------------------------

describe("computeLegTimes", () => {
  it("returns same-day arrival when flight does not cross midnight", () => {
    const { arriveTime, dayShift } = computeLegTimes("09:15:00", 135); // 09:15 + 2h15m = 11:30
    expect(arriveTime).toBe("11:30");
    expect(dayShift).toBe(0);
  });

  it("returns +1 day shift when flight crosses midnight", () => {
    const { arriveTime, dayShift } = computeLegTimes("22:00:00", 180); // 22:00 + 3h = 01:00+1
    expect(arriveTime).toBe("01:00");
    expect(dayShift).toBe(1);
  });

  it("handles zero-minute duration", () => {
    const { arriveTime, dayShift } = computeLegTimes("14:30:00", 0);
    expect(arriveTime).toBe("14:30");
    expect(dayShift).toBe(0);
  });

  it("handles HH:MM format without seconds", () => {
    const { arriveTime, dayShift } = computeLegTimes("08:00", 90); // 08:00 + 1h30m = 09:30
    expect(arriveTime).toBe("09:30");
    expect(dayShift).toBe(0);
  });

  it("gives no arrival when the departure time is unknown", () => {
    expect(computeLegTimes("", 90)).toEqual({ arriveTime: "", dayShift: 0 });
  });
});
