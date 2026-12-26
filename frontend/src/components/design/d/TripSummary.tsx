/** The finished trip at a glance, beside its list of flights. */

import { BookNow } from "@/components/design/shared/BookNow";
import { formatDay, formatFare, type Trip } from "@/lib/sampleRouting";
import { formatDuration } from "@/lib/utils";

export function TripSummary({ trip, isOutdated }: { trip: Trip; isOutdated: boolean }) {
  const nights = trip.stops.reduce((sum, stop) => sum + stop.nights, 0);
  const lastLeg = trip.legs[trip.legs.length - 1];
  const facts = [
    { label: "Leave", value: formatDay(trip.legs[0].date, { weekday: "short" }) },
    { label: "Home", value: formatDay(lastLeg.arrivalDate, { weekday: "short" }) },
    { label: "Nights away", value: nights },
    { label: "Flights", value: trip.legs.length },
    { label: "Time travelling", value: formatDuration(trip.minutes) },
  ];
  return (
    <aside aria-label="Trip total" className="rounded-2xl bg-(--d-ground) p-6 lg:sticky lg:top-6">
      <p className="text-lg font-semibold">Total</p>
      <p className="design-display text-5xl leading-tight font-bold tabular-nums">{formatFare(trip.price)}</p>
      <dl className="mt-4 mb-6 space-y-2">
        {facts.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4">
            <dt>{label}</dt>
            <dd className="font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <BookNow disabled={isOutdated} />
    </aside>
  );
}
