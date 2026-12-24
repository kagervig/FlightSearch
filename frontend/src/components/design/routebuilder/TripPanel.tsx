"use client";

/** The trip so far: optional budget, then every flight and stay in order. Folds away on small screens. */

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { DateInput } from "@/components/design/shared/DateInput";
import { FlightFacts } from "@/components/design/shared/FlightFacts";
import { flightsBetween, type Flight } from "@/lib/sampleFlights";
import { cityOf, formatDay, formatFare } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";
import { BudgetMeter, formatLeft } from "./BudgetMeter";
import { OtherFlights } from "./OtherFlights";
import { StopCard } from "./StopCard";
import { TEXT_BUTTON } from "./styles";
import type { RouteSession } from "./useRouteSession";

function HomeFlight({ session, flight }: { session: RouteSession; flight: Flight }) {
  const [isChanging, setIsChanging] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  return (
    <li className="rounded-2xl border-2 border-(--d-ink) bg-(--d-mark) p-4">
      <h3 className="mb-2 flex justify-between text-lg font-bold">
        {flight.to === session.plan.home ? "Flight home" : `Flight to ${cityOf(flight.to)}`}
        <span className="tabular-nums">{formatFare(flight.price)}</span>
      </h3>
      <FlightFacts flight={flight} showDate />
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={isChanging}
        onClick={() => setIsChanging((open) => !open)}
        className={cn(TEXT_BUTTON, "-ml-2")}
      >
        Other flights<span className="sr-only"> to {cityOf(flight.to)}</span>
      </button>
      {isChanging && (
        <div className="rounded-xl bg-(--d-panel)">
          <OtherFlights
            flight={flight}
            onPick={(variant) => {
              session.setEnding({ kind: "flight", to: flight.to, variant });
              setIsChanging(false);
              toggleRef.current?.focus();
            }}
          />
        </div>
      )}
    </li>
  );
}

function PendingCard({ session }: { session: RouteSession }) {
  const { pending, route } = session;
  if (!pending) return null;
  const isFlight = pending.arriveBy === "flight";
  const { price } = flightsBetween(route.origin, pending.code, route.leaveDate)[pending.variant];
  return (
    <li className="rounded-2xl border-2 border-dashed border-(--d-ink) p-4">
      <p className="design-display flex justify-between text-2xl leading-tight font-bold">
        {cityOf(pending.code)}
        {isFlight && <span className="text-lg tabular-nums">{formatFare(price)}</span>}
      </p>
      <p>Choose your nights to add this stop</p>
    </li>
  );
}

function Notice({ session }: { session: RouteSession }) {
  if (!session.notice) return null;
  return (
    <div className="mt-3 rounded-2xl border-2 border-(--d-ink) p-4">
      <p>{session.notice}</p>
      <div className="-mb-2 -ml-2">
        <button type="button" onClick={session.undo} className={TEXT_BUTTON}>
          Undo<span className="sr-only"> that change</span>
        </button>
        <button type="button" onClick={session.dismissNotice} className={TEXT_BUTTON}>
          OK<span className="sr-only">, hide this message</span>
        </button>
      </div>
    </div>
  );
}

/** The last step in words, so a folded trip still shows where the traveller is up to. */
function Summary({ session }: { session: RouteSession }) {
  const { plan, route, fareLeft } = session;
  const last = plan.stops.at(-1);
  const count = plan.stops.length;
  let lead = "Your trip";
  let detail = "No flights yet";
  if (last) {
    lead = `${cityOf(last.code)}, ${last.nights} ${last.nights === 1 ? "night" : "nights"}`;
    detail = `Leave ${formatDay(route.leaveDate, { weekday: "short" })}`;
    if (count > 1) detail += `, ${count} stops`;
  }
  return (
    <span className="min-w-0 flex-1">
      <span className="block font-semibold">{lead}</span>
      <span className="block text-sm">{fareLeft === null ? detail : `${detail}. ${formatLeft(fareLeft)}`}</span>
    </span>
  );
}

export function TripPanel({ session }: { session: RouteSession }) {
  const { plan, route, pending, step } = session;
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const count = plan.stops.length;
  const homeSegment = plan.ending.kind === "flight" ? route.segments[count] : undefined;

  // Long trips outgrow the panel, and the newest stop is the one the next choice follows from
  useEffect(() => {
    const panel = panelRef.current;
    if (panel && step !== "next-0") panel.scrollTop = panel.scrollHeight;
  }, [step]);

  return (
    <aside aria-label="Your trip" className="border-(--d-line) max-lg:border-b-2 lg:border-r-2">
      <div ref={panelRef} className="px-5 py-3 sm:px-8 lg:sticky lg:top-0 lg:max-h-screen lg:overflow-y-auto lg:py-6">
        <div className="flex items-baseline justify-between gap-3 max-lg:sr-only">
          <h2 className="design-display text-2xl font-bold">Your trip</h2>
          <p className="design-display text-2xl font-bold tabular-nums">{formatFare(route.price)}</p>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
          className="flex min-h-12 w-full items-center gap-3 text-left lg:hidden"
        >
          <Summary session={session} />
          <span className="text-right">
            <span className="design-display block text-2xl leading-tight font-bold tabular-nums">{formatFare(route.price)}</span>
            <span className="flex items-center text-sm font-semibold underline underline-offset-4">
              {isOpen ? "Hide trip" : "Show trip"}
              <ChevronDown aria-hidden="true" className={cn("ml-1 h-4 w-4", isOpen && "rotate-180")} />
            </span>
          </span>
        </button>
        <Notice session={session} />
        <div className={cn(!isOpen && "max-lg:hidden")}>
          <BudgetMeter session={session} />
          <ol className="mt-4 space-y-3">
            <li className="flex items-center justify-between gap-3 font-semibold">
              <span>{cityOf(plan.home)}</span>
              {count > 0 ? (
                <DateInput
                  label="Leaving home"
                  isLabelHidden
                  value={plan.date}
                  onChange={session.setDate}
                  className="h-11 min-w-44 border-(--d-line) text-base"
                />
              ) : (
                <span>{formatDay(plan.date, { weekday: "short" })}</span>
              )}
            </li>
            {plan.stops.map((stop, i) => (
              <StopCard
                key={stop.code}
                session={session}
                index={i}
                segment={route.segments[i]}
                isLatest={i === count - 1}
              />
            ))}
            {homeSegment?.kind === "flight" && <HomeFlight session={session} flight={homeSegment.flight} />}
            <PendingCard session={session} />
          </ol>
          {count === 0 && !pending && (
            <p className="mt-3 rounded-2xl border-2 border-dashed border-(--d-line) p-4">
              Your flights and stays will build up here. You can change the nights or the flight at any point.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
