/** Every order of the same cities is checked in turn on a globe, ending on the cheapest. */

import { memo, useMemo } from "react";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import type { Trip } from "@/lib/trips";
import { ScanGlobe } from "./ScanGlobe";

const ORDER_MS = 45;
const REST_MS = 2600;
/** Orders still fading out behind the one being checked. */
const TRAIL = 5;

export const orderLength = (trips: Trip[]) => trips.length * ORDER_MS + REST_MS;

export const listCities = (trip: Trip) => trip.stops.map((s) => cityOf(s.code)).join(", ");

export const cheapestOf = (trips: Trip[]) => trips.reduce((best, trip) => (trip.price < best.price ? trip : best));

export const OrderPicture = memo(function OrderPicture({ trips, clock }: { trips: Trip[]; clock: number }) {
  const cheapestSoFar = useMemo(() => {
    const cheapest: Trip[] = [];
    trips.forEach((trip, i) => cheapest.push(i > 0 && cheapest[i - 1].price <= trip.price ? cheapest[i - 1] : trip));
    return cheapest;
  }, [trips]);
  const checked = Math.min(trips.length, Math.floor(clock / ORDER_MS) + 1);
  const isDone = clock >= trips.length * ORDER_MS;
  const best = cheapestSoFar[checked - 1];
  const checking = useMemo(
    () => (isDone ? [] : trips.slice(Math.max(0, checked - TRAIL), checked).map((t) => t.codes)),
    [trips, checked, isDone]
  );

  return (
    // The picture keeps its colors at night, so its labels do too
    <div className="flex min-h-52 flex-1 flex-col bg-[#0b2e36] pt-4 text-white">
      <p className="flex items-baseline justify-between gap-3 px-6 font-semibold">
        <span className="min-w-0 text-[clamp(13px,3.6cqw,17px)] whitespace-nowrap tabular-nums">{isDone ? `Cheapest of ${trips.length} orders` : `Checking ${checked} of ${trips.length} orders`}</span>
        <span className="display-type text-[1.7rem] leading-none font-bold tabular-nums">{formatMoney(best.price)}</span>
      </p>
      <ScanGlobe best={best.codes} checking={checking} turned={checked / trips.length} isDone={isDone} className="min-h-0 flex-1 overflow-hidden" />
    </div>
  );
});
