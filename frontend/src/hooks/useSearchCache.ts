"use client";

import { useCallback } from "react";

// Bump this version string to invalidate all cached entries if the response
// schema ever changes.
const CACHE_VERSION = "v1";

// TTL in milliseconds, keyed by how far in the future the departure is.
// Prices are more volatile close to departure, so we're tighter there.
const TTL_NEAR_MS  = 24 * 60 * 60 * 1000;       // 24 h  (< 60 days out)
const TTL_FAR_MS   =  7 * 24 * 60 * 60 * 1000;   //  7 days (60+ days out)

interface CacheEntry<T> {
  data: T;
  cachedAt: number; // Unix ms
  departureDate: string; // "YYYY-MM-DD" — used to pick the right TTL on read
}

function ttlFor(departureDate: string): number {
  const msUntilDeparture = new Date(departureDate).getTime() - Date.now();
  return msUntilDeparture < 60 * 24 * 60 * 60 * 1000 ? TTL_NEAR_MS : TTL_FAR_MS;
}

function storageKey(key: string): string {
  return `ch-search-cache:${CACHE_VERSION}:${key}`;
}

function readEntry<T>(storageKey: string): CacheEntry<T> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    return JSON.parse(raw) as CacheEntry<T>;
  } catch {
    return null;
  }
}

function writeEntry<T>(key: string, entry: CacheEntry<T>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // localStorage quota exceeded or unavailable — fail silently
  }
}

export interface SearchCacheParams {
  from: string;
  destinations: string[];  // will be sorted before keying
  departureDate: string;
  daysAtEachDestination: number[];
  optimizeBy: string;
}

/** Derives a stable cache key from search params. Destinations are sorted so
 *  that the same set of airports in different form-entry order shares one entry. */
export function buildCacheKey(params: SearchCacheParams): string {
  const sortedDests = [...params.destinations].sort();
  // Build matching days array in the same sorted order
  const destDayPairs = params.destinations.map((code, i) => ({
    code,
    days: params.daysAtEachDestination[i],
  }));
  const sortedDays = sortedDests.map(
    (code) => destDayPairs.find((p) => p.code === code)?.days ?? 0
  );

  return [
    params.from,
    sortedDests.join(","),
    sortedDays.join(","),
    params.departureDate,
    params.optimizeBy,
  ].join("|");
}

/**
 * Provides get/set access to the localStorage search result cache.
 * Both functions are stable across renders — safe to include in dependency arrays.
 */
export function useSearchCache<T>() {
  const getCached = useCallback((key: string, departureDate: string): T | null => {
    const entry = readEntry<T>(storageKey(key));
    if (!entry) return null;

    const ttl = ttlFor(departureDate);
    const age = Date.now() - entry.cachedAt;
    if (age > ttl) {
      // Expired — remove it to keep storage tidy
      try { localStorage.removeItem(storageKey(key)); } catch {}
      return null;
    }

    return entry.data;
  }, []);

  const setCached = useCallback((key: string, departureDate: string, data: T): void => {
    writeEntry<T>(storageKey(key), {
      data,
      cachedAt: Date.now(),
      departureDate,
    });
  }, []);

  return { getCached, setCached };
}
