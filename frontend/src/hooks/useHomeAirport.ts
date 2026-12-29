"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_HOME, getHomeAirport, subscribeToHome } from "@/lib/homeAirport";

/** The airport every search starts from. */
export function useHomeAirport(): string {
  return useSyncExternalStore(subscribeToHome, getHomeAirport, () => DEFAULT_HOME);
}
