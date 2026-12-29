/**
 * Searches the database's flights in the browser. Where nobody flies direct it
 * joins flights together, leaving time to change planes.
 */

import { directMinutesBetween, type Airport } from "./airports";
import { fareOn } from "./dateFares";
import { formatClock, shiftIsoDate } from "./dates";
import type { Flight, FlightSource } from "./flightSource";
import { CITY_SERVED, regionOfCountry } from "./regions";

interface AirportEntry {
  code: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string | null;
  utcOffset: number;
}

/** Origin, destination and airline are positions in the lists; departure is minutes after midnight, local time. */
type FlightRow = [
  origin: number, destination: number, airline: number, flightNumber: string, departs: number, minutes: number, price: number,
];

export interface FlightNetworkData {
  airports: AirportEntry[];
  airlines: string[];
  flights: FlightRow[];
}

/** One plane from the timetable. */
interface Plane {
  airline: string;
  flightNumber: string;
  departs: number;
  minutes: number;
  /** For a quiet day. The date adds to it. */
  price: number;
}

interface Journey {
  planes: Plane[];
  via: string[];
  price: number;
  minutes: number;
  longestWait: number;
}

/** A plane caught after a change. */
interface Connection {
  plane: Plane;
  wait: number;
  fare: number;
}

/** Planes by origin, then destination, cheapest first on a quiet day. */
type Timetable = Map<string, Map<string, Plane[]>>;

const MIN_CONNECTION_MINUTES = 120;
const MAX_COMFORTABLE_WAIT_MINUTES = 720;
const MAX_CONNECTING_OPTIONS = 5;
const MINUTES_PER_DAY = 1440;
// Outweighs any fare, so a route has as few stops as it can and only then the lowest price
const STOP_COST = 1_000_000;

