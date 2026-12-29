"use client";

/** Live prices for a screen: redraws it as they arrive, and searches for the ones it is missing. */

import { useEffect, useState, useSyncExternalStore } from "react";
import { getFlightSource } from "@/lib/flightSource";
import { exploredFrom, getFaresVersion, loadExplore, loadLegs, subscribeToFares, type Leg } from "@/lib/liveFares";

// Long enough to press a button several times without paying for each press
const SETTLE_MS = 800;

export interface LiveSearch {
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

export function useFaresVersion(): number {
  return useSyncExternalStore(subscribeToFares, getFaresVersion, () => 0);
}

/** Runs a paid search once its key has stopped changing. An empty key means there is nothing to search. */
function useSearch(key: string, search: (key: string) => Promise<void>): LiveSearch {
  const [failure, setFailure] = useState<{ key: string; message: string } | null>(null);
  const hasFailed = failure !== null && failure.key === key;

  useEffect(() => {
    if (key === "" || hasFailed) return;
    let isCurrent = true;
    const timer = setTimeout(() => {
      search(key).catch((error: Error) => {
        if (isCurrent) setFailure({ key, message: error.message });
      });
    }, SETTLE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [key, hasFailed, search]);

  return { isLoading: key !== "" && !hasFailed, error: hasFailed ? failure.message : null, retry: () => setFailure(null) };
}

const searchLegs = (key: string) => loadLegs(JSON.parse(key) as Leg[]);

function searchExplore(key: string) {
  const { origin, date, returnDate } = JSON.parse(key);
  return loadExplore(origin, date, returnDate);
}

export function useLiveLegs(legs: Leg[]): LiveSearch {
  useFaresVersion();
  const { live } = getFlightSource();
  const missing = legs.filter((leg) => live?.statusOf(leg) === "unsearched");
  return useSearch(missing.length > 0 ? JSON.stringify(missing) : "", searchLegs);
}

/** Everywhere that can be reached from a place on a date, there and back if there is a return date. */
export function useLiveExplore(from: string, date: string, returnDate?: string): LiveSearch {
  useFaresVersion();
  const { live } = getFlightSource();
  const origin = live?.legFor(from, from, date).from;
  const isMissing = origin !== undefined && !exploredFrom(origin, date, returnDate);
  return useSearch(isMissing ? JSON.stringify({ origin, date, returnDate }) : "", searchExplore);
}
