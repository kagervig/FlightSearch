/**
 * Invented flights for tests: several per route and day, always the same for the same inputs, so a test can use
 * any of the sample airports without listing flights itself.
 */

import { distanceKm, type Airport } from "../airports";
import { formatClock, shiftIsoDate } from "../dates";
import type { Flight, FlightSource } from "../flightSource";
import { hashUnit } from "../utils";
import { AIRLINE_NAMES } from "./airlineNames";
import { AIRPORT_DETAILS, COUNTRY_CARRIERS } from "./sampleAirportDetails";
import { SAMPLE_AIRPORTS } from "./sampleAirports";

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
const FIRST_DEPARTURE_MINUTES = 360;
const DEPARTURE_WINDOW_MINUTES = 930;
const DEPARTURE_STEP_MINUTES = 5;
const PRICE_STEPS = [1, 1.14, 1.35, 1.7];
const SHORT_HAUL_CARRIERS = new Set(["FR", "U2", "VY", "PC"]);
const MAX_LOW_COST_KM = 4000;
const CONNECTING_CARRIERS = ["TK", "EK", "QR"];

const AIRPORT_BY_CODE = new Map(SAMPLE_AIRPORTS.map((a) => [a.code, a]));

function getAirport(code: string): Airport {
  return AIRPORT_BY_CODE.get(code)!;
}

/** Local departure and arrival for one of the day's flights on a route. */
function scheduleFlight(from: string, to: string, date: string, variant: number, minutes: number) {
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

function cheapestBetween(from: string, to: string, date: string) {
  const km = distanceKm(getAirport(from), getAirport(to));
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
  return { price, minutes, via };
}

function flightsBetween(from: string, to: string, date: string): Flight[] {
  const cheapest = cheapestBetween(from, to, date);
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
      fromName: getAirport(from).name,
      toName: getAirport(to).name,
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

function carriersFor(from: string, to: string, km: number): string[] {
  const national = [from, to].flatMap((code) => COUNTRY_CARRIERS[getAirport(code).country] ?? []);
  const able = [...new Set(national)].filter((c) => km <= MAX_LOW_COST_KM || !SHORT_HAUL_CARRIERS.has(c));
  return able.length > 0 ? able : CONNECTING_CARRIERS;
}

function findHub(from: string, to: string): string | undefined {
  if (hashUnit(`${from}${to}via`) >= ONE_STOP_SHARE) return undefined;
  const { lng } = getAirport(from);
  const hub = lng < -30 ? HUB_BY_REGION.americas : lng > 60 ? HUB_BY_REGION.asia : HUB_BY_REGION.europe;
  return hub === from || hub === to ? undefined : hub;
}

export const SAMPLE_FLIGHTS: FlightSource = {
  airports: SAMPLE_AIRPORTS,
  airportByCode: AIRPORT_BY_CODE,
  homes: SAMPLE_AIRPORTS,
  flightsBetween,
};
