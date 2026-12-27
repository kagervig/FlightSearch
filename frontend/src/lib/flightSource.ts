/** The airports and flights every search reads. They are loaded once, then searched without further requests. */

import type { Airport } from "./airports";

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

export interface FlightSource {
  /** Busiest first. Any of these can be reached from any other. */
  airports: Airport[];
  /** Includes cities searched as a whole. */
  airportByCode: Map<string, Airport>;
  /** Every airport, with each city that has several also offered as one place, just ahead of its airports. */
  homes: Airport[];
  /** Cheapest first, and never empty for two of the airports above. */
  flightsBetween: (from: string, to: string, date: string) => Flight[];
}

let current: FlightSource | null = null;

export function getFlightSource(): FlightSource {
  if (!current) throw new Error("Flights were read before they were loaded");
  return current;
}

export function setFlightSource(source: FlightSource) {
  current = source;
}
