"use client";

/**
 * Checks every order on screen. The posters hold the best order so far and
 * rearrange only when a better one turns up; the map and bars show each check.
 */

import { useMemo, useRef } from "react";
import { FlightList } from "@/components/design/a/FlightList";
import { TripStrip } from "@/components/design/a/TripStrip";
import { OrderBars, type BarMark } from "@/components/design/c/OrderBars";
import { useSearchReplay } from "@/components/design/c/useSearchReplay";
import { BookNow } from "@/components/design/shared/BookNow";
import { CopyText } from "@/components/design/shared/CopyItinerary";
import { RouteSketch } from "@/components/design/shared/RouteSketch";
import { toTripText } from "@/lib/routePlan";
import { addCityCosts, cityOf, formatFare, searchTrips, MAX_STOPS, type SortBy, type Stop, type Trip } from "@/lib/sampleRouting";
import { cn, formatDuration } from "@/lib/utils";
import { TripSummary } from "./TripSummary";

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
  /** Left out while the form has no cities to search for. */
  onUpdate?: () => void;
}

function listCities(trip: Trip): string {
  return trip.stops.map((s) => cityOf(s.code)).join(", ");
}

function lowestIndex(orders: Trip[], measure: (t: Trip) => number): number {
  return orders.reduce((best, order, i) => (measure(order) < measure(orders[best]) ? i : best), 0);
}

/** Points out the cheapest and the shortest trip, or the one trip that is both. */
function marksFor(orders: Trip[]): BarMark[] {
  const [cheapest, shortest] = [lowestIndex(orders, (t) => t.price), lowestIndex(orders, (t) => t.minutes)];
  if (cheapest === shortest) return [{ index: cheapest, label: "Cheapest and shortest" }];
  return [{ index: shortest, label: "Shortest" }, { index: cheapest, label: "Cheapest" }];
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

export function OrderCheck({ search, isOutdated, onAddCity, onUpdate }: OrderCheckProps) {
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
  const bestIndex = lowestIndex(orders.slice(0, checkedCount), measure);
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
    status = `${isByPrice ? "Cheapest" : "Quickest"} of ${orders.length} route ${orders.length === 1 ? "option" : "options"}`;
    detail = describeSaving(best, orders, sortBy);
  }

  const headingRef = useRef<HTMLHeadingElement>(null);

  /** These controls replace themselves, so the keyboard goes back to the result. */
  function withFocus(action: () => void) {
    return () => {
      action();
      headingRef.current?.focus({ preventScroll: true });
    };
  }

  return (
    <div>
      {isOutdated && (
        <div role="status" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 bg-(--d-mark) px-5 py-3">
          <p className="font-semibold">You’ve changed the trip above. This result is for your last search.</p>
          {onUpdate ? (
            <button type="button" onClick={onUpdate} className={PRIMARY}>Update result</button>
          ) : (
            <p className="flex min-h-12 items-center">Add at least one city to update.</p>
          )}
        </div>
      )}
      <div className={cn(WRAP, "grid gap-x-10 gap-y-6 py-6 lg:grid-cols-[minmax(0,1fr)_400px]")}>
        <div className="flex flex-col">
          <h2 ref={headingRef} tabIndex={-1} data-result-heading className="self-start text-lg font-semibold">{status}</h2>
          <p className={cn("design-display text-6xl leading-tight font-bold tabular-nums", isOutdated && "text-(--d-soft) line-through decoration-2")}>{formatValue(measure(shown))}</p>
          <p className={cn("min-h-14 text-lg sm:min-h-7", isDone && "font-semibold")}>{detail}</p>
          <p role="status" className="sr-only">
            {isDone && `${status}: ${formatValue(measure(best))}. ${listCities(best)}. ${detail}`}
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            {isPlaying && <button type="button" onClick={withFocus(finish)} className={SECONDARY}>Skip to the best</button>}
            {isScrubbing && <button type="button" onClick={withFocus(finish)} className={PRIMARY}>Back to the best route</button>}
            {isDone && (
              <>
                <BookNow disabled={isOutdated} />
                <CopyText text={toTripText(best)} disabled={isOutdated} className={cn(SECONDARY, "disabled:opacity-50")} />
                <button type="button" onClick={withFocus(replay)} className={SECONDARY}>Watch the check again</button>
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
              noun="Route option"
              marks={isPlaying || orders.length === 1 ? [] : marksFor(orders)}
            />
            <p className="mt-2 text-(--d-soft)">
              One bar per route option; lower is {isByPrice ? "cheaper" : "less time travelling"}. Drag across to inspect any of them.
            </p>
          </div>
        </div>
        <RouteSketch
          trip={isPlaying ? current : shown}
          isNumbered={!isPlaying}
          className="h-64 overflow-hidden rounded-2xl bg-(--d-ground) lg:h-auto"
        />
      </div>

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
          <div className="grid items-start gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <FlightList trip={best} />
            <TripSummary trip={best} isOutdated={isOutdated} />
          </div>
        </div>
      )}
    </div>
  );
}
