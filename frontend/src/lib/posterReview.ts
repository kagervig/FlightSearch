/** Lists each poster drawing with the place it shows and the airports it is for, for the review page. */

import { COUNTRY_SCENES } from "./countryScenes";
import { pickScene } from "./posterScenes";
import type { Coordinates } from "./sampleRouting";

export interface ReviewAirport extends Coordinates {
  code: string;
  name: string;
  city: string;
  country: string;
}

export interface ReviewItem {
  scene: string;
  title: string;
  country: string;
  airports: ReviewAirport[];
}

export type ReviewStatus = "approved" | "redesign";

export interface PosterDecision {
  status: ReviewStatus;
  note: string;
}

export type PosterDecisions = Record<string, PosterDecision>;

const AIRPORT_CODE = /^[A-Z]{3}$/;
const SHORT_PREFIXES = ["usa", "uk", "uae", "saudi", "korea", "czech", "caribbean"];

function countryOf(scene: string): string {
  return Object.keys(COUNTRY_SCENES)
    .filter((country) => COUNTRY_SCENES[country].some((entry) => entry.scene === scene))
    .join(" and ");
}

function describeScene(scene: string): string {
  const countryPrefixes = Object.keys(COUNTRY_SCENES).map((country) => country.toLowerCase().replaceAll(" ", "-"));
  const prefix = [...SHORT_PREFIXES, ...countryPrefixes].find((start) => scene.startsWith(`${start}-`));
  const words = (prefix ? scene.slice(prefix.length + 1) : scene).replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function listReviewItems(drawnScenes: ReadonlySet<string>, airports: ReviewAirport[]): ReviewItem[] {
  const airportsByScene = new Map<string, ReviewAirport[]>();
  for (const airport of airports) {
    const scene = pickScene(airport, drawnScenes);
    if (scene) airportsByScene.set(scene, [...(airportsByScene.get(scene) ?? []), airport]);
  }

  return [...drawnScenes]
    .map((scene) => {
      const sceneAirports = airportsByScene.get(scene) ?? [];
      if (!AIRPORT_CODE.test(scene)) {
        return { scene, title: describeScene(scene), country: countryOf(scene), airports: sceneAirports };
      }
      const cityAirport = airports.find(({ code }) => code === scene) ?? sceneAirports[0];
      return {
        scene,
        title: cityAirport?.city ?? scene,
        country: cityAirport?.country ?? countryOf(scene),
        airports: sceneAirports,
      };
    })
    .sort((a, b) => a.country.localeCompare(b.country) || a.title.localeCompare(b.title));
}
