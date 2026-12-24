/** Shared API response shapes used across route-builder components. */

export interface ApiAirport {
  code: string;
  name: string;
  city: string;
  /** The city, or the airport's own name where the city has several. */
  placeName: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface RouteSearchResult {
  flightNumber: string;
  origin: string;
  destination: string;
  destinationCity: string;
  price: number;
  airline: string;
  /** Empty when the source gives no times. */
  departureTime: string;
  distanceKm: number;
  durationMinutes: number;
  /** Local arrival, when the source gives it. Otherwise it is worked out from the duration. */
  arrival?: { arriveTime: string; dayShift: number };
  bookingUrl?: string;
  stops?: number;
}

export interface FlyHomeOption {
  direct: boolean;
  legs: RouteSearchResult[];
  totalPrice: number;
  totalDurationMinutes: number;
}

export interface FlyHomeResult {
  options: FlyHomeOption[];
}
