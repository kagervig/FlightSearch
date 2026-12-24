/** Maximum number of city hops after the home airport. */
const MAX_HOPS = 10;

/** Flight details for the leg that brought the traveller to this city. */
export interface FlightLeg {
  flightNumber: string;
  airline: string;
  /** Java LocalTime serialises as "HH:MM:SS" */
  departureTime: string;
  durationMinutes: number;
  cityName: string;
  /** Computed arrival time as "HH:MM", wrapping past midnight. */
  arriveTime: string;
  /** 1 if the flight lands on the following calendar day, otherwise 0. */
  dayShift: number;
  bookingUrl?: string;
}

export interface JourneyHop {
  code: string;
  nights: number;
  price: number;
  distanceKm?: number;
  leg?: FlightLeg;
}

export interface JourneyState {
  journey: JourneyHop[];
  closed: boolean;
}

export type JourneyAction =
  | { type: "APPEND_HOP"; code: string; price: number; distanceKm?: number; leg?: FlightLeg; nights?: number }
  | { type: "FLY_HOME"; price: number; distanceKm?: number; leg?: FlightLeg }
  | { type: "ONE_WAY" }
  | { type: "RESET" }
  | { type: "SET_HOME"; code: string }
  | { type: "SET_NIGHTS"; index: number; nights: number }
  | { type: "UNDO_HOP" };

export function initialState(homeCode: string): JourneyState {
  return {
    journey: [{ code: homeCode, nights: 0, price: 0 }],
    closed: false,
  };
}

export function journeyReducer(
  state: JourneyState,
  action: JourneyAction
): JourneyState {
  switch (action.type) {
    case "APPEND_HOP": {
      if (state.closed) return state;
      const hops = state.journey.length - 1;
      if (hops >= MAX_HOPS) return state;
      const visited = new Set(state.journey.map((h) => h.code));
      if (visited.has(action.code)) return state;
      return {
        ...state,
        journey: [
          ...state.journey,
          { code: action.code, nights: action.nights ?? 3, price: action.price, distanceKm: action.distanceKm, leg: action.leg },
        ],
      };
    }

    case "FLY_HOME": {
      const home = state.journey[0].code;
      const currentCode = state.journey.at(-1)?.code;
      if (currentCode === home) {
        return { ...state, closed: true };
      }
      return {
        ...state,
        journey: [
          ...state.journey,
          { code: home, nights: 0, price: action.price, distanceKm: action.distanceKm, leg: action.leg },
        ],
        closed: true,
      };
    }

    case "ONE_WAY":
      return { ...state, closed: true };

    case "RESET":
      return initialState(state.journey[0].code);

    case "SET_HOME":
      return initialState(action.code);

    case "SET_NIGHTS": {
      const { index, nights } = action;
      if (index < 0 || index >= state.journey.length) return state;
      const minNights = index === 0 ? 0 : 1;
      const clamped = Math.max(minNights, nights);
      const journey = state.journey.map((h, i) =>
        i === index ? { ...h, nights: clamped } : h
      );
      return { ...state, journey };
    }

    case "UNDO_HOP": {
      if (state.journey.length <= 1) return state;
      return { journey: state.journey.slice(0, -1), closed: false };
    }

    default:
      return state;
  }
}

export interface DerivedJourney {
  hopCount: number;
  visitedSet: Set<string>;
  runningTotal: number;
  cumulativeDistanceKm: number;
  daysAway: number;
  backHomeDate: Date;
  atCap: boolean;
}

export function deriveJourney(
  state: JourneyState,
  departureDate: Date
): DerivedJourney {
  const hopCount = state.journey.length - 1;
  const visitedSet = new Set(state.journey.map((h) => h.code));
  const runningTotal = state.journey.reduce((sum, h) => sum + h.price, 0);
  const cumulativeDistanceKm = state.journey.reduce((sum, h) => sum + (h.distanceKm ?? 0), 0);
  const daysAway = state.journey.reduce((sum, h) => sum + h.nights + (h.leg?.dayShift ?? 0), 0);
  const backHomeDate = new Date(departureDate);
  backHomeDate.setUTCDate(backHomeDate.getUTCDate() + daysAway);
  const atCap = hopCount >= MAX_HOPS;

  return { hopCount, visitedSet, runningTotal, cumulativeDistanceKm, daysAway, backHomeDate, atCap };
}

/** The calendar day as YYYY-MM-DD. */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Computes the arrival time and day shift for a flight leg. Both are blank when the departure is unknown. */
export function computeLegTimes(
  departureTime: string,
  durationMinutes: number
): { arriveTime: string; dayShift: number } {
  if (!departureTime) return { arriveTime: "", dayShift: 0 };
  const [h, m] = departureTime.split(":").map(Number);
  const totalMins = h * 60 + m + durationMinutes;
  const arrH = Math.floor(totalMins / 60) % 24;
  const arrM = totalMins % 60;
  const arriveTime = `${String(arrH).padStart(2, "0")}:${String(arrM).padStart(2, "0")}`;
  const dayShift = totalMins >= 1440 ? 1 : 0;
  return { arriveTime, dayShift };
}
