/**
 * Deterministic sample routing engine for the /design prototypes.
 *
 * Fares are invented, but the search is real: like the backend, it prices every
 * possible city order and ranks them, so the prototypes respond honestly when a
 * city, a date or a stay length changes.
 */

import { AIRPORT_DETAILS } from "./sampleAirportDetails";
import { EXTRA_AIRPORTS } from "./sampleHopAirports";
import { formatMoney } from "./currency";
import { getFlightSource } from "./flightSource";
import { formatDuration } from "./utils";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface SampleAirport extends Coordinates {
  code: string;
  city: string;
  country: string;
  /** The airports searched together, where this stands for a whole city. */
  airports?: string[];
}

export interface Stop {
  code: string;
  nights: number;
}

export interface TripLeg {
  from: string;
  to: string;
  date: string;
  price: number;
  /** Total travel time, including any layover. */
  minutes: number;
  departureTime: string;
  /** Local time at the destination. */
  arriveTime: string;
  /** Calendar days between departure and arrival; negative across the date line. */
  dayShift: number;
  arrivalDate: string;
  km: number;
  via?: string;
}

export interface Trip {
  /** Order of the destinations joined with "-"; unique within one search. */
  id: string;
  codes: string[];
  stops: Stop[];
  legs: TripLeg[];
  price: number;
  minutes: number;
}

export type SortBy = "price" | "duration";

export const MAX_STOPS = 5;
export const MAX_NIGHTS = 14;
export const DEFAULT_NIGHTS = 3;
export const SAMPLE_HOME = "LGW";
export const SAMPLE_DATE = "2027-02-12";
/** How far ahead a search starts, until the traveller picks a date. */
export const DEFAULT_LEAD_DAYS = 42;
export const SAMPLE_STOPS: Stop[] = [
  { code: "CDG", nights: 3 },
  { code: "BUD", nights: 2 },
  { code: "IBZ", nights: 4 },
  { code: "FCO", nights: 3 },
];

export const SAMPLE_AIRPORTS: SampleAirport[] = [
  { code: "LGW", city: "London", country: "United Kingdom", lat: 51.15, lng: -0.18 },
  { code: "CDG", city: "Paris", country: "France", lat: 49.01, lng: 2.55 },
  { code: "FCO", city: "Rome", country: "Italy", lat: 41.8, lng: 12.25 },
  { code: "BUD", city: "Budapest", country: "Hungary", lat: 47.43, lng: 19.26 },
  { code: "IBZ", city: "Ibiza", country: "Spain", lat: 38.87, lng: 1.37 },
  { code: "LIS", city: "Lisbon", country: "Portugal", lat: 38.77, lng: -9.13 },
  { code: "AMS", city: "Amsterdam", country: "Netherlands", lat: 52.31, lng: 4.76 },
  { code: "ATH", city: "Athens", country: "Greece", lat: 37.94, lng: 23.94 },
  { code: "IST", city: "Istanbul", country: "Türkiye", lat: 41.26, lng: 28.74 },
  { code: "RAK", city: "Marrakech", country: "Morocco", lat: 31.61, lng: -8.04 },
  { code: "KEF", city: "Reykjavik", country: "Iceland", lat: 63.99, lng: -22.61 },
  { code: "YYZ", city: "Toronto", country: "Canada", lat: 43.68, lng: -79.62 },
  { code: "JFK", city: "New York", country: "United States", lat: 40.64, lng: -73.78 },
  { code: "MIA", city: "Miami", country: "United States", lat: 25.8, lng: -80.29 },
  { code: "MEX", city: "Mexico City", country: "Mexico", lat: 19.44, lng: -99.07 },
  { code: "LAX", city: "Los Angeles", country: "United States", lat: 33.94, lng: -118.41 },
  { code: "ICN", city: "Seoul", country: "South Korea", lat: 37.47, lng: 126.45 },
  { code: "BKK", city: "Bangkok", country: "Thailand", lat: 13.69, lng: 100.75 },
  { code: "DPS", city: "Bali", country: "Indonesia", lat: -8.75, lng: 115.17 },
  { code: "HKG", city: "Hong Kong", country: "Hong Kong", lat: 22.31, lng: 113.92 },
  { code: "CEB", city: "Cebu", country: "Philippines", lat: 10.31, lng: 123.98 },
];

const ALL_SAMPLE_AIRPORTS = [...SAMPLE_AIRPORTS, ...EXTRA_AIRPORTS];
const AIRPORT_BY_CODE = new Map(ALL_SAMPLE_AIRPORTS.map((a) => [a.code, a]));

