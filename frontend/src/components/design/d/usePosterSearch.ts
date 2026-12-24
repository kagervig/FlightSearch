"use client";

/** The multi-city form and last search, kept in browser history. Starts from a home and date in the URL. */

import { useSyncExternalStore } from "react";
import { usePlanOf, type TripDraft } from "@/components/design/shared/useTripPlan";
import { createHistoryStore } from "@/lib/historyStore";
import { PLAN_AIRPORTS } from "@/lib/routePlan";
import { SAMPLE_DATE, SAMPLE_HOME } from "@/lib/sampleRouting";
import type { TripSearch } from "./OrderCheck";

interface SearchState extends TripDraft {
  search: TripSearch | null;
}

const INITIAL: SearchState = { home: SAMPLE_HOME, stops: [], date: SAMPLE_DATE, sortBy: "price", search: null };

function isIsoDate(text: string | null): text is string {
  return text !== null && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));
}

function readFromUrl(): SearchState {
  const params = new URLSearchParams(window.location.search);
  const home = PLAN_AIRPORTS.find((a) => a.code === params.get("from"))?.code ?? INITIAL.home;
  const date = params.get("date");
  return { ...INITIAL, home, date: isIsoDate(date) ? date : INITIAL.date };
}

const store = createHistoryStore<SearchState>("posterSearch", INITIAL, readFromUrl);

export function usePosterSearch() {
  const { search, ...draft } = useSyncExternalStore(store.subscribe, store.get, store.getInitial);
  const plan = usePlanOf(draft, (change) => store.set({ ...store.get(), ...change(store.get()) }));
  return {
    plan,
    search,
    /** Runs a search on its own step, so Back returns to the form as it was. */
    setSearch: (next: TripSearch) => store.set({ ...next, search: next }, true),
  };
}
