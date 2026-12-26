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
  /** Includes cities searched as a whole. */
  airportByCode: Map<string, NetworkAirport>;
  /** Every airport, with each city that has several also offered as one place, just ahead of its airports. */
  homes: NetworkAirport[];
  /** Cheapest first, and never empty for two of the airports above. */
  flightsBetween: (from: string, to: string, date: string) => Flight[];
}

let current: FlightSource | null = null;

export function getFlightSource(): FlightSource | null {
  return current;
}

export function setFlightSource(source: FlightSource | null) {
  current = source;
}
