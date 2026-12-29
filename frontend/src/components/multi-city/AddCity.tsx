"use client";

/** The cities that change the fare least if added to the trip. They are priced after the result is on screen. */

import { useDeferredValue, useMemo } from "react";
import { SECONDARY } from "@/components/shared/buttonStyles";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import { addCityCosts } from "@/lib/trips";
import type { TripSearch } from "./OrderCheck";

const SUGGESTION_COUNT = 5;

interface AddCityProps {
  search: TripSearch;
  disabled: boolean;
  onAdd: (code: string) => void;
}

export function AddCity({ search, disabled, onAdd }: AddCityProps) {
  // Null on the first render, so the result appears without waiting for these prices
  const ready = useDeferredValue(search, null);
  const costs = useMemo(
    () => (ready ? addCityCosts(ready.home, ready.stops, ready.date).slice(0, SUGGESTION_COUNT) : null),
    [ready]
  );
  if (costs?.length === 0) return null;
  return (
    <div className="mb-12 flex min-h-12 flex-wrap items-center gap-2">
      <h3 className="mr-2 text-lg font-semibold">Add one more city</h3>
      {costs?.map(({ code, extra }) => (
        <button key={code} type="button" disabled={disabled} onClick={() => onAdd(code)} className={SECONDARY}>
          {cityOf(code)} {extra < 0 ? `saves ${formatMoney(-extra)}` : `+${formatMoney(extra)}`}
        </button>
      ))}
    </div>
  );
}
