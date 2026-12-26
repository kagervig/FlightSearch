"use client";

/** Trip state shared by the prototypes: home, stops, date, and every priced order. */

import { useMemo, useState } from "react";
import { setHomeAirport } from "@/lib/homeAirport";
import {
  DEFAULT_NIGHTS,
  MAX_NIGHTS,
  MAX_STOPS,
  SAMPLE_DATE,
  SAMPLE_HOME,
  SAMPLE_STOPS,
  addCityCosts,
  cityOf,
  moveHome,
  priceTrip,
  rankTrips,
  type SortBy,
  type Stop,
} from "@/lib/sampleRouting";
import { useHomeAirport } from "./useHomeAirport";

export interface TripDraft {
  home: string;
  stops: Stop[];
  date: string;
  sortBy: SortBy;
}

type Update = (change: (prev: TripDraft) => TripDraft) => void;

const SAMPLE_DRAFT: TripDraft = { home: SAMPLE_HOME, stops: SAMPLE_STOPS, date: SAMPLE_DATE, sortBy: "price" };

export function useTripPlan() {
  const [saved, setSaved] = useState(SAMPLE_DRAFT);
  const home = useHomeAirport();
  const draft = useMemo(() => moveHome(saved, home), [saved, home]);
  // At least one stop, because a trip with none has nothing to order
  const plan = usePlanOf(draft, (change) => setSaved((prev) => change(moveHome(prev, home))), 1);
  const { stops, date } = draft;
  const cityCosts = useMemo(() => addCityCosts(home, stops, date), [home, stops, date]);
  return { ...plan, cityCosts };
}

/** The same plan for a screen that keeps the draft somewhere other than component state. */
export function usePlanOf({ home, stops, date, sortBy }: TripDraft, update: Update, minStops = 0) {
  const setStops = (change: (prev: Stop[]) => Stop[]) => update((prev) => ({ ...prev, stops: change(prev.stops) }));

  const trips = useMemo(() => rankTrips(home, stops, date, sortBy), [home, stops, date, sortBy]);
  const listedTrip = useMemo(() => priceTrip(home, stops, date), [home, stops, date]);
  const isFull = stops.length >= MAX_STOPS;

  function addStop(code: string) {
    setStops((prev) =>
      prev.length >= MAX_STOPS || [home, ...prev.map((s) => s.code)].some((c) => cityOf(c) === cityOf(code))
        ? prev
        : [...prev, { code, nights: DEFAULT_NIGHTS }]
    );
  }

  function removeStop(code: string) {
    setStops((prev) => (prev.length > minStops ? prev.filter((s) => s.code !== code) : prev));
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
    home, stops, date, sortBy, trips, listedTrip, isFull,
    changeHome: setHomeAirport, addStop, removeStop, setNights, setDate, setSortBy, loadTrip,
  };
}

export type TripPlan = ReturnType<typeof usePlanOf>;
export type TripPlanWithCosts = ReturnType<typeof useTripPlan>;
