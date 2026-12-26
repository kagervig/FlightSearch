/** Picks the poster for each airport: its city's own, or else the nearest scene in its country. */

import { COUNTRY_SCENES } from "./countryScenes";
import { distanceKm, type SampleAirport } from "./sampleRouting";

const SHARED_CITY_SCENES: Record<string, string[]> = {
  LGW: ["LHR", "STN", "LTN", "LCY", "SEN"],
  CDG: ["ORY", "BVA"],
  FCO: ["CIA"],
  MXP: ["LIN", "BGY"],
  VCE: ["TSF"],
  IST: ["SAW"],
  BRU: ["CRL"],
  WAW: ["WMI"],
  HAM: ["XFW"],
  BFS: ["BHD"],
  BER: ["TXL"],
  ARN: ["BMA", "NYO"],
  JFK: ["EWR", "LGA"],
  ORD: ["MDW"],
  IAD: ["DCA"],
  DFW: ["DAL"],
  IAH: ["HOU"],
  SEA: ["BFI"],
  GIG: ["SDU"],
  GRU: ["CGH"],
  EZE: ["AEP"],
  PTY: ["PAC"],
  NBO: ["WIL"],
  TLV: ["SDV"],
  HND: ["NRT"],
  KIX: ["ITM"],
  ICN: ["GMP"],
  PEK: ["NAY"],
  PVG: ["SHA"],
  BKK: ["DMK"],
  KUL: ["SZB"],
};

const COUNTRY_ALIASES: Record<string, string> = {
  "Czech Republic": "Czechia",
  Türkiye: "Turkey",
};

const SCENE_BY_AIRPORT = new Map(
  Object.entries(SHARED_CITY_SCENES).flatMap(([scene, airports]) => airports.map((code) => [code, scene])),
);

type Place = Pick<SampleAirport, "code" | "country" | "lat" | "lng">;

/** The scene to draw, or undefined when neither the city nor the country has one. */
export function pickScene(airport: Place, drawnCities: ReadonlySet<string>): string | undefined {
  const cityScene = SCENE_BY_AIRPORT.get(airport.code) ?? airport.code;
  if (drawnCities.has(cityScene)) return cityScene;
  const scenes = COUNTRY_SCENES[COUNTRY_ALIASES[airport.country] ?? airport.country] ?? [];
  return scenes.toSorted((a, b) => distanceKm(airport, a) - distanceKm(airport, b))[0]?.scene;
}
