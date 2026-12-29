"use client";

/** Shows a search's result once every order has live prices, and otherwise says what is missing. */

import { PRIMARY } from "@/components/shared/buttonStyles";
import { useFaresVersion } from "@/hooks/useLiveFares";
import { getFlightSource } from "@/lib/flightSource";
import { estimateSearches } from "@/lib/liveTrips";
import { searchTrips } from "@/lib/trips";
import type { TripSearch } from "./OrderCheck";

interface LiveResultProps {
  search: TripSearch;
  onSearch: (search: TripSearch) => void;
  children: React.ReactNode;
}

export function LiveResult({ search, onSearch, children }: LiveResultProps) {
  useFaresVersion();
  if (!getFlightSource().live) return children;
  const { home, stops, date } = search;
  const searchesNeeded = estimateSearches(home, stops, date);
  if (searchesNeeded === 0 && searchTrips(home, stops, date).length > 0) return children;
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8">
      <h2 tabIndex={-1} data-result-heading className="display-type text-2xl font-bold">
        {searchesNeeded > 0 ? "This trip needs live prices" : "No live flights for this trip"}
      </h2>
      <p className="mt-2 mb-4 max-w-[60ch]">
        {searchesNeeded > 0
          ? `Finding them takes about ${searchesNeeded} paid ${searchesNeeded === 1 ? "search" : "searches"}.`
          : "Every order has a leg that nobody flies on its date. Try another date, or swap a city."}
      </p>
      {searchesNeeded > 0 && <button type="button" onClick={() => onSearch(search)} className={PRIMARY}>Get live prices</button>}
    </div>
  );
}
