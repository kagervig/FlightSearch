"use client";

import { useSyncExternalStore } from "react";
import { getCurrency, subscribeToCurrency, type CurrencyCode } from "@/lib/currency";

/** The currency in use. A screen that shows fares calls this at its top, so a change redraws every price below. */
export function useCurrency(): CurrencyCode {
  return useSyncExternalStore(subscribeToCurrency, getCurrency, () => "USD");
}
