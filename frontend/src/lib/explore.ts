/** Reads SerpAPI's answer to "where can I fly from here?", where one paid search covers dozens of cities. */

export interface ExploreFare {
  to: string;
  airline: string;
  minutes: number;
  stops: number;
  /** US dollars. For a return trip it covers both flights. */
  price: number;
}

export interface ExploreResponse {
  destinations?: {
    destination_airport?: { code?: string };
    flight_price?: number;
    flight_duration?: number;
    airline?: string;
    number_of_stops?: number;
  }[];
}

/** Leaves out the places listed as ideas only, which have no airport or fare. */
export function toExploreFares({ destinations = [] }: ExploreResponse): ExploreFare[] {
  return destinations
    .flatMap(({ destination_airport, flight_price, flight_duration, airline = "", number_of_stops = 0 }) => {
      const to = destination_airport?.code;
      if (!to || !flight_price || !flight_duration) return [];
      return { to, airline, minutes: flight_duration, stops: number_of_stops, price: flight_price };
    })
    .sort((a, b) => a.price - b.price);
}
