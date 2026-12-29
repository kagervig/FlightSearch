/** Finds the flights on a route and puts one into words. */

import { cityOf, isKnownPlace } from "./airports";
import { formatMoney } from "./currency";
import { formatDay } from "./dates";
import { getFlightSource, type Flight } from "./flightSource";
import { formatDuration } from "./utils";

export type { Flight };
export type SortBy = "price" | "duration";

export function flightsBetween(from: string, to: string, date: string): Flight[] {
  return getFlightSource().flightsBetween(from, to, date);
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

/** Sorts by fare or by time, using the other to settle a tie. */
export function comparing(sortBy: SortBy): (a: { price: number; minutes: number }, b: { price: number; minutes: number }) => number {
  return sortBy === "price"
    ? (a, b) => a.price - b.price || a.minutes - b.minutes
    : (a, b) => a.minutes - b.minutes || a.price - b.price;
}

export function stopsOn({ via, stopCount = 0 }: Flight): number {
  return via?.length ?? stopCount;
}

export function countStops(flight: Flight): string {
  const count = stopsOn(flight);
  if (count === 0) return "Direct";
  return `${count} ${count === 1 ? "stop" : "stops"}`;
}

export function describeStops(flight: Flight): string {
  if (!flight.via) return countStops(flight);
  // Live flights can change planes at airports that aren't among the stored ones
  const cities = flight.via.map((code) => (isKnownPlace(code) ? cityOf(code) : code)).join(" and ");
  return `${countStops(flight)} in ${cities}`;
}

export function describeDayShift({ dayShift }: Flight): string {
  if (dayShift === 0) return "";
  return dayShift < 0 ? "the day before" : dayShift === 1 ? "next day" : `${dayShift} days later`;
}

/** One line with everything needed to find the flight again. */
export function describeFlight(flight: Flight): string {
  const shift = describeDayShift(flight);
  return (
    `${formatDay(flight.date, { weekday: "short" })}  ${flight.fromName} (${flight.from}) ${flight.departureTime} to ` +
    `${flight.toName} (${flight.to}) ${flight.arriveTime}${shift && ` ${shift}`}, ${flight.airline} ${flight.flightNumber}, ` +
    `${formatDuration(flight.minutes)}, ${describeStops(flight)}, ${formatMoney(flight.price)}${flight.isStored ? " (not a live price)" : ""}`
  );
}
