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
  priceTrip,
  rankTrips,
  type SortBy,
  type Stop,
} from "@/lib/sampleRouting";

export function useTripPlan() {
  const [home, setHome] = useState(SAMPLE_HOME);
  const [stops, setStops] = useState<Stop[]>(SAMPLE_STOPS);
  const [date, setDate] = useState(SAMPLE_DATE);
  const [sortBy, setSortBy] = useState<SortBy>("price");

  const trips = useMemo(() => rankTrips(home, stops, date, sortBy), [home, stops, date, sortBy]);
  const listedTrip = useMemo(() => priceTrip(home, stops, date), [home, stops, date]);
  const cityCosts = useMemo(() => addCityCosts(home, stops, date), [home, stops, date]);
  const isFull = stops.length >= MAX_STOPS;

  function changeHome(code: string) {
    // The old home takes the freed place if the new home was one of the stops
    setStops((prev) => prev.map((s) => (s.code === code ? { ...s, code: home } : s)));
    setHome(code);
  }

  function addStop(code: string) {
    setStops((prev) =>
      prev.length >= MAX_STOPS || code === home || prev.some((s) => s.code === code)
        ? prev
        : [...prev, { code, nights: DEFAULT_NIGHTS }]
    );
  }

  /** Keeps at least one stop, because a trip with none has nothing to order. */
  function removeStop(code: string) {
    setStops((prev) => (prev.length > 1 ? prev.filter((s) => s.code !== code) : prev));
  }

  function setNights(code: string, nights: number) {
    const clamped = Math.min(MAX_NIGHTS, Math.max(1, nights));
    setStops((prev) => prev.map((s) => (s.code === code ? { ...s, nights: clamped } : s)));
  }

  function loadTrip(newHome: string, newStops: Stop[]) {
    setHome(newHome);
    setStops(newStops);
  }

  return {
    home, stops, date, sortBy, trips, listedTrip, cityCosts, isFull,
    changeHome, addStop, removeStop, setNights, setDate, setSortBy, loadTrip,
  };
}

export type TripPlan = ReturnType<typeof useTripPlan>;
