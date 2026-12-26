/**
 * Trip rules for the route builder prototype: where the traveller is, which
 * day they leave, and what they can book next.
 *
 * Nothing about getting home is priced until a flight home is chosen, because
 * its date depends on how long the traveller stays in the last city.
 */

import { cityOf, formatDay, formatFare, listAirports, shiftIsoDate, type Trip } from "./sampleRouting";
import {
  SHORT_HAUL_MINUTES,
  describeDayShift,
  describeStops,
  flightAt,
  flightsBetween,
  flightsOf,
  regionOf,
  type Flight,
} from "./sampleFlights";
import type { Region } from "./sampleAirportDetails";
import { formatDuration } from "./utils";

export type Haul = "any" | "short" | "long";
export type SortBy = "price" | "duration";

export interface PlannedStop {
  code: string;
  nights: number;
  /** Overland means the traveller gets there on their own, as in an open-jaw trip. */
  arriveBy: "flight" | "overland";
  variant: number;
  /** Days an overland journey takes before the first night. */
  travelDays?: number;
}

export type Ending =
  | { kind: "open" }
  | { kind: "oneWay" }
  | { kind: "flight"; to: string; variant: number };

export interface RoutePlan {
  home: string;
  date: string;
  stops: PlannedStop[];
  ending: Ending;
}

export type Segment =
  | { kind: "flight"; flight: Flight }
  | { kind: "overland"; from: string; to: string; date: string };

export interface Route {
  segments: Segment[];
  price: number;
  nights: number;
  /** Where the traveller is once every stop is done, and the day they leave it. */
  origin: string;
  leaveDate: string;
}

export interface WeekendOption {
  out: Flight;
  back: Flight;
  price: number;
}

export interface RegionGroup {
  title: string;
  flights: Flight[];
}

export const LIST_SIZE = 20;
const MAX_DETOUR_MINUTES = 480;
export const MAX_ROUTE_STOPS = 10;
export const MAX_ROUTE_NIGHTS = 90;

export function addStop(plan: RoutePlan, stop: PlannedStop): RoutePlan {
  const isVisited = [plan.home, ...plan.stops.map((s) => s.code)].some((code) => cityOf(code) === cityOf(stop.code));
  if (isVisited || plan.stops.length >= MAX_ROUTE_STOPS) return plan;
  return { ...plan, stops: [...plan.stops, stop] };
}

export function updateStop(plan: RoutePlan, index: number, patch: Partial<PlannedStop>): RoutePlan {
  return { ...plan, stops: plan.stops.map((s, i) => (i === index ? { ...s, ...patch } : s)) };
}

export function removeStop(plan: RoutePlan, index: number): RoutePlan {
  const stops = plan.stops
    // The overland leg started in the city being removed, so it has to become a flight
    .map((s, i) => (i === index + 1 ? { ...s, arriveBy: "flight" as const } : s))
    .filter((_, i) => i !== index);
  return { ...plan, stops, ending: stops.length === 0 ? { kind: "open" } : plan.ending };
}

/** The same trip from another home, on the cheapest flights to and from it. */
export function changeHome(plan: RoutePlan, home: string): RoutePlan {
  const index = plan.stops.findIndex((s) => cityOf(s.code) === cityOf(home));
  const { stops, ending } = index === -1 ? plan : removeStop(plan, index);
  const endsAtHome = ending.kind === "flight" && ending.to === plan.home;
  return {
    ...plan,
    home,
    stops: stops.map((s, i) => (i === 0 ? { ...s, variant: 0 } : s)),
    ending: endsAtHome ? { kind: "flight", to: home, variant: 0 } : ending,
  };
}

export function buildRoute({ home, date, stops, ending }: RoutePlan): Route {
  const segments: Segment[] = [];
  let origin = home;
  let leaveDate = date;

  for (const stop of stops) {
    let arrivalDate = leaveDate;
    if (stop.arriveBy === "overland") {
      segments.push({ kind: "overland", from: origin, to: stop.code, date: leaveDate });
      arrivalDate = shiftIsoDate(leaveDate, stop.travelDays ?? 0);
    } else {
      const flight = flightAt(origin, stop.code, leaveDate, stop.variant);
      segments.push({ kind: "flight", flight });
      arrivalDate = flight.arrivalDate;
    }
    origin = stop.code;
    leaveDate = shiftIsoDate(arrivalDate, stop.nights);
  }
  if (ending.kind === "flight" && stops.length > 0) {
    segments.push({ kind: "flight", flight: flightAt(origin, ending.to, leaveDate, ending.variant) });
  }

  return {
    segments,
    price: segments.reduce((sum, s) => sum + (s.kind === "flight" ? s.flight.price : 0), 0),
    nights: stops.reduce((sum, s) => sum + s.nights, 0),
    origin,
    leaveDate,
  };
}

/** The twenty cheapest flights out, one per city, in the order asked for. */
export function onwardOptions(plan: RoutePlan, haul: Haul, sortBy: SortBy): Flight[] {
  return cheapestPerCity(plan, haul).slice(0, LIST_SIZE).sort(comparing(sortBy));
}

