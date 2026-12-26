/**
 * Sample flights with the details a traveller chooses on: airline, number,
 * airports and local times. Several per route and day, like a real search.
 */

import { cityOf, distanceKm, getAirport, hashUnit, legBetween, scheduleFlight, type Trip } from "./sampleRouting";
import { AIRPORT_DETAILS, COUNTRY_CARRIERS, type Region } from "./sampleAirportDetails";
import { getFlightSource } from "./flightSource";
import { AIRLINE_NAMES } from "../data/airline-names";

export interface Flight {
  from: string;
  to: string;
  fromName: string;
  toName: string;
  date: string;
  /** Position in the day's price ranking for this route; keeps a choice stable when dates move. */
  variant: number;
  airline: string;
  flightNumber: string;
  departureTime: string;
  /** Local time at the destination. */
  arriveTime: string;
  /** Calendar days between departure and arrival; negative across the date line. */
  dayShift: number;
  arrivalDate: string;
  minutes: number;
  /** Time without a stop, which says how far away a place is whatever the routing. */
  directMinutes: number;
  /** Airports where the traveller changes planes. */
  via?: string[];
  price: number;
  /** The route searched, where one end was a whole city rather than this flight's own airport. */
  searched?: { from: string; to: string };
}

export const SHORT_HAUL_MINUTES = 240;

const PRICE_STEPS = [1, 1.14, 1.35, 1.7];
const CRUISE_KMH = 820;
const TAXI_MINUTES = 40;
const SHORT_HAUL_CARRIERS = new Set(["FR", "U2", "VY", "PC"]);
const MAX_LOW_COST_KM = 4000;
const CONNECTING_CARRIERS = ["TK", "EK", "QR"];

export function airportName(code: string): string {
  return getFlightSource()?.airportByCode.get(code)?.name ?? AIRPORT_DETAILS[code].name;
}

export function regionOf(code: string): Region {
  return getFlightSource()?.airportByCode.get(code)?.region ?? AIRPORT_DETAILS[code].region;
}

export function flightsBetween(from: string, to: string, date: string): Flight[] {
  const source = getFlightSource();
  if (source) return source.flightsBetween(from, to, date);

  const cheapest = legBetween(from, to, date);
  const km = distanceKm(getAirport(from), getAirport(to));
  const directMinutes = Math.round((km / CRUISE_KMH) * 60) + TAXI_MINUTES;
  const carriers = carriersFor(from, to, km);

  return PRICE_STEPS.map((step, variant) => {
    // Where the cheapest flight has a stop, paying more buys a direct one
    const isConnecting = Boolean(cheapest.via) && variant < 2;
    const minutes = isConnecting ? cheapest.minutes : directMinutes;
    const seed = `${from}${to}#${variant}`;
    const carrier = carriers[(variant + Math.floor(hashUnit(seed) * carriers.length)) % carriers.length];
    return {
      from,
      to,
      fromName: airportName(from),
      toName: airportName(to),
      date,
      variant,
      airline: AIRLINE_NAMES[carrier],
      flightNumber: `${carrier} ${100 + Math.floor(hashUnit(`${seed}number`) * 8900)}`,
      ...scheduleFlight(from, to, date, variant, minutes),
      minutes,
      directMinutes,
      via: isConnecting && cheapest.via ? [cheapest.via] : undefined,
      price: Math.round(cheapest.price * step),
    };
  });
}

/** A chosen flight, or the cheapest where the route has changed and no longer has that many. */
export function flightAt(from: string, to: string, date: string, variant: number): Flight {
  const flights = flightsBetween(from, to, date);
  return flights[variant] ?? flights[0];
}

/** Every flight that could take this one's place, itself included. */
export function alternativesTo({ from, to, date, searched = { from, to } }: Flight): Flight[] {
  return flightsBetween(searched.from, searched.to, date);
}

export function hasOtherFlights(flight: Flight): boolean {
  return alternativesTo(flight).length > 1;
}

/** The flights of a multi-city trip, which always takes the cheapest on each leg. */
export function flightsOf(trip: Trip): Flight[] {
  return trip.legs.map((leg) => flightsBetween(leg.from, leg.to, leg.date)[0]);
}

export function describeStops(flight: Flight): string {
  if (!flight.via) return "Direct";
  const cities = flight.via.map(cityOf).join(" and ");
  return flight.via.length === 1 ? `1 stop in ${cities}` : `${flight.via.length} stops in ${cities}`;
}

export function describeDayShift({ dayShift }: Flight): string {
  if (dayShift === 0) return "";
  return dayShift < 0 ? "the day before" : dayShift === 1 ? "next day" : `${dayShift} days later`;
}

function carriersFor(from: string, to: string, km: number): string[] {
  const national = [from, to].flatMap((code) => COUNTRY_CARRIERS[getAirport(code).country] ?? []);
  const able = [...new Set(national)].filter((c) => km <= MAX_LOW_COST_KM || !SHORT_HAUL_CARRIERS.has(c));
  return able.length > 0 ? able : CONNECTING_CARRIERS;
}
