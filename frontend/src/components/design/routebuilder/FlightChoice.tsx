/** One selectable row: a city or time of day, its flights, and what it costs. */

import type { Flight } from "@/lib/sampleFlights";
import { cityOf, formatFare } from "@/lib/sampleRouting";
import { FlightFacts } from "./FlightFacts";
import { Poster } from "./Poster";

interface FlightChoiceProps {
  /** One flight, or an outbound and return pair. */
  flights: Flight[];
  price: number;
  /** Shows the destination's poster and name, for lists that compare cities. */
  hasCity?: boolean;
  fareLeft: number | null;
  onPick: () => void;
}

export function FlightChoice({ flights, price, hasCity, fareLeft, onPick }: FlightChoiceProps) {
  const city = cityOf(flights[0].to);
  const over = fareLeft === null ? 0 : price - fareLeft;
  return (
    <li>
      <button
        type="button"
        onClick={onPick}
        className="group flex h-full w-full items-stretch gap-4 rounded-2xl border-2 border-(--d-line) p-3 text-left hover:border-(--d-ink) hover:bg-(--d-mark)"
      >
        {hasCity && (
          <span className="relative hidden w-24 shrink-0 overflow-hidden rounded-xl sm:block">
            <Poster code={flights[0].to} className="absolute inset-0" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="mb-2 flex items-baseline justify-between gap-3">
            <span className="design-display text-2xl leading-tight font-bold">
              {hasCity ? city : `${flights[0].airline} at ${flights[0].departureTime}`}
            </span>
            <span className="text-right">
              <span className="design-display text-2xl leading-tight font-bold tabular-nums">{formatFare(price)}</span>
              {flights.length > 1 && <span className="ml-1">return</span>}
              {over > 0 && <span className="block text-sm font-bold text-(--d-action)">{formatFare(over)} over budget</span>}
            </span>
          </span>
          <span className="block space-y-3">
            {flights.map((flight) => (
              <FlightFacts key={flight.from} flight={flight} showDate={flights.length > 1} />
            ))}
          </span>
        </span>
      </button>
    </li>
  );
}
