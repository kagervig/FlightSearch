/** Multi-city trips: prices every order of the traveller's cities and ranks them. */

import { cityOf, listAirports, type Airport } from "./airports";
import { formatMoney } from "./currency";
import { shiftIsoDate } from "./dates";
import { comparing, describeFlight, flightsBetween, type Flight, type SortBy } from "./flights";
import { getFlightSource } from "./flightSource";

export interface Stop {
  code: string;
  nights: number;
}

/** One hop of a trip, between the places searched rather than the airports a flight uses. */
export type TripLeg = Pick<Flight, "from" | "to" | "date" | "price" | "minutes" | "arrivalDate">;

export interface Trip {
  /** Order of the destinations joined with "-"; unique within one search. */
  id: string;
  codes: string[];
  stops: Stop[];
  legs: TripLeg[];
  price: number;
  minutes: number;
}

export const MAX_STOPS = 5;
export const MAX_NIGHTS = 14;
export const DEFAULT_NIGHTS = 3;
/** How far ahead a search starts, until the traveller picks a date. */
export const DEFAULT_LEAD_DAYS = 42;
const MAX_CITIES_COMPARED = 80;
const MAX_CITIES_TRIED = 15;

/** The same trip from another home, which takes the old home as a stop if it was one itself. */
export function moveHome<T extends { home: string; stops: Stop[] }>(trip: T, home: string): T {
  if (trip.home === home) return trip;
  const stops = trip.stops.map((s) => (cityOf(s.code) === cityOf(home) ? { ...s, code: trip.home } : s));
  return { ...trip, home, stops };
}

/** Every permutation of the items, beginning with the order they were given in. */
export function listOrders<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((item, i) =>
    listOrders([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest])
  );
}

function legBetween(from: string, to: string, date: string): TripLeg {
  const { price, minutes, arrivalDate } = flightsBetween(from, to, date)[0];
  return { from, to, date, price, minutes, arrivalDate };
}

export function priceTrip(home: string, stops: Stop[], departureDate: string): Trip {
  // With nowhere to go there is nothing to fly
  const codes = stops.length > 0 ? [home, ...stops.map((s) => s.code), home] : [home];
  let date = departureDate;
  const legs = codes.slice(1).map((to, i) => {
    const leg = legBetween(codes[i], to, date);
    date = shiftIsoDate(leg.arrivalDate, stops[i]?.nights ?? 0);
    return leg;
  });
  return {
    id: stops.map((s) => s.code).join("-"),
    codes,
    stops,
    legs,
    price: legs.reduce((sum, leg) => sum + leg.price, 0),
    minutes: legs.reduce((sum, leg) => sum + leg.minutes, 0),
  };
}

/** With live prices on, an order counts only if every leg has one. A stored price could make it look cheapest. */
function hasLivePrices({ legs }: Trip): boolean {
  const { live } = getFlightSource();
  return !live || legs.every(({ from, to, date }) => live.statusOf(live.legFor(from, to, date)) === "found");
}

/** Prices every order in listing sequence, which is the sequence the search checks them in. */
export function searchTrips(home: string, stops: Stop[], departureDate: string): Trip[] {
  return listOrders(stops).map((order) => priceTrip(home, order, departureDate)).filter(hasLivePrices);
}

export function rankTrips(home: string, stops: Stop[], departureDate: string, sortBy: SortBy): Trip[] {
  return searchTrips(home, stops, departureDate).sort(comparing(sortBy));
}

export interface AddCityCost {
  code: string;
  /** Change in the best total fare if this city joins the trip; can be negative. */
  extra: number;
}

export function addCityCosts(home: string, stops: Stop[], departureDate: string): AddCityCost[] {
  const citiesInTrip = new Set([home, ...stops.map((s) => s.code)].map(cityOf));
  const bestPrice = (candidate: Stop[]) => rankTrips(home, candidate, departureDate, "price")[0].price;
  const current = stops.length > 0 ? bestPrice(stops) : 0;
  const detour = ({ code }: Airport) =>
    legBetween(home, code, departureDate).price + legBetween(code, home, departureDate).price;
  // Pricing hundreds of airports freezes the page, and so does trying every order with many of them.
  // So the busiest are compared, and only the cheapest of those to reach are tried
  return listAirports()
    .filter((a) => !citiesInTrip.has(a.city))
    .slice(0, MAX_CITIES_COMPARED)
    .map((airport) => ({ code: airport.code, cost: detour(airport) }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, MAX_CITIES_TRIED)
    .map(({ code }) => ({
      code,
      extra: bestPrice([...stops, { code, nights: DEFAULT_NIGHTS }]) - current,
    }))
    .sort((a, b) => a.extra - b.extra);
}

/** The flights of a trip, which always takes the cheapest on each leg. */
export function flightsOf(trip: Trip): Flight[] {
  return trip.legs.map((leg) => flightsBetween(leg.from, leg.to, leg.date)[0]);
}

export function toTripText(trip: Trip): string {
  return [...flightsOf(trip).map(describeFlight), `Total ${formatMoney(trip.price)}`].join("\n");
}
