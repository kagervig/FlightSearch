/** Looks up the airports that can be searched, and measures between them. */

import { getFlightSource } from "./flightSource";

export type Region =
  | "Europe"
  | "Africa and the Middle East"
  | "North America"
  | "Latin America"
  | "East Asia"
  | "Southeast Asia"
  | "South Asia"
  | "Australia";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Airport extends Coordinates {
  code: string;
  name: string;
  city: string;
  country: string;
  region: Region;
  /** The airports searched together, where this stands for a whole city. */
  airports?: string[];
}

const EARTH_RADIUS_KM = 6371;
const CRUISE_KMH = 852;
const TAXI_MINUTES = 21;

/** Every airport that can be searched. */
export function listAirports(): Airport[] {
  return getFlightSource().airports;
}

/** Everywhere that can be home: airports, and whole cities that have several. */
export function listHomes(): Airport[] {
  return getFlightSource().homes;
}

/** For places read from a saved trip, which the flights may no longer include. */
export function isKnownPlace(code: string): boolean {
  return getFlightSource().airportByCode.has(code);
}

/** Looks up an airport, failing loudly because every code here comes from a known list. */
export function getAirport(code: string): Airport {
  const airport = getFlightSource().airportByCode.get(code);
  if (!airport) throw new Error(`Unknown airport: ${code}`);
  return airport;
}

export function cityOf(code: string): string {
  return getAirport(code).city;
}

export function distanceKm(a: Coordinates, b: Coordinates): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** About how long a flight without a stop would take. */
export function directMinutesBetween(a: Coordinates, b: Coordinates): number {
  return Math.round((distanceKm(a, b) / CRUISE_KMH) * 60) + TAXI_MINUTES;
}
