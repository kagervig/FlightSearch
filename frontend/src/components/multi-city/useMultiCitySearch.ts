"use client";

/** The multi-city form and last search, kept in browser history. Starts from a date in the URL. */

import { useSyncExternalStore } from "react";
import { cityOf, isKnownPlace } from "@/lib/airports";
import { latestDeparture } from "@/lib/calendar";
import { shiftIsoDate, todayIso } from "@/lib/dates";
import { createHistoryStore } from "@/lib/historyStore";
import { DEFAULT_HOME, getHomeAirport, subscribeWithHome } from "@/lib/homeAirport";
import { DEFAULT_LEAD_DAYS, moveHome, type Stop } from "@/lib/trips";
import type { TripSearch } from "./OrderCheck";
import { createTripPlan, type TripDraft } from "./tripPlan";

interface SearchState extends TripDraft {
  search: TripSearch | null;
  /** The cities on screen came from a trip idea and haven't been changed. */
  isIdea: boolean;
  /** The cities entered before opening an idea, kept until the traveller enters something else. */
  ownStops: Stop[] | null;
}

const INITIAL: SearchState = {
  home: DEFAULT_HOME,
  stops: [],
  date: shiftIsoDate(todayIso(), DEFAULT_LEAD_DAYS),
  sortBy: "price",
  search: null,
  isIdea: false,
  ownStops: null,
};

function isSearchableDate(text: string | null): text is string {
  if (text === null || !/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text))) return false;
  const today = todayIso();
  return text >= today && text <= latestDeparture(today);
}

function readFromUrl(): SearchState {
  const date = new URLSearchParams(window.location.search).get("date");
  return { ...INITIAL, date: isSearchableDate(date) ? date : INITIAL.date };
}

function withCurrentHome(state: SearchState): SearchState {
  const home = getHomeAirport();
  if (state.home === home) return state;
  const ownStops = state.ownStops?.filter((s) => cityOf(s.code) !== cityOf(home)) ?? [];
  return { ...moveHome(state, home), ownStops: ownStops.length > 0 ? ownStops : null };
}

/** Leaves out places the flights no longer include, because a saved search can be older than the flights. */
function withKnownPlaces(state: SearchState): SearchState {
  const { search } = state;
  const keepKnown = (stops: Stop[]) => stops.filter((s) => isKnownPlace(s.code));
  const ownStops = keepKnown(state.ownStops ?? []);
  const isSearchKnown = search !== null && [search.home, ...search.stops.map((s) => s.code)].every(isKnownPlace);
  return {
    ...state,
    stops: keepKnown(state.stops),
    ownStops: ownStops.length > 0 ? ownStops : null,
    search: isSearchKnown ? search : null,
  };
}

const store = createHistoryStore<SearchState>("multiCitySearch", INITIAL, readFromUrl, (saved) =>
  withCurrentHome(withKnownPlaces(saved))
);
const subscribe = subscribeWithHome(store, withCurrentHome);

/** Applies a change to the form. New cities replace whatever was saved. */
function withDraft(state: SearchState, { stops, date, sortBy }: TripDraft): SearchState {
  const isEntry = JSON.stringify(stops) !== JSON.stringify(state.stops);
  return {
    ...state, stops, date, sortBy,
    ...(isEntry && { isIdea: false, ownStops: null }),
    // A form with no cities can't be searched again, so a result left under it would lead nowhere
    ...(stops.length === 0 && { search: null }),
  };
}

/** Clears the trip but keeps the home airport. It is a step of its own, so Back undoes it. */
function startOver() {
  const current = store.get();
  const fresh = { ...INITIAL, home: current.home };
  if (JSON.stringify(current) !== JSON.stringify(fresh)) store.set(fresh, true);
}

function loadIdea(stops: Stop[]) {
  const current = store.get();
  const { isIdea, ownStops } = current;
  const entered = current.stops.length > 0 ? current.stops : null;
  store.set({ ...current, stops, isIdea: true, ownStops: isIdea ? ownStops : entered }, true);
}

export function useMultiCitySearch() {
  const { search, ownStops, ...draft } = useSyncExternalStore(subscribe, store.get, store.getInitial);
  const plan = createTripPlan(draft, (change) => store.set(withDraft(store.get(), change(store.get()))));
  return {
    plan: { ...plan, loadTrip: loadIdea },
    search,
    ownStops,
    restoreOwnStops() {
      if (ownStops) store.set({ ...store.get(), stops: ownStops, isIdea: false, ownStops: null }, true);
    },
    startOver,
    /** Runs a search on its own step, so Back returns to the form as it was. */
    setSearch: (next: TripSearch) => store.set({ ...withDraft(store.get(), next), search: next }, true),
  };
}