/** Every region with a flight on the day, the traveller's own region first. */
export function groupByRegion(plan: RoutePlan, haul: Haul, sortBy: SortBy): RegionGroup[] {
  const ownRegion = regionOf(buildRoute(plan).origin);
  const byRegion = new Map<Region, Flight[]>();
  for (const flight of cheapestPerCity(plan, haul)) {
    const region = regionOf(flight.to);
    byRegion.set(region, [...(byRegion.get(region) ?? []), flight]);
  }
  return [...byRegion]
    .sort(([a], [b]) => Number(b === ownRegion) - Number(a === ownRegion))
    .map(([region, flights]) => ({ title: titleFor(ownRegion, region), flights: flights.sort(comparing(sortBy)) }));
}

/** Return trips on fixed dates, so both fares are for the days the traveller will fly. */
export function weekendOptions(home: string, date: string, nights: number, haul: Haul, sortBy: SortBy): WeekendOption[] {
  const plan: RoutePlan = { home, date, stops: [], ending: { kind: "open" } };
  const rank = comparing(sortBy);
  return cheapestPerCity(plan, haul)
    // Landing a day late would eat into the stay
    .filter((out) => out.dayShift === 0)
    .flatMap((out) => {
      const back = flightsBetween(out.to, home, shiftIsoDate(date, nights)).find((f) => isWithinHaul(f, haul));
      return back ? [{ out, back, price: out.price + back.price }] : [];
    })
    .sort((a, b) => a.price - b.price)
    .slice(0, LIST_SIZE)
    .sort((a, b) => (sortBy === "price" ? a.price - b.price : rank(a.out, b.out)));
}

export function describeSegment(segment: Segment): string {
  if (segment.kind === "overland") {
    const { from, to, date } = segment;
    return `${formatDay(date, { weekday: "short" })}  ${cityOf(from)} to ${cityOf(to)} overland, not included`;
  }
  const { flight: f } = segment;
  const shift = describeDayShift(f);
  return (
    `${formatDay(f.date, { weekday: "short" })}  ${f.fromName} (${f.from}) ${f.departureTime} to ` +
    `${f.toName} (${f.to}) ${f.arriveTime}${shift && ` ${shift}`}, ${f.airline} ${f.flightNumber}, ` +
    `${formatDuration(f.minutes)}, ${describeStops(f)}, ${formatFare(f.price)}`
  );
}

/** Says which later flights an edit changed, so a new total never appears unexplained. */
export function describeChange(before: RoutePlan, after: RoutePlan): string | null {
  const [was, is] = [buildRoute(before), buildRoute(after)];
  const previous = new Map<string, Segment>(
    was.segments.map((s) => [s.kind === "flight" ? s.flight.to : s.to, s])
  );
  const changes: string[] = [];
  let hasMoved = false;

  for (const segment of is.segments) {
    if (segment.kind === "overland") continue;
    const { from, to, date } = segment.flight;
    const old = previous.get(to);
    if (old?.kind === "overland") changes.push(`You now fly to ${cityOf(to)} from ${cityOf(from)}.`);
    else if (old && cityOf(old.flight.from) !== cityOf(from)) changes.push(`Your flight to ${cityOf(to)} now leaves from ${cityOf(from)}.`);
    else if (old && old.flight.date !== date) hasMoved = true;
  }
  if (hasMoved) changes.push("Later flights moved to new dates.");
  if (changes.length === 0) return null;
  return `${changes.join(" ")} Total ${formatFare(is.price)}, was ${formatFare(was.price)}.`;
}

export function toRouteText(plan: RoutePlan): string {
  const { segments, price } = buildRoute(plan);
  return toText(segments, price);
}

export function toTripText(trip: Trip): string {
  return toText(flightsOf(trip).map((flight) => ({ kind: "flight", flight })), trip.price);
}

function toText(segments: Segment[], price: number): string {
  return [...segments.map(describeSegment), `Total ${formatFare(price)}`].join("\n");
}

function cheapestPerCity(plan: RoutePlan, haul: Haul): Flight[] {
  const { origin, leaveDate } = buildRoute({ ...plan, ending: { kind: "open" } });
  const seen = new Set([plan.home, ...plan.stops.map((s) => s.code)].map(cityOf));
  return listAirports()
    .filter((a) => !seen.has(a.city))
    .flatMap((a) => flightsBetween(origin, a.code, leaveDate).find((f) => isWithinHaul(f, haul) && isEasyToReach(f)) ?? [])
    .sort(comparing("price"))
    // A city's other airports come after its cheapest one, so only the first is kept
    .filter(({ to }) => {
      const isFirst = !seen.has(cityOf(to));
      seen.add(cityOf(to));
      return isFirst;
    });
}

/** A cheap fare isn't worth suggesting when it takes two changes or most of a day longer than flying direct. */
function isEasyToReach({ via, minutes, directMinutes }: Flight): boolean {
  return !via || (via.length === 1 && minutes - directMinutes <= MAX_DETOUR_MINUTES);
}

function isWithinHaul(flight: Flight, haul: Haul): boolean {
  if (haul === "short") return flight.minutes < SHORT_HAUL_MINUTES;
  return haul === "any" || flight.directMinutes >= SHORT_HAUL_MINUTES;
}

function comparing(sortBy: SortBy): (a: Flight, b: Flight) => number {
  return sortBy === "price"
    ? (a, b) => a.price - b.price || a.minutes - b.minutes
    : (a, b) => a.minutes - b.minutes || a.price - b.price;
}

function titleFor(from: Region, to: Region): string {
  const ends = new Set([from, to]);
  return ends.has("Europe") && ends.has("North America") ? "Transatlantic" : to;
}
