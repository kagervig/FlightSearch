/** Matches typed text to cities, and says when the only match can't be picked. */

import type { SampleAirport } from "./sampleRouting";

export interface CityMatches {
  matches: SampleAirport[];
  /** A city that fits the text but is already used, so the traveller can be told why it isn't listed. */
  excluded?: SampleAirport;
}

export function findCities(query: string, airports: SampleAirport[], exclude: string[]): CityMatches {
  const needle = query.trim().toLowerCase();
  const fits = airports.filter((a) =>
    [a.city, a.code, a.country].some((text) => text.toLowerCase().includes(needle))
  );
  const matches = fits.filter((a) => !exclude.includes(a.code));
  return { matches, excluded: matches.length === 0 ? fits[0] : undefined };
}
