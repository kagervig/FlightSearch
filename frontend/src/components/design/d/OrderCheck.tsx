"use client";

/**
 * Checks every order on screen. The posters hold the best order so far and
 * rearrange only when a better one turns up; the map and bars show each check.
 */

import { useMemo } from "react";
import { FlightList } from "@/components/design/a/FlightList";
import { TripStrip } from "@/components/design/a/TripStrip";
import { OrderBars } from "@/components/design/c/OrderBars";
import { useSearchReplay } from "@/components/design/c/useSearchReplay";
import { CopyItinerary } from "@/components/design/shared/CopyItinerary";
import { RouteSketch } from "@/components/design/shared/RouteSketch";
import { addCityCosts, cityOf, formatFare, searchTrips, MAX_STOPS, type SortBy, type Stop, type Trip } from "@/lib/sampleRouting";
import { cn, formatDuration } from "@/lib/utils";

const SUGGESTION_COUNT = 5;
const WRAP = "mx-auto max-w-[1240px] px-5 sm:px-8";
const PRIMARY = "min-h-12 rounded-full bg-(--d-action) px-6 font-semibold text-(--d-on-action) hover:opacity-90";
const SECONDARY = "min-h-12 rounded-full border-2 border-(--d-ink) px-5 font-semibold hover:bg-(--d-mark)";

export interface TripSearch {
  home: string;
  stops: Stop[];
  date: string;
  sortBy: SortBy;
}

interface OrderCheckProps {
  search: TripSearch;
  /** True when the form no longer matches the trip that was checked. */
  isOutdated: boolean;
  onAddCity: (code: string) => void;
}

function listCities(trip: Trip): string {
  return trip.stops.map((s) => cityOf(s.code)).join(", ");
}

/** States the saving against the order the user typed, including when there is none. */
function describeSaving(best: Trip, orders: Trip[], sortBy: SortBy): string {
  if (orders.length === 1) return "One city has only one order. Add another to give us something to compare.";
  const measure = (t: Trip) => (sortBy === "price" ? t.price : t.minutes);
  const saving = measure(orders[0]) - measure(best);
  if (saving === 0) {
    return `Your order was already the ${sortBy === "price" ? "cheapest" : "quickest"} of all ${orders.length}.`;
  }
  return sortBy === "price"
    ? `${formatFare(saving)} less than the order you added them in`
    : `${formatDuration(saving)} less travel than the order you added them in`;
}

export function OrderCheck({ search, isOutdated, onAddCity }: OrderCheckProps) {
  const { home, stops, date, sortBy } = search;
  const isByPrice = sortBy === "price";
  const measure = (t: Trip) => (isByPrice ? t.price : t.minutes);
  const formatValue = isByPrice ? formatFare : formatDuration;

  const orders = useMemo(() => searchTrips(home, stops, date), [home, stops, date]);
  const extras = useMemo(
    () => (stops.length < MAX_STOPS ? addCityCosts(home, stops, date).slice(0, SUGGESTION_COUNT) : []),
    [home, stops, date]
  );
  const { step, isPlaying, isScrubbing, scrubTo, replay, finish } = useSearchReplay(JSON.stringify(search), orders.length);

  // Scrubbing compares against the final winner; the replay only knows what it has checked
  const checkedCount = isScrubbing ? orders.length : step + 1;
  const bestIndex = orders
    .slice(0, checkedCount)
    .reduce((best, order, i) => (measure(order) < measure(orders[best]) ? i : best), 0);
  const best = orders[bestIndex];
  const current = orders[step];
  const shown = isScrubbing ? current : best;
  const isDone = !isPlaying && !isScrubbing;
  const overBest = measure(current) - measure(best);

  let status = `Checking ${step + 1} of ${orders.length} route options. Best so far`;
  let detail = `Now trying ${listCities(current)}, ${formatValue(measure(current))}`;
  if (isScrubbing) {
    status = `Route option ${step + 1} of ${orders.length}`;
    detail = overBest === 0 ? "This is the best route" : `${formatValue(overBest)} more than the best route`;
  } else if (isDone) {
    status = `${orders.length} route ${orders.length === 1 ? "option" : "options"} checked. ${isByPrice ? "Cheapest" : "Quickest"}`;
    detail = describeSaving(best, orders, sortBy);
  }

  return (
    <div>
      <div className={cn(WRAP, "grid gap-x-10 gap-y-6 py-6 lg:grid-cols-[minmax(0,1fr)_400px]")}>
        <div className="flex flex-col">
          <h2 className="text-lg font-semibold">{status}</h2>
          <p className="design-display text-6xl leading-tight font-bold tabular-nums">{formatValue(measure(shown))}</p>
          <p className={cn("min-h-14 text-lg sm:min-h-7", isDone && "font-semibold")}>{detail}</p>
          <p role="status" className="sr-only">
            {isDone && `${status}: ${formatValue(measure(best))}. ${listCities(best)}. ${detail}`}
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {isPlaying && <button type="button" onClick={finish} className={SECONDARY}>Skip to the best</button>}
            {isScrubbing && <button type="button" onClick={finish} className={PRIMARY}>Back to the best route</button>}
            {isDone && (
              <>
                <CopyItinerary trip={best} className={PRIMARY} />
                <button type="button" onClick={replay} className={SECONDARY}>Watch the check again</button>
              </>
            )}
          </div>
          <div className="mt-5">
            <OrderBars
              orders={orders}
              step={step}
              bestIndex={bestIndex}
              onScrub={scrubTo}
              measure={measure}
              formatValue={formatValue}
            />
            <p className="mt-2 text-(--d-soft)">
              One bar per route option; shorter is {isByPrice ? "cheaper" : "quicker"}. The highlighted bar is the best. Drag across to inspect any of them.
            </p>
          </div>
        </div>
        <RouteSketch
          trip={isPlaying ? current : shown}
          isNumbered={!isPlaying}
          className="h-64 overflow-hidden rounded-2xl bg-(--d-ground) lg:h-auto"
        />
      </div>

      {isOutdated && (
        <p className="bg-(--d-mark) py-3 text-center font-semibold">
          You’ve changed the trip above. Search again to update this result.
        </p>
      )}
      <TripStrip trip={shown} />

      {isDone && (
        <div className={cn(WRAP, "py-12")}>
          {extras.length > 0 && (
            <div className="mb-12 flex flex-wrap items-center gap-2">
              <h3 className="mr-2 text-lg font-semibold">Add one more city</h3>
              {extras.map(({ code, extra }) => (
                <button key={code} type="button" disabled={isOutdated} onClick={() => onAddCity(code)} className={cn(SECONDARY, "disabled:opacity-50")}>
                  {cityOf(code)} {extra < 0 ? `saves ${formatFare(-extra)}` : `+${formatFare(extra)}`}
                </button>
              ))}
            </div>
          )}
          <h3 className="design-display mb-2 text-3xl font-bold">Your flights</h3>
          <FlightList trip={best} />
        </div>
      )}
    </div>
  );
}
