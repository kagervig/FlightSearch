/**
 * Trip rules for the route builder: where the traveller is, which
 * day they leave, and what they can book next.
 *
 * Nothing about getting home is priced until a flight home is chosen, because
 * its date depends on how long the traveller stays in the last city.
 */

import { cityOf, getAirport, isKnownPlace, listAirports, type Region } from "./airports";
import { formatMoney } from "./currency";
import { formatDay, shiftIsoDate } from "./dates";
import { comparing, describeFlight, flightAt, flightsBetween, stopsOn, type Flight, type SortBy } from "./flights";
import { getFlightSource, type ReturnTrip } from "./flightSource";
import type { Leg } from "./liveFares";

export type Haul = "any" | "short" | "long";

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

export type WeekendOption = ReturnTrip;

export interface RegionGroup {
  title: string;
  flights: Flight[];
}

export const LIST_SIZE = 20;
export const SHORT_HAUL_MINUTES = 240;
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
    // The next leg now starts in another city, so it has to be a flight, and the one picked before no longer applies
    .map((s, i) => (i === index + 1 ? { ...s, arriveBy: "flight" as const, variant: 0 } : s))
    .filter((_, i) => i !== index);
  if (stops.length === 0) return { ...plan, stops, ending: { kind: "open" } };
  const isLast = index === plan.stops.length - 1;
  const ending = isLast && plan.ending.kind === "flight" ? { ...plan.ending, variant: 0 } : plan.ending;
  return { ...plan, stops, ending };
}

/** Whether every place in the plan can still be searched. The flights may have changed since it was saved. */
export function hasKnownPlaces({ home, stops, ending }: RoutePlan): boolean {
  const codes = [home, ...stops.map((s) => s.code), ...(ending.kind === "flight" ? [ending.to] : [])];
  return codes.every(isKnownPlace);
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
  const ownRegion = getAirport(buildRoute(plan).origin).region;
  const byRegion = new Map<Region, Flight[]>();
  for (const flight of cheapestPerCity(plan, haul)) {
    const region = getAirport(flight.to).region;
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
  const returnDate = shiftIsoDate(date, nights);
  const { live } = getFlightSource();
  const options = live
    ? (live.returnsFrom(home, date, returnDate) ?? []).filter(({ out }) => cityOf(out.to) !== cityOf(home) && isWithinHaul(out, haul))
    : cheapestPerCity(plan, haul)
        // Landing a day late would eat into the stay
        .filter((out) => out.dayShift === 0)
        .flatMap((out) => {
          const back = flightsBetween(out.to, home, returnDate).find((f) => isWithinHaul(f, haul));
          return back ? [{ out, back, price: out.price + back.price }] : [];
        });
  return options
    .sort((a, b) => a.price - b.price)
    .slice(0, LIST_SIZE)
    .sort((a, b) => (sortBy === "price" ? a.price - b.price : rank(a.out, b.out)));
}

function describeSegment(segment: Segment): string {
  if (segment.kind === "overland") {
    const { from, to, date } = segment;
    return `${formatDay(date, { weekday: "short" })}  ${cityOf(from)} to ${cityOf(to)} overland, not included`;
  }
  return describeFlight(segment.flight);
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
  return [...changes, ...describeTotals(is.price, was.price)].join(" ");
}

/** Left out with live prices on, because the new flights haven't been priced yet. */
export function describeTotals(is: number, was: number): string[] {
  return getFlightSource().live ? [] : [`Total ${formatMoney(is)}, was ${formatMoney(was)}.`];
}

/**
 * The live searches the trip is waiting for. A flight's date depends on when the one before it lands, so nothing
 * after the first unpriced flight is included yet.
 */
export function legsToPrice(plan: RoutePlan, pending: PlannedStop | null): Leg[] {
  const { live } = getFlightSource();
  if (!live) return [];
  const { segments, origin, leaveDate } = buildRoute(plan);
  const codes = [plan.home, ...plan.stops.map((s) => s.code), ...(plan.ending.kind === "flight" ? [plan.ending.to] : [])];
  const isUnpriced = (leg: Leg) => live.statusOf(leg) === "unsearched";
  const booked = segments.flatMap((s, i) => (s.kind === "flight" ? [live.legFor(codes[i], codes[i + 1], s.flight.date)] : []));
  const first = booked.find(isUnpriced);
  if (first) return [first];
  const next: Leg[] = [];
  if (pending?.arriveBy === "flight") next.push(live.legFor(origin, pending.code, leaveDate));
  else if (!pending && plan.ending.kind === "open" && plan.stops.length > 0) next.push(live.legFor(origin, plan.home, leaveDate));
  return next.filter(isUnpriced);
}

export function toRouteText(plan: RoutePlan): string {
  const { segments, price } = buildRoute(plan);
  return [...segments.map(describeSegment), `Total ${formatMoney(price)}`].join("\n");
}

function cheapestPerCity(plan: RoutePlan, haul: Haul): Flight[] {
  const { origin, leaveDate } = buildRoute({ ...plan, ending: { kind: "open" } });
  const seen = new Set([plan.home, ...plan.stops.map((s) => s.code)].map(cityOf));
  const isSuitable = (flight: Flight) => isWithinHaul(flight, haul) && isEasyToReach(flight);
  const { live } = getFlightSource();
  const flights = live
    ? (live.flightsFrom(origin, leaveDate) ?? []).filter((f) => !seen.has(cityOf(f.to)) && isSuitable(f))
    : listAirports()
        .filter((a) => !seen.has(a.city))
        .flatMap((a) => flightsBetween(origin, a.code, leaveDate).find(isSuitable) ?? []);
  return flights
    .sort(comparing("price"))
    // A city's other airports come after its cheapest one, so only the first is kept
    .filter(({ to }) => {
      const isFirst = !seen.has(cityOf(to));
      seen.add(cityOf(to));
      return isFirst;
    });
}

/** A cheap fare isn't worth suggesting when it takes two changes or most of a day longer than flying direct. */
function isEasyToReach(flight: Flight): boolean {
  const stops = stopsOn(flight);
  return stops === 0 || (stops === 1 && flight.minutes - flight.directMinutes <= MAX_DETOUR_MINUTES);
}

function isWithinHaul(flight: Flight, haul: Haul): boolean {
  if (haul === "short") return flight.minutes < SHORT_HAUL_MINUTES;
  return haul === "any" || flight.directMinutes >= SHORT_HAUL_MINUTES;
}

function titleFor(from: Region, to: Region): string {
  const ends = new Set([from, to]);
  return ends.has("Europe") && ends.has("North America") ? "Transatlantic" : to;
}
