/** Which part of the world, and which city, the database's airports belong to. */

import type { Region } from "./sampleAirportDetails";

const COUNTRIES: Record<Region, string[]> = {
  Europe: [
    "Austria", "Belgium", "Bulgaria", "Croatia", "Cyprus", "Czech Republic", "Denmark", "Estonia", "Finland", "France",
    "Germany", "Greece", "Hungary", "Iceland", "Ireland", "Italy", "Jersey", "Kosovo", "Lithuania", "Luxembourg",
    "Malta", "Netherlands", "Norway", "Poland", "Portugal", "Romania", "Serbia", "Slovakia", "Slovenia", "Spain",
    "Sweden", "Switzerland", "Turkey", "United Kingdom",
  ],
  "Africa and the Middle East": [
    "Bahrain", "Botswana", "Cameroon", "Egypt", "Ethiopia", "Israel", "Jordan", "Kenya", "Madagascar", "Morocco",
    "Qatar", "Saudi Arabia", "Seychelles", "South Africa", "South Sudan", "United Arab Emirates",
  ],
  "North America": ["Canada", "United States"],
  "Latin America": [
    "Argentina", "Aruba", "Bolivia", "Brazil", "Chile", "Colombia", "Costa Rica", "Dominica", "Dominican Republic",
    "Ecuador", "El Salvador", "Guatemala", "Jamaica", "Mexico", "Panama", "Peru", "Virgin Islands",
  ],
  "East Asia": ["China", "Hong Kong", "Japan", "Macau", "South Korea", "Taiwan"],
  "Southeast Asia": ["Cambodia", "Indonesia", "Malaysia", "Philippines", "Singapore", "Thailand", "Vietnam"],
  "South Asia": ["India", "Sri Lanka"],
  Australia: ["Australia", "New Zealand"],
};

/** Airports filed under a nearby town that travellers count as the city's own. */
export const CITY_SERVED: Record<string, string> = {
  BGY: "Milan",
  BVA: "Paris",
  CRL: "Brussels",
  DFW: "Dallas",
  EWR: "New York",
  MXP: "Milan",
  SEN: "London",
  TSF: "Venice",
  YTZ: "Toronto",
};

const REGION_BY_COUNTRY = new Map(
  (Object.entries(COUNTRIES) as [Region, string[]][]).flatMap(([region, countries]) =>
    countries.map((country) => [country, region] as const)
  )
);

// A time zone's first part places a country that joins the database before it is listed here
const REGION_BY_ZONE: Record<string, Region> = {
  Africa: "Africa and the Middle East",
  America: "Latin America",
  Asia: "East Asia",
  Australia: "Australia",
  Pacific: "Australia",
};

export function regionOfCountry(country: string, timezone: string | null): Region {
  return REGION_BY_COUNTRY.get(country) ?? REGION_BY_ZONE[timezone?.split("/")[0] ?? ""] ?? "Europe";
}
