/** Every flight of a trip, in order, with airports, times, airline and fare. */

import { FlightFacts } from "@/components/shared/FlightFacts";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import { formatDay } from "@/lib/dates";
import { flightsOf, type Trip } from "@/lib/trips";

export function FlightList({ trip }: { trip: Trip }) {
  return (
    <ol className="divide-y divide-(--d-line)">
      {flightsOf(trip).map((flight) => (
        <li
          key={flight.from}
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-2 py-5 md:grid-cols-[10rem_minmax(0,1fr)_auto]"
        >
          <p>
            <span className="block text-lg leading-tight font-bold">{cityOf(flight.from)} to {cityOf(flight.to)}</span>
            <span className="mt-1 block">{formatDay(flight.date, { weekday: "short" })}</span>
          </p>
          <p className="text-right text-lg leading-tight font-bold tabular-nums md:order-last">{formatMoney(flight.price)}</p>
          <FlightFacts flight={flight} className="max-md:col-span-2" />
        </li>
      ))}
    </ol>
  );
}
