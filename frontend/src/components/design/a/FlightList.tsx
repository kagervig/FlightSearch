/** Every flight of a trip, in order, with times and fares. */

import { cityOf, formatDay, formatFare, type Trip } from "@/lib/sampleRouting";

export function FlightList({ trip }: { trip: Trip }) {
  return (
    <ol className="divide-y divide-(--d-line)">
      {trip.legs.map((leg) => (
        <li key={leg.from} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-4 sm:grid-cols-[7rem_1fr_11rem_5rem]">
          <span className="text-(--d-soft)">{formatDay(leg.date, { weekday: "short" })}</span>
          <span className="order-first text-lg font-bold sm:order-none">{cityOf(leg.from)} to {cityOf(leg.to)}</span>
          <span className="tabular-nums">
            {leg.departureTime} to {leg.arriveTime}
            {leg.dayShift > 0 && " next day"}
            {leg.via && <span className="block text-(--d-soft)">1 stop in {cityOf(leg.via)}</span>}
          </span>
          <span className="text-right font-bold tabular-nums">{formatFare(leg.price)}</span>
        </li>
      ))}
    </ol>
  );
}
