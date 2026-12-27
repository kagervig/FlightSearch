"use client";

/** One stay: the flight that gets there, how long it lasts, and the ways to change either. Earlier stays fold up. */

import { useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { Poster } from "@/components/posters/Poster";
import { TEXT_BUTTON } from "@/components/shared/buttonStyles";
import { FlightFacts } from "@/components/shared/FlightFacts";
import { NightsStepper } from "@/components/shared/NightsStepper";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import { formatDay } from "@/lib/dates";
import { hasOtherFlights } from "@/lib/flights";
import { MAX_ROUTE_NIGHTS, type Segment } from "@/lib/routePlan";
import { cn } from "@/lib/utils";
import { TRAVEL_DAYS } from "./journeyTimes";
import { OtherFlights } from "./OtherFlights";
import type { RouteSession } from "./useRouteSession";

interface StopCardProps {
  session: RouteSession;
  index: number;
  segment: Segment;
  /** The city the next search leaves from gets the poster, so the current place stands out. */
  isLatest: boolean;
}

export function StopCard({ session, index, segment, isLatest }: StopCardProps) {
  const { plan, setNights, setVariant, setTravelDays, remove } = session;
  // Null follows the default, so a stay folds up once a later one is added
  const [isOpenChoice, setIsOpenChoice] = useState<boolean | null>(null);
  const [isChanging, setIsChanging] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const stop = plan.stops[index];
  const city = cityOf(stop.code);
  const isOpen = isOpenChoice ?? isLatest;
  const flight = segment.kind === "flight" ? segment.flight : undefined;

  function handleRemove(e: React.MouseEvent<HTMLButtonElement>) {
    // This card goes away, so the keyboard moves to the trip panel's first control
    const panel = e.currentTarget.closest("aside");
    remove(index);
    requestAnimationFrame(() => {
      const next = [...(panel?.querySelectorAll<HTMLElement>("button, input") ?? [])].find((el) => el.offsetParent);
      next?.focus();
    });
  }

  return (
    <li className={cn("overflow-hidden rounded-2xl border-2", isLatest ? "border-(--d-ink)" : "border-(--d-line)")}>
      {isLatest && (
        <div className="relative h-28 overflow-hidden">
          <Poster code={stop.code} className="absolute inset-0" />
        </div>
      )}
      <div className={cn("px-4", isOpen ? "py-4" : "py-2")}>
        <div className="flex items-center justify-between gap-2">
          {isLatest ? (
            <h3 className="display-type text-2xl leading-tight font-bold">{city}</h3>
          ) : (
            <h3 className="min-w-0 flex-1">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setIsOpenChoice(!isOpen)}
                className="flex min-h-11 w-full items-center gap-2 text-left"
              >
                <ChevronDown aria-hidden="true" className={cn("h-5 w-5 shrink-0", isOpen && "rotate-180")} />
                <span>
                  <span className="display-type block text-xl leading-tight font-bold">{city}</span>
                  <span className="text-sm">
                    {formatDay(flight?.date ?? (segment.kind === "overland" ? segment.date : plan.date))},{" "}
                    {stop.nights} {stop.nights === 1 ? "night" : "nights"}
                  </span>
                </span>
              </button>
            </h3>
          )}
          <div className="flex items-center">
            {flight && <span className="text-lg leading-tight font-bold tabular-nums">{formatMoney(flight.price)}</span>}
            <button
              type="button"
              aria-label={`Remove ${city}`}
              onClick={handleRemove}
              className="-mr-3 flex h-11 w-11 items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        {isOpen && (
          <>
            {flight ? (
              <FlightFacts flight={flight} showDate className="mt-1" />
            ) : (
              <>
                <p className="mt-1">{segment.kind === "overland" && `Overland from ${cityOf(segment.from)}, not in the total`}</p>
                <label className="mt-2 flex items-center justify-between gap-3 font-semibold">
                  Journey time<span className="sr-only"> to {city}</span>
                  <select
                    value={stop.travelDays ?? 0}
                    onChange={(e) => setTravelDays(index, Number(e.target.value))}
                    className="h-11 rounded-xl border-2 border-(--d-line) bg-(--d-panel) px-3"
                  >
                    {TRAVEL_DAYS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
              </>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2">
              <NightsStepper
                city={cityOf(stop.code)}
                nights={stop.nights}
                onChange={(nights) => setNights(index, nights)}
                max={MAX_ROUTE_NIGHTS}
                className="-ml-3 font-semibold"
                buttonClassName="w-11"
              />
              {flight && hasOtherFlights(flight) && (
                <button
                  ref={toggleRef}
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
                  toggleRef.current?.focus();
                }}
              />
            )}
          </>
        )}
      </div>
    </li>
  );
}
