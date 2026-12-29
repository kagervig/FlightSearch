/**
 * Live prices found in this browser, kept for a day so that looking again is free. One paid search covers a route
 * on a date, or every place that can be reached from an airport on a date.
 */

import type { ExploreFare } from "./explore";
import { getPassphrase, liveHeaders } from "./liveData";

export interface Leg {
  from: string;
  to: string;
  date: string;
}

/** A flight as the backend sends it, with local times such as "2027-06-15T21:30". */
export interface LiveOffer {
  airline: string;
  flightNumber: string;
  departs: string;
  arrives: string;
  via: string[];
  minutes: number;
  price: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
const STORAGE_PREFIX = "cityhopper_live:";
const KEEP_MS = 24 * 60 * 60 * 1000;
const LEGS_PER_REQUEST = 10;
const REQUESTS_AT_ONCE = 3;

const found = new Map<string, unknown>();
const underway = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let version = 0;

const legKey = ({ from, to, date }: Leg) => `${from}-${to}-${date}`;
const exploreKey = (origin: string, date: string, returnDate?: string) => `${origin}-anywhere-${date}-${returnDate ?? "oneway"}`;

export function subscribeToFares(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Goes up with every price found, for redrawing what depends on them. */
export function getFaresVersion(): number {
  return version;
}

/** Undefined until the leg has been searched, and empty where nobody flies. */
export function offersFor(leg: Leg): LiveOffer[] | undefined {
  return read(legKey(leg));
}

/** Undefined until the airport has been searched. */
export function exploredFrom(origin: string, date: string, returnDate?: string): ExploreFare[] | undefined {
  return read(exploreKey(origin, date, returnDate));
}

/** Searches the legs that haven't been searched yet. Fails if any couldn't be, keeping the ones that were. */
export async function loadLegs(legs: Leg[], onFound: (count: number) => void = () => {}): Promise<void> {
  const wanted = new Map(legs.filter((leg) => !offersFor(leg)).map((leg) => [legKey(leg), leg]));
  const waiting = [...wanted.keys()].flatMap((key) => underway.get(key) ?? []);
  const missing = [...wanted].filter(([key]) => !underway.has(key)).map(([, leg]) => leg);
  const groups: Leg[][] = [];
  for (let i = 0; i < missing.length; i += LEGS_PER_REQUEST) groups.push(missing.slice(i, i + LEGS_PER_REQUEST));

  async function work() {
    for (let group = groups.shift(); group; group = groups.shift()) {
      await track(group.map(legKey), searchLegs(group));
      onFound(group.length);
    }
  }
  await Promise.all([...waiting, ...Array.from({ length: REQUESTS_AT_ONCE }, work)]);
}

export async function loadExplore(origin: string, date: string, returnDate?: string): Promise<void> {
  const key = exploreKey(origin, date, returnDate);
  if (read(key)) return;
  await (underway.get(key) ?? track([key], searchExplore(key, origin, date, returnDate)));
}

async function searchLegs(legs: Leg[]) {
  const priced = await request<(Leg & { flights: LiveOffer[] | null })[]>(`${API_URL}/api/live/flights`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(legs),
  });
  for (const { flights, ...leg } of priced) if (flights) save(legKey(leg), flights);
  announce();
  if (priced.some(({ flights }) => !flights)) throw new Error("Some live prices couldn’t be found. Try again to get the rest.");
}

async function searchExplore(key: string, origin: string, date: string, returnDate?: string) {
  const query = new URLSearchParams({ origin, date, ...(returnDate && { return: returnDate }) });
  save(key, await request<ExploreFare[]>(`/api/live/explore?${query}`));
  announce();
}

export async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { ...init, headers: { ...init.headers, ...liveHeaders(getPassphrase()) } });
  } catch {
    throw new Error("Live prices couldn’t be reached. Check your connection and try again.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message ?? body?.error ?? `Live prices failed (${response.status})`);
  return body;
}

function track(keys: string[], search: Promise<void>): Promise<void> {
  const finished = search.finally(() => keys.forEach((key) => underway.delete(key)));
  keys.forEach((key) => underway.set(key, finished));
  return finished;
}

function announce() {
  version += 1;
  listeners.forEach((listener) => listener());
}

function read<T>(key: string): T | undefined {
  if (!found.has(key)) {
    const saved = JSON.parse(localStorage.getItem(STORAGE_PREFIX + key) ?? "null");
    if (saved === null) return undefined;
    if (Date.now() - saved.at > KEEP_MS) {
      localStorage.removeItem(STORAGE_PREFIX + key);
      return undefined;
    }
    found.set(key, saved.value);
  }
  return found.get(key) as T;
}

function save(key: string, value: unknown) {
  found.set(key, value);
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify({ at: Date.now(), value }));
  } catch {
    // Storage is full, so the price lasts only until the page closes
  }
}
