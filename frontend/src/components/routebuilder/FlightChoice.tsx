/** One selectable row: a city or time of day, its flights, and what it costs. */

import { ChevronRight } from "lucide-react";
import { Poster } from "@/components/posters/Poster";
import { FlightFacts } from "@/components/shared/FlightFacts";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import type { Flight } from "@/lib/flights";
import { BudgetTag } from "./BudgetTag";

interface FlightChoiceProps {
  /** One flight, or an outbound and return pair. */
  flights: Flight[];
  price: number;
  /** Shows the destination's poster and name, for lists that compare cities. */
  hasCity?: boolean;
  note?: string;
  fareLeft: number | null;
  /** Also says when the fare is within budget, for the flight that ends the trip. */
  hasBudgetTag?: boolean;
  onPick: () => void;
}

export function FlightChoice({ flights, price, hasCity, note, fareLeft, hasBudgetTag, onPick }: FlightChoiceProps) {
  const city = cityOf(flights[0].to);
  const over = fareLeft === null ? 0 : price - fareLeft;
  return (
    <li>
      <button
        type="button"
        data-city={hasCity ? flights[0].to : undefined}
        onClick={onPick}
        className="group flex h-full w-full items-stretch gap-4 rounded-2xl border-2 border-(--d-line) p-3 text-left hover:border-(--d-ink) hover:bg-(--d-mark) active:border-(--d-ink) active:bg-(--d-mark)"
      >
        {hasCity && (
          <span className="relative hidden w-24 shrink-0 overflow-hidden rounded-xl sm:block">
            <Poster code={flights[0].to} className="absolute inset-0" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="mb-2 flex items-baseline justify-between gap-3">
            <span className="display-type text-2xl leading-tight font-bold">
              {hasCity ? city : `${flights[0].airline} at ${flights[0].departureTime}`}
            </span>
            <span className="shrink-0 text-right">
              <span className="display-type text-2xl leading-tight font-bold tabular-nums">{formatMoney(price)}</span>
              {flights.length > 1 && <span className="ml-1">return</span>}
              <ChevronRight aria-hidden="true" className="-mr-1 ml-1 inline h-5 w-5 align-[-0.1em]" />
              {fareLeft !== null && (over > 0 || hasBudgetTag) && <BudgetTag left={-over} className="mt-1 ml-auto block w-fit" />}
            </span>
          </span>
          <span className="block space-y-3">
            {flights.map((flight) => (
              <FlightFacts key={flight.from} flight={flight} showDate={flights.length > 1} />
            ))}
          </span>
          {note && <span className="mt-2 block text-sm font-semibold">{note}</span>}
        </span>
      </button>
    </li>
  );
}