const EARTH_RADIUS_KM = 6371;
const CRUISE_KMH = 820;
const TAXI_MINUTES = 40;
const BASE_FARE = 14;
const FARE_PER_KM = 0.052;
// Each city pair sits somewhere between a bargain route and an expensive one
const MIN_ROUTE_FACTOR = 0.55;
const ROUTE_FACTOR_SPREAD = 1.5;
const DATE_FACTOR_SPREAD = 0.3;
// Sunday to Saturday: weekends cost more, midweek costs less
const WEEKDAY_FACTORS = [1.25, 1.02, 0.84, 0.86, 1, 1.22, 1.1];
const ONE_STOP_SHARE = 0.16;
const ONE_STOP_DISCOUNT = 0.78;
const HUB_BY_REGION = { europe: "AMS", americas: "YYZ", asia: "HKG" };
const MINUTES_PER_DAY = 1440;
const MAX_CITIES_TRIED = 15;
const FIRST_DEPARTURE_MINUTES = 360;
const DEPARTURE_WINDOW_MINUTES = 930;
const DEPARTURE_STEP_MINUTES = 5;

/** Every airport that can be searched. */
export function listAirports(): SampleAirport[] {
  return getFlightSource()?.airports ?? ALL_SAMPLE_AIRPORTS;
}

/** Everywhere that can be home: airports, and whole cities that have several. */
export function listHomes(): SampleAirport[] {
  return getFlightSource()?.homes ?? ALL_SAMPLE_AIRPORTS;
}

/** Looks up an airport, failing loudly because every code here comes from a known list. */
export function getAirport(code: string): SampleAirport {
  const airport = getFlightSource()?.airportByCode.get(code) ?? AIRPORT_BY_CODE.get(code);
  if (!airport) throw new Error(`Unknown airport: ${code}`);
  return airport;
}

export function cityOf(code: string): string {
  return getAirport(code).city;
}

/** Adds days to a YYYY-MM-DD date in UTC, so the result doesn't depend on the viewer's time zone. */
export function shiftIsoDate(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** The same trip from another home, which takes the old home as a stop if it was one itself. */
export function moveHome<T extends { home: string; stops: Stop[] }>(trip: T, home: string): T {
  if (trip.home === home) return trip;
  const stops = trip.stops.map((s) => (cityOf(s.code) === cityOf(home) ? { ...s, code: trip.home } : s));
  return { ...trip, home, stops };
}

/** Today in the viewer's own time zone, as YYYY-MM-DD. */
export function todayIso(): string {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

export function formatDay(isoDate: string, options: Intl.DateTimeFormatOptions = {}): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...options,
    timeZone: "UTC",
  });
}

export function formatFare(amount: number): string {
  // Only the database's fares are in US dollars; the samples were made up in pounds
  return getFlightSource() ? formatMoney(amount) : `£${amount.toLocaleString("en-GB")}`;
}

/** Every permutation of the items, beginning with the order they were given in. */
export function listOrders<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((item, i) =>
    listOrders([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest])
  );
}

/** Local departure and arrival for one of the day's flights on a route. */
export function scheduleFlight(from: string, to: string, date: string, variant: number, minutes: number) {
  const departs =
    FIRST_DEPARTURE_MINUTES +
    Math.floor((hashUnit(`${from}${to}#${variant}time`) * DEPARTURE_WINDOW_MINUTES) / DEPARTURE_STEP_MINUTES) *
      DEPARTURE_STEP_MINUTES;
  const lands = departs + minutes + (AIRPORT_DETAILS[to].utc - AIRPORT_DETAILS[from].utc) * 60;
  const dayShift = Math.floor(lands / MINUTES_PER_DAY);
  return {
    departureTime: formatClock(departs),
    arriveTime: formatClock(lands - dayShift * MINUTES_PER_DAY),
    dayShift,
    arrivalDate: shiftIsoDate(date, dayShift),
  };
}

