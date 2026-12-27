"use client";

/**
 * Flat travel-poster illustration for each popular city, and for the countries around them.
 */

import { useIsNight } from "@/components/site/NightMode";
import { cn } from "@/lib/utils";
import { AFRICA_COUNTRIES } from "./scenes/africaCountries";
import { AMERICAS_CITIES } from "./scenes/americasCities";
import { ASIA_CITIES } from "./scenes/asiaCities";
import { ASIA_COUNTRIES } from "./scenes/asiaCountries";
import { EUROPE_COUNTRIES } from "./scenes/europeCountries";
import { MIDDLE_EAST_AFRICA_CITIES } from "./scenes/middleEastAfricaCities";
import { NORTH_AMERICA_COUNTRIES } from "./scenes/northAmericaCountries";
import { NORTHERN_EUROPE_CITIES } from "./scenes/northernEuropeCities";
import { OCEANIA_CITIES } from "./scenes/oceaniaCities";
import { POPULAR_CITIES } from "./scenes/popularCities";
import { LEFT, SPAN, type Scene } from "./scenes/sceneParts";
import { SOUTH_AMERICA_OCEANIA_COUNTRIES } from "./scenes/southAmericaOceaniaCountries";
import { SOUTHERN_EUROPE_CITIES } from "./scenes/southernEuropeCities";

const SCENES: Record<string, Scene> = {
  ...SOUTHERN_EUROPE_CITIES,
  ...NORTHERN_EUROPE_CITIES,
  ...MIDDLE_EAST_AFRICA_CITIES,
  ...ASIA_CITIES,
  ...AMERICAS_CITIES,
  ...OCEANIA_CITIES,
  ...EUROPE_COUNTRIES,
  ...ASIA_COUNTRIES,
  ...AFRICA_COUNTRIES,
  ...NORTH_AMERICA_COUNTRIES,
  ...SOUTH_AMERICA_OCEANIA_COUNTRIES,
  ...POPULAR_CITIES,
};

/** Every city and country illustration. */
export const SCENE_CODES = new Set(Object.keys(SCENES));

const NIGHT_WASH = "#0a1c3d";

export function CityScene({ code, className }: { code: string; className?: string }) {
  const isNight = useIsNight();
  const { sky, sun, art } = SCENES[code];
  return (
    <div
      aria-hidden="true"
      className={cn("overflow-hidden", className)}
      style={{ background: `linear-gradient(${sky[0]}, ${sky[1]} 80%)` }}
    >
      <svg viewBox="0 0 300 400" className="absolute bottom-0 left-1/2 h-full -translate-x-1/2 overflow-visible">
        <circle cx={sun.x} cy={sun.y} r={sun.r} fill={sun.fill} />
        {art}
        {isNight && <rect x={LEFT} y={-800} width={SPAN} height={1600} fill={NIGHT_WASH} opacity={0.62} />}
      </svg>
    </div>
  );
}
