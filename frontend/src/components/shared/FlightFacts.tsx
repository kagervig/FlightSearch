/** Everything needed to judge one flight: airports, local times, airline, duration and stops. */

import { formatDay } from "@/lib/dates";
import { countStops, describeDayShift, type Flight } from "@/lib/flights";
import { cn, formatDuration } from "@/lib/utils";

interface FlightFactsProps {
  flight: Flight;
  showDate?: boolean;
  className?: string;
}

function End({ time, note, code, name }: { time: string; note?: string; code: string; name: string }) {
  return (
    <span className="min-w-0">
      <span className="block text-lg leading-tight font-bold tabular-nums">
        {time} <span className="font-semibold">{code}</span>
      </span>
      <span className="block text-sm leading-snug text-(--d-soft)">{name}</span>
      {note && <span className="block text-sm font-semibold">Lands {note}</span>}
    </span>
  );
}

/** A live fare from a list of cities, which has no times until it is picked. */
function Outline({ flight }: { flight: Flight }) {
  return (
    <>
      <span className="block font-semibold">
        {formatDuration(flight.minutes)}, {countStops(flight).toLowerCase()}{flight.airline && `, ${flight.airline}`}
      </span>
      <span className="block text-sm text-(--d-soft)">Pick it to see times</span>
    </>
  );
}

export function FlightFacts({ flight, showDate, className }: FlightFactsProps) {
  if (!flight.departureTime) {
    return (
      <span className={cn("block", className)}>
        {showDate && <span className="mb-1 block font-semibold">{formatDay(flight.date, { weekday: "short" })}</span>}
        <Outline flight={flight} />
      </span>
    );
  }
  return (
    <span className={cn("block", className)}>
      {showDate && <span className="mb-1 block font-semibold">{formatDay(flight.date, { weekday: "short" })}</span>}
      <span className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-3">
        <End time={flight.departureTime} code={flight.from} name={flight.fromName} />
        <span className="pt-0.5 text-center text-sm leading-tight">
          <span className="block font-semibold">{formatDuration(flight.minutes)}</span>
          <span aria-hidden="true" className="my-1 block h-0.5 min-w-14 bg-(--d-ink)" />
          <span className="block">{[countStops(flight), ...(flight.via ?? [])].join(", ")}</span>
        </span>
        <End time={flight.arriveTime} note={describeDayShift(flight)} code={flight.to} name={flight.toName} />
      </span>
      <span className="mt-1 block text-sm">
        {flight.airline}, {flight.flightNumber}
        {flight.isStored && <strong className="block">Not a live price</strong>}
      </span>
    </span>
  );
}
