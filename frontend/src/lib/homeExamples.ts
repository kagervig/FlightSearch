/** Example trips for the home page, found with the same rules as the tools they advertise. */

import { cityOf, isKnownPlace } from "./airports";
import type { Flight } from "./flights";
import { addStop, buildRoute, groupByRegion, weekendOptions, type Haul, type RoutePlan, type WeekendOption } from "./routePlan";
import { DEFAULT_NIGHTS, searchTrips, type Trip } from "./trips";

export const WEEKEND_NIGHTS = 2;
const WEEKENDS_SHOWN = 5;
const REGIONS_SHOWN = 4;
const BUDGET_CITIES = 4;
const CITIES_TO_ORDER = 3;
// The fourth is for a traveller who lives in one of the others
const ORDER_CITIES = ["FCO", "ATH", "LIS", "BUD"];

export function weekendExample(home: string, friday: string): WeekendOption[] {
  return weekendOptions(home, friday, WEEKEND_NIGHTS, "short", "price").slice(0, WEEKENDS_SHOWN);
}

function flightsHomeFrom(plan: RoutePlan): Flight[] {
  const { segments } = buildRoute({ ...plan, ending: { kind: "flight", to: plan.home, variant: 0 } });
  return segments.flatMap((s) => (s.kind === "flight" ? [s.flight] : []));
}

/** The cheapest flight to somewhere with a picture, which is somewhere a visitor is likely to know. */
function cheapestHop(plan: RoutePlan, haul: Haul, pictured: ReadonlySet<string>): Flight | undefined {
  return groupByRegion(plan, haul, "price")
    .flatMap(({ flights }) => flights.find((f) => pictured.has(f.to)) ?? [])
    .sort((a, b) => a.price - b.price)[0];
}

/** The cheapest hop each time, for as many cities as the budget covers with a flight home. */
export function budgetExample(home: string, date: string, budget: number, pictured: ReadonlySet<string>): Flight[] {
  let plan: RoutePlan = { home, date, stops: [], ending: { kind: "open" } };
  let affordable: Flight[] = [];
  for (let i = 0; i < BUDGET_CITIES; i++) {
    const next = cheapestHop(plan, "short", pictured) ?? cheapestHop(plan, "any", pictured);
    if (!next) break;
    plan = addStop(plan, { code: next.to, nights: DEFAULT_NIGHTS, arriveBy: "flight", variant: next.variant });
    const flights = flightsHomeFrom(plan);
    if (flights.reduce((sum, f) => sum + f.price, 0) <= budget) affordable = flights;
  }
  return affordable;
}

/** The cheapest place in each region, out of those with a picture. */
export function inspireExample(home: string, date: string, pictured: ReadonlySet<string>): Flight[] {
  const plan: RoutePlan = { home, date, stops: [], ending: { kind: "open" } };
  return groupByRegion(plan, "any", "price")
    .flatMap(({ flights }) => flights.find((f) => pictured.has(f.to)) ?? [])
    .slice(0, REGIONS_SHOWN);
}

/** Every order of three cities. */
export function orderExample(home: string, date: string): Trip[] {
  const stops = ORDER_CITIES.filter((code) => isKnownPlace(code) && cityOf(code) !== cityOf(home))
    .slice(0, CITIES_TO_ORDER)
    .map((code) => ({ code, nights: DEFAULT_NIGHTS }));
  return searchTrips(home, stops, date);
}
