/** The airport every search starts from. Set once, kept in this browser, and shared by all the tools. */

import type { HistoryStore } from "./historyStore";
import { SAMPLE_HOME, listHomes } from "./sampleRouting";

const STORAGE_KEY = "cityhopper_home";
const listeners = new Set<() => void>();

export function getHomeAirport(): string {
  const saved = localStorage.getItem(STORAGE_KEY);
  const homes = listHomes();
  const known = homes.find((a) => a.code === saved) ?? homes.find((a) => a.airports?.includes(SAMPLE_HOME));
  return known?.code ?? SAMPLE_HOME;
}

export function setHomeAirport(code: string) {
  localStorage.setItem(STORAGE_KEY, code);
  listeners.forEach((listener) => listener());
}

export function subscribeToHome(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Subscribes to a screen's state and keeps it on the current home while the screen is open. */
export function subscribeWithHome<T>(store: HistoryStore<T>, withCurrentHome: (state: T) => T) {
  return (listener: () => void) => {
    const unsubscribe = store.subscribe(listener);
    const unsubscribeHome = subscribeToHome(() => store.set(withCurrentHome(store.get())));
    return () => {
      unsubscribeHome();
      unsubscribe();
    };
  };
}
