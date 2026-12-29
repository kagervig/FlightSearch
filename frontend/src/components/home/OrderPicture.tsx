/** Every order of the same cities is priced in turn, ending on the cheapest. */

import { memo } from "react";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import type { Trip } from "@/lib/trips";
import { cn } from "@/lib/utils";

const ORDER_MS = 550;
const REST_MS = 1900;

export const orderLength = (trips: Trip[]) => trips.length * ORDER_MS + REST_MS;

export const listCities = (trip: Trip) => trip.stops.map((s) => cityOf(s.code)).join(", ");

export const cheapestOf = (trips: Trip[]) => trips.reduce((best, trip) => (trip.price < best.price ? trip : best));

export const OrderPicture = memo(function OrderPicture({ trips, clock }: { trips: Trip[]; clock: number }) {
  const checked = Math.floor(clock / ORDER_MS);
  const isDone = checked >= trips.length;
  const shown = isDone ? cheapestOf(trips) : trips[checked];
  const dearest = Math.max(...trips.map((t) => t.price));
  return (
    <div className="flex min-h-52 flex-1 flex-col border-b-2 border-(--d-ink) px-6 pt-5">
      <p className="flex items-baseline justify-between gap-3 font-semibold">
        <span className="min-w-0 truncate">{isDone && "Best: "}{listCities(shown)}</span>
        <span className="display-type text-[1.7rem] leading-none font-bold tabular-nums">{formatMoney(shown.price)}</span>
      </p>
      <div className="mt-3 flex flex-1 items-end gap-1.5">
        {trips.map((trip, i) => (
          <span
            key={trip.id}
            className={cn("flex-1 rounded-t-md", trip === shown ? "bg-(--d-action)" : i < checked ? "bg-(--d-ink)" : "bg-(--d-line)")}
            style={{ height: `${(trip.price / dearest) * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
});
