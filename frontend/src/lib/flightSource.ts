/** Where the designs get airports and flights: the database once it has loaded, or the built-in samples when unset. */

import type { Region } from "./sampleAirportDetails";
import type { Flight } from "./sampleFlights";
import type { SampleAirport } from "./sampleRouting";

export interface NetworkAirport extends SampleAirport {
  name: string;
  region: Region;
}

export interface FlightSource {
  /** Busiest first. Any of these can be reached from any other. */
  airports: NetworkAirport[];
  airportByCode: Map<string, NetworkAirport>;
  /** Cheapest first, and never empty for two of the airports above. */
  flightsBetween: (from: string, to: string, date: string) => Flight[];
  currencySymbol: string;
}

let current: FlightSource | null = null;

export function getFlightSource(): FlightSource | null {
  return current;
}

export function setFlightSource(source: FlightSource | null) {
  current = source;
}
