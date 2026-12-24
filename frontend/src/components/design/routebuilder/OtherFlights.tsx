/** Every flight on one route and day, for swapping the one that was picked. */

import { FlightFacts } from "@/components/design/shared/FlightFacts";
import { flightsBetween, type Flight } from "@/lib/sampleFlights";
import { formatFare } from "@/lib/sampleRouting";

export function OtherFlights({ flight, onPick }: { flight: Flight; onPick: (variant: number) => void }) {
  return (
    <ul className="divide-y divide-(--d-line) border-t border-(--d-line)">
      {flightsBetween(flight.from, flight.to, flight.date).map((other) => {
        const isPicked = other.variant === flight.variant;
        return (
          <li key={other.variant}>
            <button
              type="button"
              aria-pressed={isPicked}
              onClick={() => onPick(other.variant)}
              className="w-full px-2 py-3 text-left hover:bg-(--d-mark) active:bg-(--d-mark)"
            >
              <span className="mb-1 flex justify-between font-bold">
                <span>{isPicked ? "Your flight" : "Switch to this"}</span>
                <span className="tabular-nums">{formatFare(other.price)}</span>
              </span>
              <FlightFacts flight={other} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
