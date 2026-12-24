"use client";

/** Trip state shared by the prototypes: home, stops, date, and every priced order. */

import { useMemo, useState } from "react";
import {
  DEFAULT_NIGHTS,
  MAX_NIGHTS,
  MAX_STOPS,
  SAMPLE_DATE,
  SAMPLE_HOME,
  SAMPLE_STOPS,
  addCityCosts,
  cityOf,
  priceTrip,
  rankTrips,
  type SortBy,
  type Stop,
} from "@/lib/sampleRouting";

export interface TripDraft {
  home: string;
  stops: Stop[];
  date: string;
  sortBy: SortBy;
}

type Update = (change: (prev: TripDraft) => TripDraft) => void;

const SAMPLE_DRAFT: TripDraft = { home: SAMPLE_HOME, stops: SAMPLE_STOPS, date: SAMPLE_DATE, sortBy: "price" };

export function useTripPlan() {
  const [draft, setDraft] = useState(SAMPLE_DRAFT);
  // At least one stop, because a trip with none has nothing to order
  return usePlanOf(draft, setDraft, 1);
}

/** The same plan for a screen that keeps the draft somewhere other than component state. */
export function usePlanOf({ home, stops, date, sortBy }: TripDraft, update: Update, minStops = 0) {
  const setStops = (change: (prev: Stop[]) => Stop[]) => update((prev) => ({ ...prev, stops: change(prev.stops) }));

  const trips = useMemo(() => rankTrips(home, stops, date, sortBy), [home, stops, date, sortBy]);
  const listedTrip = useMemo(() => priceTrip(home, stops, date), [home, stops, date]);
  const cityCosts = useMemo(() => addCityCosts(home, stops, date), [home, stops, date]);
  const isFull = stops.length >= MAX_STOPS;

  function changeHome(code: string) {
    // The old home takes the freed place if the new home was one of the stops
    update((prev) => ({
      ...prev,
      home: code,
      stops: prev.stops.map((s) => (cityOf(s.code) === cityOf(code) ? { ...s, code: prev.home } : s)),
    }));
  }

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

  function loadTrip(newHome: string, newStops: Stop[]) {
    update((prev) => ({ ...prev, home: newHome, stops: newStops }));
  }

  return {
    home, stops, date, sortBy, trips, listedTrip, cityCosts, isFull,
    changeHome, addStop, removeStop, setNights, setDate, setSortBy, loadTrip,
  };
}

export type TripPlan = ReturnType<typeof useTripPlan>;
