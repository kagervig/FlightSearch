"use client";

/** The multi-city form and last search, kept in browser history. Starts from a home and date in the URL. */

import { useSyncExternalStore } from "react";
import { usePlanOf, type TripDraft } from "@/components/design/shared/useTripPlan";
import { createHistoryStore } from "@/lib/historyStore";
import { PLAN_AIRPORTS } from "@/lib/routePlan";
import { SAMPLE_DATE, SAMPLE_HOME, todayIso, type Stop } from "@/lib/sampleRouting";
import type { TripSearch } from "./OrderCheck";

type OwnTrip = Pick<TripDraft, "home" | "stops">;

interface SearchState extends TripDraft {
  search: TripSearch | null;
  /** The cities on screen came from a trip idea and haven't been changed. */
  isIdea: boolean;
  /** What the traveller had entered before opening an idea, kept until they enter something else. */
  ownTrip: OwnTrip | null;
}

const INITIAL: SearchState = {
  home: SAMPLE_HOME, stops: [], date: SAMPLE_DATE, sortBy: "price", search: null, isIdea: false, ownTrip: null,
};

function isUpcomingDate(text: string | null): text is string {
  return text !== null && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && text >= todayIso();
}

function readFromUrl(): SearchState {
  const params = new URLSearchParams(window.location.search);
  const home = PLAN_AIRPORTS.find((a) => a.code === params.get("from"))?.code ?? INITIAL.home;
  const date = params.get("date");
  return { ...INITIAL, home, date: isUpcomingDate(date) ? date : INITIAL.date };
}

const store = createHistoryStore<SearchState>("posterSearch", INITIAL, readFromUrl);

/** Applies a change to the form. New cities or a new home replace whatever was saved. */
function withDraft(state: SearchState, draft: TripDraft): SearchState {
  const { home, stops, date, sortBy } = draft;
  const isEntry = home !== state.home || JSON.stringify(stops) !== JSON.stringify(state.stops);
  return { ...state, home, stops, date, sortBy, ...(isEntry && { isIdea: false, ownTrip: null }) };
}

function loadIdea(home: string, stops: Stop[]) {
  const current = store.get();
  const { isIdea, ownTrip } = current;
  const entered = current.stops.length > 0 ? { home: current.home, stops: current.stops } : null;
  store.set({ ...current, home, stops, isIdea: true, ownTrip: isIdea ? ownTrip : entered }, true);
}

export function usePosterSearch() {
  const { search, ownTrip, ...draft } = useSyncExternalStore(store.subscribe, store.get, store.getInitial);
  const plan = usePlanOf(draft, (change) => store.set(withDraft(store.get(), change(store.get()))));
  return {
    plan: { ...plan, loadTrip: loadIdea },
    search,
    ownTrip,
    restoreOwnTrip() {
      if (ownTrip) store.set({ ...store.get(), ...ownTrip, isIdea: false, ownTrip: null }, true);
    },
    /** Runs a search on its own step, so Back returns to the form as it was. */
    setSearch: (next: TripSearch) => store.set({ ...withDraft(store.get(), next), search: next }, true),
  };
}
