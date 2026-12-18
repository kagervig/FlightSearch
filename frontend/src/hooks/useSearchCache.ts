"use client";

import { useCallback } from "react";

// Bump to invalidate all cached entries when the response schema changes.
const CACHE_VERSION = "v1";

export type CacheProvider = "routestack" | "serpapi";

interface ProviderConfig {
  ttlNearMs: number;
  ttlFarMs: number;
  nearThresholdDays: number;
}

// TTLs are departure-date-aware.
// RouteStack: tighter near departure (tokens cost money); relaxed further out.
// SerpAPI: flat 48 h — prices update often enough that longer caching isn't useful.
const PROVIDER_CONFIG: Record<CacheProvider, ProviderConfig> = {
  routestack: {
    ttlNearMs:         24 * 60 * 60 * 1000,  // 24 h
    ttlFarMs:  7 * 24 * 60 * 60 * 1000,      //  7 days
    nearThresholdDays: 60,
  },
  serpapi: {
    ttlNearMs:         48 * 60 * 60 * 1000,  // 48 h
    ttlFarMs:          48 * 60 * 60 * 1000,  // 48 h
    nearThresholdDays: 60,
  },
};

interface CacheEntry<T> {
  data: T;
  cachedAt: number;
  departureDate: string;
}

function ttlFor(provider: CacheProvider, departureDate: string): number {
  const cfg = PROVIDER_CONFIG[provider];
  const msUntilDeparture = new Date(departureDate).getTime() - Date.now();
  const nearThresholdMs = cfg.nearThresholdDays * 24 * 60 * 60 * 1000;
  return msUntilDeparture < nearThresholdMs ? cfg.ttlNearMs : cfg.ttlFarMs;
}

function storageKey(provider: CacheProvider, key: string): string {
  return `ch-search-cache:${CACHE_VERSION}:${provider}:${key}`;
}

function readEntry<T>(sk: string): CacheEntry<T> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(sk);
    if (!raw) return null;
    return JSON.parse(raw) as CacheEntry<T>;
  } catch {
    return null;
  }
}

function writeEntry<T>(sk: string, entry: CacheEntry<T>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(sk, JSON.stringify(entry));
  } catch {
    // localStorage quota exceeded or unavailable — fail silently
  }
}

// ── Key builders ──────────────────────────────────────────────────────────────

export interface MultiCityCacheParams {
  from: string;
  destinations: string[];
  departureDate: string;
  daysAtEachDestination: number[];
  optimizeBy: string;
}

/** Stable cache key for a multi-city search. Destinations are sorted before keying
 *  so that the same set of airports in a different form-entry order shares one entry.
 *  Days are paired to their destination before sorting so the mapping is preserved. */
export function buildMultiCityKey(params: MultiCityCacheParams): string {
  const paired = params.destinations.map((code, i) => ({
    code,
    days: params.daysAtEachDestination[i] ?? 0,
  }));
  paired.sort((a, b) => a.code.localeCompare(b.code));
  return [
    params.from,
    paired.map((p) => p.code).join(","),
    paired.map((p) => p.days).join(","),
    params.departureDate,
    params.optimizeBy,
  ].join("|");
}

/** Stable cache key for a route-builder onward-flight query. */
export function buildRouteCacheKey(origin: string, date: string, excluded: string[]): string {
  return [origin, date, [...excluded].sort().join(",")].join("|");
}

// ── Hook ──────────────────────────────────────────────────────────────────────

/** Returns get/set accessors for the localStorage search cache scoped to a provider.
 *  Both functions are stable across renders. */
export function useSearchCache<T>(provider: CacheProvider) {
  const getCached = useCallback((key: string, departureDate: string): T | null => {
    const sk = storageKey(provider, key);
    const entry = readEntry<T>(sk);
    if (!entry) return null;

    const ttl = ttlFor(provider, departureDate);
    if (Date.now() - entry.cachedAt > ttl) {
      try { localStorage.removeItem(sk); } catch {}
      return null;
    }

    return entry.data;
  }, [provider]);

  const setCached = useCallback((key: string, departureDate: string, data: T): void => {
    writeEntry<T>(storageKey(provider, key), {
      data,
      cachedAt: Date.now(),
      departureDate,
    });
  }, [provider]);

  return { getCached, setCached };
}
