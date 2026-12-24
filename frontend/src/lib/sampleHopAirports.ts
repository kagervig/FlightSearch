/**
 * Airports only the route builder prototype offers.
 *
 * Long trips and region suggestions need far more cities than the multi-city
 * prototypes, so these are kept out of their pickers.
 */

import type { SampleAirport } from "./sampleRouting";

export const EXTRA_AIRPORTS: SampleAirport[] = [
  { code: "DUB", city: "Dublin", country: "Ireland", lat: 53.42, lng: -6.27 },
  { code: "BCN", city: "Barcelona", country: "Spain", lat: 41.3, lng: 2.08 },
  { code: "MAD", city: "Madrid", country: "Spain", lat: 40.47, lng: -3.56 },
  { code: "SVQ", city: "Seville", country: "Spain", lat: 37.42, lng: -5.89 },
  { code: "OPO", city: "Porto", country: "Portugal", lat: 41.24, lng: -8.68 },
  { code: "NAP", city: "Naples", country: "Italy", lat: 40.88, lng: 14.29 },
  { code: "VCE", city: "Venice", country: "Italy", lat: 45.5, lng: 12.35 },
  { code: "PMO", city: "Palermo", country: "Italy", lat: 38.18, lng: 13.1 },
  { code: "BER", city: "Berlin", country: "Germany", lat: 52.36, lng: 13.5 },
  { code: "MUC", city: "Munich", country: "Germany", lat: 48.35, lng: 11.79 },
  { code: "VIE", city: "Vienna", country: "Austria", lat: 48.11, lng: 16.57 },
  { code: "PRG", city: "Prague", country: "Czechia", lat: 50.1, lng: 14.26 },
  { code: "KRK", city: "Krakow", country: "Poland", lat: 50.08, lng: 19.78 },
  { code: "CPH", city: "Copenhagen", country: "Denmark", lat: 55.62, lng: 12.65 },
  { code: "ARN", city: "Stockholm", country: "Sweden", lat: 59.65, lng: 17.92 },
  { code: "OSL", city: "Oslo", country: "Norway", lat: 60.19, lng: 11.1 },
  { code: "HEL", city: "Helsinki", country: "Finland", lat: 60.32, lng: 24.96 },
  { code: "RIX", city: "Riga", country: "Latvia", lat: 56.92, lng: 23.97 },
  { code: "ZRH", city: "Zurich", country: "Switzerland", lat: 47.46, lng: 8.55 },
  { code: "SPU", city: "Split", country: "Croatia", lat: 43.54, lng: 16.3 },
  { code: "MLA", city: "Malta", country: "Malta", lat: 35.86, lng: 14.48 },
  { code: "SOF", city: "Sofia", country: "Bulgaria", lat: 42.7, lng: 23.41 },
  { code: "TUN", city: "Tunis", country: "Tunisia", lat: 36.85, lng: 10.23 },
  { code: "CAI", city: "Cairo", country: "Egypt", lat: 30.12, lng: 31.41 },
  { code: "DXB", city: "Dubai", country: "United Arab Emirates", lat: 25.25, lng: 55.36 },
  { code: "BOS", city: "Boston", country: "United States", lat: 42.36, lng: -71.01 },
  { code: "BOG", city: "Bogotá", country: "Colombia", lat: 4.7, lng: -74.15 },
  { code: "LIM", city: "Lima", country: "Peru", lat: -12.02, lng: -77.11 },
  { code: "NRT", city: "Tokyo", country: "Japan", lat: 35.77, lng: 140.39 },
  { code: "TPE", city: "Taipei", country: "Taiwan", lat: 25.08, lng: 121.23 },
  { code: "PVG", city: "Shanghai", country: "China", lat: 31.14, lng: 121.81 },
  { code: "SIN", city: "Singapore", country: "Singapore", lat: 1.36, lng: 103.99 },
  { code: "KUL", city: "Kuala Lumpur", country: "Malaysia", lat: 2.75, lng: 101.71 },
  { code: "HAN", city: "Hanoi", country: "Vietnam", lat: 21.22, lng: 105.81 },
  { code: "SGN", city: "Ho Chi Minh City", country: "Vietnam", lat: 10.82, lng: 106.65 },
  { code: "DEL", city: "Delhi", country: "India", lat: 28.56, lng: 77.1 },
  { code: "CPT", city: "Cape Town", country: "South Africa", lat: -33.97, lng: 18.6 },
  { code: "SYD", city: "Sydney", country: "Australia", lat: -33.95, lng: 151.18 },
];
