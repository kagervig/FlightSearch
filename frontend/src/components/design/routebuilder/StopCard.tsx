"use client";

/** One stay: the flight that gets there, how long it lasts, and the ways to change either. */

import { useState } from "react";
import { X } from "lucide-react";
import { NightsStepper } from "@/components/design/shared/NightsStepper";
import type { Segment } from "@/lib/routePlan";
import { describeStops, flightsBetween, type Flight } from "@/lib/sampleFlights";
import { cityOf, formatFare } from "@/lib/sampleRouting";
import { cn, formatDuration } from "@/lib/utils";
import { FlightFacts } from "./FlightFacts";
import { Poster } from "./Poster";
import { TEXT_BUTTON } from "./styles";
import type { RoutePlanner } from "./useRoutePlan";

interface StopCardProps {
  planner: RoutePlanner;
  index: number;
  segment: Segment;
  /** The city the next search leaves from gets the poster, so the current place stands out. */
  isLatest: boolean;
}

function OtherFlights({ flight, onPick }: { flight: Flight; onPick: (variant: number) => void }) {
  return (
    <ul className="divide-y divide-(--d-line) border-t border-(--d-line)">
      {flightsBetween(flight.from, flight.to, flight.date).map((other) => (
        <li key={other.variant}>
          <button
            type="button"
            aria-pressed={other.variant === flight.variant}
            onClick={() => onPick(other.variant)}
            className="flex min-h-14 w-full items-center justify-between gap-3 py-2 text-left hover:underline aria-pressed:font-bold"
          >
            <span>
              {other.departureTime} to {other.arriveTime}, {other.airline}
              <span className="block text-sm">
                {formatDuration(other.minutes)}, {describeStops(other)}
              </span>
            </span>
            <span className="tabular-nums">{formatFare(other.price)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function StopCard({ planner, index, segment, isLatest }: StopCardProps) {
  const { plan, setNights, setVariant, remove } = planner;
  const [isChanging, setIsChanging] = useState(false);
  const stop = plan.stops[index];
  const city = cityOf(stop.code);
  const flight = segment.kind === "flight" ? segment.flight : undefined;

  return (
    <li className={cn("overflow-hidden rounded-2xl border-2", isLatest ? "border-(--d-ink)" : "border-(--d-line)")}>
      {isLatest && (
        <div className="relative h-28 overflow-hidden">
          <Poster code={stop.code} className="absolute inset-0" />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="design-display text-2xl leading-tight font-bold">{city}</h3>
          <div className="flex items-start">
            {flight && <span className="text-lg leading-tight font-bold tabular-nums">{formatFare(flight.price)}</span>}
            <button
              type="button"
              aria-label={`Remove ${city}`}
              onClick={() => remove(index)}
              className="-mt-2.5 -mr-3 flex h-11 w-11 items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        {flight ? (
          <FlightFacts flight={flight} showDate className="mt-1" />
        ) : (
          <p className="mt-1">Overland from {segment.kind === "overland" && cityOf(segment.from)}, not in the total</p>
        )}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2">
          <NightsStepper
            stop={stop}
            onChange={(nights) => setNights(index, nights)}
            className="-ml-3 font-semibold"
            buttonClassName="w-11"
          />
          {flight && (
            <button
              type="button"
              aria-expanded={isChanging}
              onClick={() => setIsChanging((open) => !open)}
              className={cn(TEXT_BUTTON, "-mr-2")}
            >
              Other flights<span className="sr-only"> to {city}</span>
            </button>
          )}
        </div>
        {flight && isChanging && (
          <OtherFlights
            flight={flight}
            onPick={(variant) => {
              setVariant(index, variant);
              setIsChanging(false);
            }}
          />
        )}
      </div>
    </li>
  );
}
