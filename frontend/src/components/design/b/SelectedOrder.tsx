/** Timetable for the selected order. */

import { CopyItinerary } from "@/components/design/shared/CopyItinerary";
import { cityOf, formatDay, formatFare, type Trip } from "@/lib/sampleRouting";
import { formatDuration } from "@/lib/utils";

export function SelectedOrder({ trip }: { trip: Trip }) {
  return (
    <section aria-labelledby="selected-title">
      <div className="flex items-end justify-between gap-4">
        <h2 id="selected-title" className="design-display text-2xl leading-tight font-bold">
          {trip.stops.map((s) => cityOf(s.code)).join(", ")}
        </h2>
        <p className="design-display text-5xl leading-none font-extrabold tabular-nums" aria-live="polite">
          {formatFare(trip.price)}
        </p>
      </div>
      <ol className="design-display mt-4 border-t-2 border-(--d-ink) text-lg tabular-nums">
        {trip.legs.map((leg) => (
          <li key={leg.from} className="grid grid-cols-[3.6rem_1fr_auto_3.4rem] items-baseline gap-x-3 border-b border-(--d-line) py-2">
            <span>{formatDay(leg.date)}</span>
            <span className="font-bold">{leg.from} to {leg.to}</span>
            <span>{leg.departureTime} to {leg.arriveTime}{leg.dayShift > 0 && " +1"}</span>
            <span className="text-right font-bold">{formatFare(leg.price)}</span>
            <span className="col-start-2 col-end-4 text-base text-(--d-soft)">
              {formatDuration(leg.minutes)}, {leg.via ? `1 stop in ${cityOf(leg.via)}` : "direct"}
            </span>
          </li>
        ))}
      </ol>
      <CopyItinerary trip={trip} className="mt-4 min-h-12 w-full bg-(--d-action) px-5 text-lg font-bold text-(--d-on-action) hover:opacity-90" />
    </section>
  );
}
