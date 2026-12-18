/** Shared API response shapes used across route-builder components. */

export interface ApiAirport {
  code: string;
  name: string;
  city: string;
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
  departureTime: string;
  distanceKm: number;
  durationMinutes: number;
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