export function legBetween(from: string, to: string, date: string): TripLeg {
  const km = distanceKm(getAirport(from), getAirport(to));
  const flight = getFlightSource()?.flightsBetween(from, to, date)[0];
  if (flight) {
    const { price, minutes, departureTime, arriveTime, dayShift, arrivalDate, via } = flight;
    return { from, to, date, price, minutes, departureTime, arriveTime, dayShift, arrivalDate, km: Math.round(km), via: via?.[0] };
  }
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const via = findHub(from, to);
  const routeFactor = MIN_ROUTE_FACTOR + ROUTE_FACTOR_SPREAD * hashUnit(`${from}>${to}`) ** 2;
  const dateFactor = 1 - DATE_FACTOR_SPREAD / 2 + DATE_FACTOR_SPREAD * hashUnit(`${from}${to}${date}`);
  const price = Math.round(
    (BASE_FARE + km * FARE_PER_KM) *
      routeFactor *
      dateFactor *
      WEEKDAY_FACTORS[weekday] *
      (via ? ONE_STOP_DISCOUNT : 1)
  );
  const layover = via ? 70 + Math.round(hashUnit(`${from}${to}layover`) * 30) * DEPARTURE_STEP_MINUTES : 0;
  const flownKm = via
    ? distanceKm(getAirport(from), getAirport(via)) + distanceKm(getAirport(via), getAirport(to))
    : km;
  const flights = via ? 2 : 1;
  const minutes = Math.round((flownKm / CRUISE_KMH) * 60) + TAXI_MINUTES * flights + layover;
  return { from, to, date, price, minutes, ...scheduleFlight(from, to, date, 0, minutes), km: Math.round(flownKm), via };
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

/** Prices every order in listing sequence, which is the sequence the search checks them in. */
export function searchTrips(home: string, stops: Stop[], departureDate: string): Trip[] {
  return listOrders(stops).map((order) => priceTrip(home, order, departureDate));
}

export function rankTrips(home: string, stops: Stop[], departureDate: string, sortBy: SortBy): Trip[] {
  return searchTrips(home, stops, departureDate).sort((a, b) =>
    sortBy === "price" ? a.price - b.price || a.minutes - b.minutes : a.minutes - b.minutes || a.price - b.price
  );
}

/** Trips where going faster would cost more, ordered from cheapest to fastest. */
export function paretoTrips(trips: Trip[]): Trip[] {
  const byPrice = [...trips].sort((a, b) => a.price - b.price || a.minutes - b.minutes);
  let fastest = Infinity;
  return byPrice.filter((trip) => {
    if (trip.minutes >= fastest) return false;
    fastest = trip.minutes;
    return true;
  });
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
  const detour = ({ code }: SampleAirport) =>
    legBetween(home, code, departureDate).price + legBetween(code, home, departureDate).price;
  // Trying every order with each of hundreds of airports is too slow, so only the cheapest to reach are tried
  return (getFlightSource()?.airports ?? SAMPLE_AIRPORTS)
    .filter((a) => !citiesInTrip.has(a.city))
    .map((airport) => ({ code: airport.code, cost: detour(airport) }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, MAX_CITIES_TRIED)
    .map(({ code }) => ({
      code,
      extra: bestPrice([...stops, { code, nights: DEFAULT_NIGHTS }]) - current,
    }))
    .sort((a, b) => a.extra - b.extra);
}

export function cheapestByDepartureDate(
  home: string,
  stops: Stop[],
  firstDate: string,
  days: number
): { date: string; price: number }[] {
  return Array.from({ length: days }, (_, i) => {
    const date = shiftIsoDate(firstDate, i);
    return { date, price: rankTrips(home, stops, date, "price")[0].price };
  });
}

export function toItineraryText(trip: Trip): string {
  const lines = trip.legs.map(
    (leg) =>
      `${formatDay(leg.date, { weekday: "short" })}  ${cityOf(leg.from)} to ${cityOf(leg.to)}  ` +
      `${leg.departureTime} to ${leg.arriveTime}${leg.dayShift ? ` (${leg.dayShift > 0 ? "+" : ""}${leg.dayShift} day)` : ""}` +
      `${leg.via ? ` via ${cityOf(leg.via)}` : ""}  ${formatFare(leg.price)}`
  );
  return [...lines, `Total ${formatFare(trip.price)}, ${formatDuration(trip.minutes)} travelling`].join("\n");
}

export function distanceKm(a: Coordinates, b: Coordinates): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

function findHub(from: string, to: string): string | undefined {
  if (hashUnit(`${from}${to}via`) >= ONE_STOP_SHARE) return undefined;
  const { lng } = getAirport(from);
  const hub = lng < -30 ? HUB_BY_REGION.americas : lng > 60 ? HUB_BY_REGION.asia : HUB_BY_REGION.europe;
  return hub === from || hub === to ? undefined : hub;
}

/** Hashes text to a stable number in [0, 1): FNV-1a with a final mix so similar keys spread out. */
export function hashUnit(text: string): number {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return ((hash ^ (hash >>> 16)) >>> 0) / 2 ** 32;
}

export function formatClock(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
