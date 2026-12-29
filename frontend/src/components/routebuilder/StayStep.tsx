"use client";

/** Asked straight after a city is picked, because the answer sets the date of every later search. */

import { useState } from "react";
import { LiveStatus } from "@/components/live/LiveStatus";
import { Poster } from "@/components/posters/Poster";
import { PRIMARY, SECONDARY, TEXT_BUTTON } from "@/components/shared/buttonStyles";
import { FlightFacts } from "@/components/shared/FlightFacts";
import { NightsStepper } from "@/components/shared/NightsStepper";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import { formatDay, shiftIsoDate } from "@/lib/dates";
import { alternativesTo, flightAt, type Flight } from "@/lib/flights";
import { MAX_ROUTE_NIGHTS, type PlannedStop } from "@/lib/routePlan";
import { TRAVEL_DAYS } from "./journeyTimes";
import { OtherFlights } from "./OtherFlights";
import type { RouteSession } from "./useRouteSession";

const QUICK_NIGHTS = [1, 2, 3, 5, 7, 14];
const LONG_STAYS = [21, 30];

interface PillsProps {
  value: number;
  options: { value: number; label: string; spoken?: string }[];
  onChange: (value: number) => void;
}

function Pills({ value, options, onChange }: PillsProps) {
  return options.map((option) => (
    <button
      key={option.value}
      type="button"
      aria-pressed={value === option.value}
      aria-label={option.spoken}
      onClick={() => onChange(option.value)}
      className="min-h-12 min-w-12 rounded-full bg-(--d-panel) px-4 text-lg font-semibold hover:underline aria-pressed:bg-(--d-ink) aria-pressed:text-(--d-panel)"
    >
      {option.label}
    </button>
  ));
}

function FlightThere({ flight, onSwap }: { flight: Flight; onSwap: (variant: number) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const others = alternativesTo(flight).filter((f) => f.variant !== flight.variant);
  return (
    <div className="mt-8 rounded-2xl bg-(--d-panel) p-4">
      <h2 className="mb-2 flex justify-between text-lg font-bold">
        Your flight there <span className="tabular-nums">{formatMoney(flight.price)}</span>
      </h2>
      <FlightFacts flight={flight} showDate />
      {others.length > 0 && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
          className={`${TEXT_BUTTON} mt-1 -ml-2`}
        >
          {isOpen ? "Hide other flights" : `${others.length} other ${others.length === 1 ? "flight" : "flights"} from ${formatMoney(others[0].price)}`}
        </button>
      )}
      {isOpen && <OtherFlights flight={flight} onPick={onSwap} />}
    </div>
  );
}

export function StayStep({ session, pending }: { session: RouteSession; pending: PlannedStop }) {
  const { route, mode, confirmStay, setPending } = session;
  const { nights, travelDays = 0 } = pending;
  const setNights = (next: number) => setPending({ ...pending, nights: next });
  const city = cityOf(pending.code);
  const flight =
    pending.arriveBy === "flight"
      ? flightAt(route.origin, pending.code, route.leaveDate, pending.variant)
      : undefined;
  const arrivalDate = flight?.arrivalDate ?? shiftIsoDate(route.leaveDate, travelDays);
  const stays = mode?.id === "budget" ? [...QUICK_NIGHTS, ...LONG_STAYS] : QUICK_NIGHTS;

  return (
    <div className="flex min-h-full flex-col bg-(--d-ground)">
      <div className="relative h-40 overflow-hidden sm:h-56 lg:h-80">
        <Poster code={pending.code} className="absolute inset-0" />
      </div>
      <div className="max-w-3xl px-5 py-8 sm:px-8">
        <h1 className="display-type text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.1] font-bold">
          How long in {city}?
        </h1>
        {!flight && (
          <fieldset className="mt-5">
            <legend className="mb-2 text-lg font-semibold">
              How long will it take to get there from {cityOf(route.origin)}?
            </legend>
            <div className="flex flex-wrap gap-2">
              <Pills value={travelDays} options={TRAVEL_DAYS} onChange={(next) => setPending({ ...pending, travelDays: next })} />
            </div>
          </fieldset>
        )}
        <fieldset className="mt-5">
          <legend className={flight ? "sr-only" : "mb-2 text-lg font-semibold"}>Nights in {city}</legend>
          <div className="flex flex-wrap items-center gap-2">
            <Pills
              value={nights}
              options={stays.map((n) => ({ value: n, label: String(n), spoken: `${n} ${n === 1 ? "night" : "nights"}` }))}
              onChange={setNights}
            />
            <NightsStepper
              city={cityOf(pending.code)}
              nights={nights}
              onChange={setNights}
              max={MAX_ROUTE_NIGHTS}
              isTypeable
              className="rounded-full bg-(--d-panel) font-semibold"
              buttonClassName="h-12 w-12"
            />
          </div>
        </fieldset>
        {nights === MAX_ROUTE_NIGHTS && <p className="mt-2">{MAX_ROUTE_NIGHTS} nights is the longest stay we can plan.</p>}
        <p aria-live="polite" className="mt-4 text-xl">
          You’d arrive on {formatDay(arrivalDate, { weekday: "long" })} and leave on{" "}
          <strong>{formatDay(shiftIsoDate(arrivalDate, nights), { weekday: "long" })}</strong>.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={confirmStay}
            className={`${PRIMARY} min-h-14 text-lg`}
          >
            Stay {nights} {nights === 1 ? "night" : "nights"} and see what’s next
          </button>
          <button type="button" onClick={() => setPending(null)} className={`${SECONDARY} min-h-14`}>
            Pick a different city
          </button>
        </div>
        <div className="mt-6"><LiveStatus search={session.liveSearch} /></div>
        {flight ? (
          <FlightThere flight={flight} onSwap={(variant) => setPending({ ...pending, variant })} />
        ) : (
          <p className="mt-8 rounded-2xl bg-(--d-panel) p-4">
            You’re making your own way from {cityOf(route.origin)}, by train, bus or boat. It isn’t in the total.
          </p>
        )}
      </div>
    </div>
  );
}
