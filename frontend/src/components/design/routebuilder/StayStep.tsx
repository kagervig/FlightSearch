"use client";

/** Asked straight after a city is picked, because the answer sets the date of every later search. */

import { useState } from "react";
import { NightsStepper } from "@/components/design/shared/NightsStepper";
import { flightsBetween } from "@/lib/sampleFlights";
import { DEFAULT_NIGHTS, cityOf, formatDay, formatFare, shiftIsoDate } from "@/lib/sampleRouting";
import { FlightFacts } from "./FlightFacts";
import { Poster } from "./Poster";
import { PRIMARY, SECONDARY } from "./styles";
import type { PendingStop, RoutePlanner } from "./useRoutePlan";

const QUICK_NIGHTS = [1, 2, 3, 5, 7, 14];

export function StayStep({ planner, pending }: { planner: RoutePlanner; pending: PendingStop }) {
  const { route, confirmStay, setPending } = planner;
  const [nights, setNights] = useState(DEFAULT_NIGHTS);
  const city = cityOf(pending.code);
  const flight =
    pending.arriveBy === "flight"
      ? flightsBetween(route.origin, pending.code, route.leaveDate)[pending.variant]
      : undefined;
  const leaveDate = shiftIsoDate(flight?.arrivalDate ?? route.leaveDate, nights);

  return (
    <div className="flex min-h-full flex-col bg-(--d-ground)">
      <div className="relative h-56 overflow-hidden lg:h-80">
        <Poster code={pending.code} className="absolute inset-0" />
      </div>
      <div className="max-w-3xl px-5 py-8 sm:px-8">
        <h1 className="design-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.1] font-bold">
          How long in {city}?
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {QUICK_NIGHTS.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={nights === n}
              onClick={() => setNights(n)}
              className="min-h-12 min-w-12 rounded-full bg-(--d-panel) px-4 text-lg font-semibold hover:underline aria-pressed:bg-(--d-ink) aria-pressed:text-(--d-panel)"
            >
              {n}<span className="sr-only"> nights</span>
            </button>
          ))}
          <NightsStepper
            stop={{ code: pending.code, nights }}
            onChange={setNights}
            className="rounded-full bg-(--d-panel) font-semibold"
            buttonClassName="h-12 w-12"
          />
        </div>
        <p aria-live="polite" className="mt-4 text-xl">
          You’d leave on <strong>{formatDay(leaveDate, { weekday: "long" })}</strong>.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => confirmStay(nights)} className={`${PRIMARY} min-h-14 text-lg`}>
            Stay {nights} {nights === 1 ? "night" : "nights"} and see what’s next
          </button>
          <button type="button" onClick={() => setPending(null)} className={`${SECONDARY} min-h-14`}>
            Pick a different city
          </button>
        </div>
        {flight ? (
          <div className="mt-8 rounded-2xl bg-(--d-panel) p-4">
            <p className="mb-2 flex justify-between text-lg font-bold">
              Your flight there <span className="tabular-nums">{formatFare(flight.price)}</span>
            </p>
            <FlightFacts flight={flight} showDate />
          </div>
        ) : (
          <p className="mt-8 rounded-2xl bg-(--d-panel) p-4">
            You’re making your own way from {cityOf(route.origin)}, by train, bus or boat. It isn’t in the total.
          </p>
        )}
      </div>
    </div>
  );
}
