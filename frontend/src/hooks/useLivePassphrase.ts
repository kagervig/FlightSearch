"use client";

import { useSyncExternalStore } from "react";
import { getPassphrase, subscribeToPassphrase } from "@/lib/liveData";

/** The live fares passphrase, or null while database fares are in use. */
export function useLivePassphrase(): string | null {
  return useSyncExternalStore(subscribeToPassphrase, getPassphrase, () => null);
}