export function createFlightNetwork(data: FlightNetworkData): FlightSource {
  const timetable = toTimetable(data);
  const entries = new Map(data.airports.map((a) => [a.code, a]));
  const airports = toAirports(data.airports, timetable);
  const homes = withWholeCities(airports);
  const airportByCode = new Map(homes.map((a) => [a.code, a]));
  const flightCache = new Map<string, Flight[]>();
  const routeCache = new Map<string, Map<string, string>>();
  const fareCache = new Map<string, Map<Plane, number>>();

  function clockOffset(code: string, date: string): number {
    const { timezone, utcOffset } = entries.get(code)!;
    return timezone ? zoneOffset(timezone, date) : utcOffset * 60;
  }

  /** Remembered, because the same plane out is priced again for everywhere it connects to. */
  function fareFor(plane: Plane, from: string, to: string, date: string): number {
    let fares = fareCache.get(date);
    if (!fares) fareCache.set(date, (fares = new Map()));
    let fare = fares.get(plane);
    if (fare === undefined) {
      fare = fareOn(plane.price, plane.flightNumber, entries.get(from)!, entries.get(to)!, date);
      fares.set(plane, fare);
    }
    return fare;
  }

  /** The cheapest plane after a change, passing over long waits unless there is nothing sooner. */
  function nextPlane(from: string, to: string, landed: number, date: string): Connection {
    const earliest = landed + MIN_CONNECTION_MINUTES;
    let best: Connection | null = null;
    let isBestLong = false;
    for (const plane of planesBetween(timetable, from, to)) {
      // The date only ever adds to a fare, so once a quiet-day fare is no lower, none of the planes after it can be either
      if (best && !isBestLong && plane.price >= best.fare) break;
      const untilDeparture = (((plane.departs - earliest) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
      const wait = MIN_CONNECTION_MINUTES + untilDeparture;
      const isLong = wait > MAX_COMFORTABLE_WAIT_MINUTES;
      if (isLong && best && (!isBestLong || plane.price >= best.fare)) continue;
      // A change can run past midnight, and the plane costs what it does on the day it leaves
      const daysLater = Math.floor((earliest + untilDeparture) / MINUTES_PER_DAY);
      const fare = fareFor(plane, from, to, daysLater === 0 ? date : shiftIsoDate(date, daysLater));
      if (!best || (isBestLong && !isLong) || fare < best.fare) {
        best = { plane, wait, fare };
        isBestLong = isLong;
      }
    }
    return best!;
  }

  /** The cheapest way to fly these airports in turn, for each plane that leaves the first. */
  function connect(codes: string[], date: string): Journey[] {
    return planesBetween(timetable, codes[0], codes[1]).map((first) => {
      const journey: Journey = {
        planes: [first], via: codes.slice(1, -1), price: fareFor(first, codes[0], codes[1], date), minutes: first.minutes, longestWait: 0,
      };
      let landed = first.departs + first.minutes + clockOffset(codes[1], date) - clockOffset(codes[0], date);
      for (let i = 1; i < codes.length - 1; i++) {
        const { plane, wait, fare } = nextPlane(codes[i], codes[i + 1], landed, date);
        journey.planes.push(plane);
        journey.price += fare;
        journey.minutes += wait + plane.minutes;
        journey.longestWait = Math.max(journey.longestWait, wait);
        landed += wait + plane.minutes + clockOffset(codes[i + 1], date) - clockOffset(codes[i], date);
      }
      return journey;
    });
  }

  function findJourneys(from: string, to: string, date: string): Journey[] {
    const direct = connect([from, to], date).sort(byPrice);
    if (direct.length > 0) return direct;
    const hubs = [...(timetable.get(from)?.keys() ?? [])].filter((hub) => timetable.get(hub)?.has(to));
    if (hubs.length > 0) {
      // One option for each place to change planes
      const options = hubs.map((hub) => connect([from, hub, to], date).sort(byComfortThenPrice)[0]);
      const comfortable = options.filter((o) => o.longestWait <= MAX_COMFORTABLE_WAIT_MINUTES);
      return (comfortable.length > 0 ? comfortable : options).sort(byPrice).slice(0, MAX_CONNECTING_OPTIONS);
    }
    const codes = routeWithFewestStops(from, to);
    return codes ? connect(codes, date).sort(byComfortThenPrice).slice(0, 1) : [];
  }

  function routeWithFewestStops(from: string, to: string): string[] | null {
    let previous = routeCache.get(from);
    if (!previous) {
      previous = findRoutesFrom(timetable, from);
      routeCache.set(from, previous);
    }
    const codes = [to];
    while (codes[0] !== from) {
      const before = previous.get(codes[0]);
      if (!before) return null;
      codes.unshift(before);
    }
    return codes;
  }

  function flightsBetween(from: string, to: string, date: string): Flight[] {
    const key = `${from}${to}${date}`;
    const cached = flightCache.get(key);
    if (cached) return cached;
    const [origin, destination] = [airportByCode.get(from), airportByCode.get(to)];
    if (!origin || !destination || from === to) return [];
    if (origin.airports || destination.airports) {
      const flights = flightsBetweenCities(origin, destination, date);
      flightCache.set(key, flights);
      return flights;
    }

    const flights = findJourneys(from, to, date).map((journey, variant): Flight => {
      const departs = journey.planes[0].departs;
      const lands = departs + journey.minutes + clockOffset(to, date) - clockOffset(from, date);
      const dayShift = Math.floor(lands / MINUTES_PER_DAY);
      return {
        from,
        to,
        fromName: origin.name,
        toName: destination.name,
        date,
        variant,
        airline: [...new Set(journey.planes.map((p) => p.airline))].join(" and "),
        flightNumber: journey.planes.map((p) => p.flightNumber).join(" and "),
        departureTime: formatClock(departs),
        arriveTime: formatClock(lands - dayShift * MINUTES_PER_DAY),
        dayShift,
        arrivalDate: shiftIsoDate(date, dayShift),
        minutes: journey.minutes,
        directMinutes:
          journey.via.length === 0
            ? journey.minutes
            : directMinutesBetween(origin, destination),
        via: journey.via.length > 0 ? journey.via : undefined,
        price: journey.price,
      };
    });
    flightCache.set(key, flights);
    return flights;
  }

  /** Every airport at both ends compared together, keeping only the flights with the fewest stops. */
  function flightsBetweenCities(origin: Airport, destination: Airport, date: string): Flight[] {
    const flights = (origin.airports ?? [origin.code]).flatMap((from) =>
      (destination.airports ?? [destination.code]).flatMap((to) => flightsBetween(from, to, date))
    );
    const stopsOf = ({ via = [] }: Flight) => via.length;
    const fewestStops = Math.min(...flights.map(stopsOf));
    return flights
      .filter((flight) => stopsOf(flight) === fewestStops)
      .sort((a, b) => a.price - b.price || a.minutes - b.minutes)
      .slice(0, fewestStops > 0 ? MAX_CONNECTING_OPTIONS : undefined)
      .map((flight, variant) => ({ ...flight, variant, searched: { from: origin.code, to: destination.code } }));
  }

  return { airports, airportByCode, homes, flightsBetween };
}

function toTimetable({ airports, airlines, flights }: FlightNetworkData): Timetable {
  const timetable: Timetable = new Map();
  const cheapestFirst = [...flights].sort((a, b) => a[6] - b[6] || a[4] - b[4]);
  for (const [origin, destination, airline, number, departs, minutes, price] of cheapestFirst) {
    const [from, to] = [airports[origin].code, airports[destination].code];
    const routes = timetable.get(from) ?? new Map<string, Plane[]>();
    timetable.set(from, routes);
    const planes = routes.get(to) ?? [];
    routes.set(to, planes);
    planes.push({ airline: airlines[airline], flightNumber: spaceOut(number), departs, minutes, price });
  }
  return timetable;
}

/** Sets the airline's code apart from the number, except in the few numbers the database holds without a code. */
function spaceOut(flightNumber: string): string {
  return /^\d+$/.test(flightNumber) ? flightNumber : `${flightNumber.slice(0, 2)} ${flightNumber.slice(2)}`;
}

/** Leaves out airports without a way in and a way out, because a trip could never get past them. */
function toAirports(entries: AirportEntry[], timetable: Timetable): Airport[] {
  const routeCount = ({ code }: AirportEntry) => timetable.get(code)?.size ?? 0;
  const busiestFirst = [...entries].sort((a, b) => routeCount(b) - routeCount(a));
  if (busiestFirst.length === 0) return [];

  const arrivals = new Map<string, Set<string>>();
  for (const [from, routes] of timetable) {
    for (const to of routes.keys()) arrivals.set(to, (arrivals.get(to) ?? new Set()).add(from));
  }
  const start = busiestFirst[0].code;
  const reachable = reach(start, (code) => timetable.get(code)?.keys() ?? []);
  const returnable = reach(start, (code) => arrivals.get(code) ?? []);

  const countryOfCity = new Map<string, string>();
  return busiestFirst
    .filter(({ code }) => reachable.has(code) && returnable.has(code))
    .map(({ code, name, city: filedCity, country, lat, lng, timezone }) => {
      const city = CITY_SERVED[code] ?? filedCity;
      // The busiest city keeps the plain name, so only the lesser-known Birmingham is spelled out
      if (!countryOfCity.has(city)) countryOfCity.set(city, country);
      const isNamesake = countryOfCity.get(city) !== country;
      return {
        code, name, country, lat, lng,
        city: isNamesake ? `${city}, ${country}` : city,
        region: regionOfCountry(country, timezone),
      };
    });
}

/** Adds each city with several airports as a place of its own, just ahead of its busiest airport. */
function withWholeCities(airports: Airport[]): Airport[] {
  const codesByCity = new Map<string, string[]>();
  for (const { city, code } of airports) codesByCity.set(city, [...(codesByCity.get(city) ?? []), code]);
  return airports.flatMap((airport) => {
    const { city, code } = airport;
    const codes = codesByCity.get(city)!;
    if (codes.length === 1 || codes[0] !== code) return [airport];
    // The star keeps it apart from airport codes, and it has no spaces so that it can be part of an element's id
    return [{ ...airport, code: `${city.replace(/\W+/g, "-")}*`, name: city, airports: codes }, airport];
  });
}

function reach(start: string, neighborsOf: (code: string) => Iterable<string>): Set<string> {
  const seen = new Set([start]);
  // A set visits items added during the loop, so this carries on until nothing is left to find
  for (const code of seen) for (const next of neighborsOf(code)) seen.add(next);
  return seen;
}

function planesBetween(timetable: Timetable, from: string, to: string): Plane[] {
  return timetable.get(from)?.get(to) ?? [];
}

/** Dijkstra from one airport: which airport comes before each of the others on the way there. */
function findRoutesFrom(timetable: Timetable, start: string): Map<string, string> {
  const cost = new Map([[start, 0]]);
  const previous = new Map<string, string>();
  const waiting = new Set([start]);
  while (waiting.size > 0) {
    const code = [...waiting].reduce((best, c) => (cost.get(c)! < cost.get(best)! ? c : best));
    waiting.delete(code);
    for (const [next, planes] of timetable.get(code) ?? []) {
      const total = cost.get(code)! + STOP_COST + planes[0].price;
      if (total >= (cost.get(next) ?? Infinity)) continue;
      cost.set(next, total);
      previous.set(next, code);
      waiting.add(next);
    }
  }
  return previous;
}

function byPrice(a: Journey, b: Journey): number {
  return a.price - b.price || a.minutes - b.minutes;
}

function byComfortThenPrice(a: Journey, b: Journey): number {
  const isLong = (journey: Journey) => Number(journey.longestWait > MAX_COMFORTABLE_WAIT_MINUTES);
  return isLong(a) - isLong(b) || byPrice(a, b);
}

const offsetCache = new Map<string, number>();

/** Minutes ahead of UTC at midday, which allows for summer time on that date. */
function zoneOffset(timezone: string, date: string): number {
  const key = `${timezone}${date}`;
  const cached = offsetCache.get(key);
  if (cached !== undefined) return cached;
  const text = new Intl.DateTimeFormat("en-US", { timeZone: timezone, timeZoneName: "longOffset" })
    .formatToParts(new Date(`${date}T12:00:00Z`))
    .find((part) => part.type === "timeZoneName")!.value;
  // Looks like "GMT+05:30", or just "GMT" for zero
  const [, sign, hours, minutes] = text.match(/([+-])(\d{2}):(\d{2})/) ?? ["", "+", "0", "0"];
  const offset = (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes));
  offsetCache.set(key, offset);
  return offset;
}
