/** Every flight of a trip, in order, with airports, times, airline and fare. */

import { FlightFacts } from "@/components/design/shared/FlightFacts";
import { flightsOf } from "@/lib/sampleFlights";
import { cityOf, formatFare, type Trip } from "@/lib/sampleRouting";

export function FlightList({ trip }: { trip: Trip }) {
  return (
    <ol className="divide-y divide-(--d-line)">
      {flightsOf(trip).map((flight) => (
        <li key={flight.from} className="grid gap-x-10 gap-y-2 py-5 md:grid-cols-[1fr_minmax(0,32rem)]">
          <p className="flex justify-between gap-4 text-lg font-bold">
            <span>{cityOf(flight.from)} to {cityOf(flight.to)}</span>
            <span className="tabular-nums">{formatFare(flight.price)}</span>
          </p>
          <FlightFacts flight={flight} showDate />
        </li>
      ))}
    </ol>
  );
}
