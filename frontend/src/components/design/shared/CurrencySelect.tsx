"use client";

/** Currency menu for the nav bar. The browser's own list lies invisibly over a short label. */

import { ChevronDown } from "lucide-react";
import { CURRENCIES, setCurrency, type CurrencyCode } from "@/lib/currency";
import { useCurrency } from "./useCurrency";

export function CurrencySelect() {
  const currency = useCurrency();
  return (
    <span className="relative flex min-h-11 items-center gap-1 rounded-lg px-1 font-semibold focus-within:outline-3 focus-within:outline-(--d-ink) hover:underline">
      <span aria-hidden="true">{currency}</span>
      <ChevronDown aria-hidden="true" className="h-4 w-4" />
      <select
        aria-label="Currency"
        value={currency}
        onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
        className="absolute inset-0 h-full w-full cursor-pointer text-base opacity-0"
      >
        {CURRENCIES.map(({ code, name }) => (
          <option key={code} value={code} className="bg-white text-black">{code}, {name}</option>
        ))}
      </select>
    </span>
  );
}
