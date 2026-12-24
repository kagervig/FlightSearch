"use client";

import { useSyncExternalStore } from "react";
import { getHomeAirport, subscribeToHome } from "@/lib/homeAirport";
import { SAMPLE_HOME } from "@/lib/sampleRouting";

/** The airport every search starts from. */
export function useHomeAirport(): string {
  return useSyncExternalStore(subscribeToHome, getHomeAirport, () => SAMPLE_HOME);
}
