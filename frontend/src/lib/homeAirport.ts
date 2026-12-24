/** The airport every search starts from. Set once, kept in this browser, and shared by all the tools. */

import type { HistoryStore } from "./historyStore";
import { PLAN_AIRPORTS } from "./routePlan";
import { SAMPLE_HOME } from "./sampleRouting";

const STORAGE_KEY = "cityhopper_home";
const listeners = new Set<() => void>();

export function getHomeAirport(): string {
  const saved = localStorage.getItem(STORAGE_KEY);
  return PLAN_AIRPORTS.find((a) => a.code === saved)?.code ?? SAMPLE_HOME;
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
