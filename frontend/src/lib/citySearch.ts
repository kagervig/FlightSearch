/** Matches typed text to airports, and names an airport the way a traveller would. */

import { cityOf, getAirport, listAirports, type Airport } from "./airports";

export interface CityMatches {
  matches: Airport[];
  /** An airport that fits the text but is already used, so the traveller can be told why it isn't listed. */
  excluded?: Airport;
}

const NO_MATCH = Infinity;

/** The city, or the airport's full name where the city has more than one. */
export function placeOf(code: string): string {
  return sharingCity([code]).length > 1 ? getAirport(code).name : cityOf(code);
}

/** Every airport in the same cities as these, for leaving out places already in a trip. */
export function sharingCity(codes: string[]): string[] {
  const cities = new Set(codes.map(cityOf));
  return listAirports().filter((a) => cities.has(a.city)).map((a) => a.code);
}

/** Closest matches first, with a city's airports next to each other. */
export function findCities(query: string, airports: Airport[], exclude: string[]): CityMatches {
  const needle = simplify(query.trim());
  const cityOrder = [...new Set(airports.map((a) => a.city))];
  const fits = airports
    .map((airport) => ({ airport, rank: rankMatch(airport, needle), order: cityOrder.indexOf(airport.city) }))
    .filter(({ rank }) => rank !== NO_MATCH)
    .sort((a, b) => a.rank - b.rank || a.order - b.order)
    .map(({ airport }) => airport);
  const matches = fits.filter((a) => !exclude.includes(a.code));
  return { matches, excluded: matches.length === 0 ? fits[0] : undefined };
}

function rankMatch({ code, city, country, name }: Airport, needle: string): number {
  if (needle === "") return 0;
  if (simplify(code) === needle) return 0;
  if (simplify(city).startsWith(needle)) return 1;
  const texts = [city, name, country, code].map(simplify);
  if (texts.some((text) => text.split(" ").some((word) => word.startsWith(needle)))) return 2;
  // Every word typed counts, in any order, so "rome fiumicino" finds "Rome Leonardo da Vinci–Fiumicino"
  const everything = texts.join(" ");
  return needle.split(/\s+/).every((word) => everything.includes(word)) ? 3 : NO_MATCH;
}

/** Lower case without accents, so "bogota" finds Bogotá. */
function simplify(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}
