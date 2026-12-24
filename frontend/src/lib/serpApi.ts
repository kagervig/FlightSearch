/** Calls SerpAPI and turns its responses into the app's own flight shapes. */

import type { FlyHomeOption, RouteSearchResult } from "./apiTypes";

const SEARCH_URL = "https://serpapi.com/search";
const MAX_ONWARD_FLIGHTS = 20;
const MAX_HOME_OPTIONS = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

interface ExploreResponse {
  destinations?: {
    name?: string;
    destination_airport?: { code?: string };
    flight_price?: number;
    flight_duration?: number;
    airline?: string;
    airline_code?: string;
    number_of_stops?: number;
  }[];
}

interface SerpAirport {
  id?: string;
  name?: string;
  /** Local time, as "2027-06-15 21:30". */
  time?: string;
}

interface SerpItinerary {
  price?: number;
  total_duration?: number;
  flights?: {
    departure_airport?: SerpAirport;
    arrival_airport?: SerpAirport;
    airline?: string;
    flight_number?: string;
    duration?: number;
  }[];
}

interface FlightsResponse {
  best_flights?: SerpItinerary[];
  other_flights?: SerpItinerary[];
}

/** Runs one paid one-way search, priced in pounds. */
export async function searchSerpApi(apiKey: string, params: Record<string, string>): Promise<Response> {
  const query = new URLSearchParams({ type: "2", currency: "GBP", hl: "en", ...params, api_key: apiKey });
  return fetch(`${SEARCH_URL}?${query}`);
}

/** Explore results carry no flight number or times, so those stay empty. */
export function toOnwardFlights(data: ExploreResponse, origin: string, excluded: string[]): RouteSearchResult[] {
  return (data.destinations ?? [])
    .flatMap((item) => {
      const code = item.destination_airport?.code;
      if (!code || item.flight_price === undefined || excluded.includes(code)) return [];
      return {
        flightNumber: "",
        origin,
        destination: code,
        destinationCity: item.name ?? "",
        price: item.flight_price,
        airline: item.airline ?? "",
        departureTime: "",
        distanceKm: 0,
        durationMinutes: item.flight_duration ?? 0,
        stops: item.number_of_stops,
      };
    })
    .sort((a, b) => a.price - b.price)
    .slice(0, MAX_ONWARD_FLIGHTS);
}

export function toHomeOptions(data: FlightsResponse): FlyHomeOption[] {
  return [...(data.best_flights ?? []), ...(data.other_flights ?? [])]
    .flatMap(({ price, total_duration, flights = [] }) => {
      if (price === undefined || flights.length === 0) return [];
      const legs: RouteSearchResult[] = flights.map((flight) => ({
        flightNumber: flight.flight_number ?? "",
        origin: flight.departure_airport?.id ?? "",
        destination: flight.arrival_airport?.id ?? "",
        destinationCity: flight.arrival_airport?.name ?? "",
        price: 0,
        airline: flight.airline ?? "",
        departureTime: timeOf(flight.departure_airport),
        arrival: {
          arriveTime: timeOf(flight.arrival_airport),
          dayShift: daysBetween(flight.departure_airport, flight.arrival_airport),
        },
        distanceKm: 0,
        durationMinutes: flight.duration ?? 0,
      }));
      return { direct: legs.length === 1, legs, totalPrice: price, totalDurationMinutes: total_duration ?? 0 };
    })
    .sort((a, b) => a.totalPrice - b.totalPrice)
    .slice(0, MAX_HOME_OPTIONS);
}

function timeOf(airport?: SerpAirport): string {
  return airport?.time?.split(" ")[1] ?? "";
}

function daysBetween(from?: SerpAirport, to?: SerpAirport): number {
  if (!from?.time || !to?.time) return 0;
  return (Date.parse(to.time.split(" ")[0]) - Date.parse(from.time.split(" ")[0])) / DAY_MS;
}
