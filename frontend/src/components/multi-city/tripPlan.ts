/** The multi-city form: home, stops, date and goal, with every change a traveller can make to them. */

import { cityOf } from "@/lib/airports";
import type { SortBy } from "@/lib/flights";
import { DEFAULT_NIGHTS, MAX_NIGHTS, MAX_STOPS, type Stop } from "@/lib/trips";

export interface TripDraft {
  home: string;
  stops: Stop[];
  date: string;
  sortBy: SortBy;
}

type Update = (change: (prev: TripDraft) => TripDraft) => void;

export function createTripPlan({ home, stops, date, sortBy }: TripDraft, update: Update) {
  const setStops = (change: (prev: Stop[]) => Stop[]) => update((prev) => ({ ...prev, stops: change(prev.stops) }));

  const isFull = stops.length >= MAX_STOPS;

  function addStop(code: string) {
    setStops((prev) =>
      prev.length >= MAX_STOPS || [home, ...prev.map((s) => s.code)].some((c) => cityOf(c) === cityOf(code))
        ? prev
        : [...prev, { code, nights: DEFAULT_NIGHTS }]
    );
  }

  function removeStop(code: string) {
    setStops((prev) => prev.filter((s) => s.code !== code));
  }

  function setNights(code: string, nights: number) {
    const clamped = Math.min(MAX_NIGHTS, Math.max(1, nights));
    setStops((prev) => prev.map((s) => (s.code === code ? { ...s, nights: clamped } : s)));
  }

  function setDate(next: string) {
    update((prev) => ({ ...prev, date: next }));
  }

  function setSortBy(next: SortBy) {
    update((prev) => ({ ...prev, sortBy: next }));
  }

  function loadTrip(newStops: Stop[]) {
    setStops(() => newStops);
  }

  return {
    home, stops, date, sortBy, isFull,
    addStop, removeStop, setNights, setDate, setSortBy, loadTrip,
  };
}

export type TripPlan = ReturnType<typeof createTripPlan>;
