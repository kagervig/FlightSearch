"use client";

/** The trip so far: optional budget, then every flight and stay in order. Folds away on small screens. */

import { Fragment, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { LiveStatus } from "@/components/live/LiveStatus";
import { TEXT_BUTTON } from "@/components/shared/buttonStyles";
import { DateInput } from "@/components/shared/DateInput";
import { FlightFacts } from "@/components/shared/FlightFacts";
import { cityOf } from "@/lib/airports";
import { placeOf } from "@/lib/citySearch";
import { formatMoney } from "@/lib/currency";
import { formatDay } from "@/lib/dates";
import { flightAt, hasOtherFlights, type Flight } from "@/lib/flights";
import { cn } from "@/lib/utils";
import { BudgetMeter, formatLeft } from "./BudgetMeter";
import { BudgetTag } from "./BudgetTag";
import { OtherFlights } from "./OtherFlights";
import { StopCard } from "./StopCard";
import type { RouteSession } from "./useRouteSession";

function HomeFlight({ session, flight }: { session: RouteSession; flight: Flight }) {
  const [isChanging, setIsChanging] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { plan, fareLeft } = session;
  const destination = plan.ending.kind === "flight" ? plan.ending.to : plan.home;
  return (
    <li className="rounded-2xl border-2 border-(--d-ink) bg-(--d-mark) p-4">
      <h3 className="mb-2 flex justify-between text-lg font-bold">
        {destination === plan.home ? "Flight home" : `Flight to ${placeOf(flight.to)}`}
        <span className="tabular-nums">{formatMoney(flight.price)}</span>
      </h3>
      {fareLeft !== null && <BudgetTag left={fareLeft} className="mb-2" />}
      <FlightFacts flight={flight} showDate />
      {hasOtherFlights(flight) && (
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={isChanging}
          onClick={() => setIsChanging((open) => !open)}
          className={cn(TEXT_BUTTON, "-ml-2")}
        >
          Other flights<span className="sr-only"> to {cityOf(flight.to)}</span>
        </button>
      )}
      {isChanging && (
        <div className="rounded-xl bg-(--d-panel)">
          <OtherFlights
            flight={flight}
            onPick={(variant) => {
              session.setEnding({ kind: "flight", to: destination, variant });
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
  const { price } = flightAt(route.origin, pending.code, route.leaveDate, pending.variant);
  return (
    <li className="rounded-2xl border-2 border-dashed border-(--d-ink) p-4">
      <p className="display-type flex justify-between text-2xl leading-tight font-bold">
        {cityOf(pending.code)}
        {isFlight && <span className="text-lg tabular-nums">{formatMoney(price)}</span>}
      </p>
      <p>Choose your nights to add this stop</p>
    </li>
  );
}

function Notice({ session }: { session: RouteSession }) {
  return (
    <li className="rounded-2xl border-2 border-(--d-ink) p-4">
      {/* Two lines tall whatever it says, so a shorter message doesn't move the stops below */}
      <p className="min-h-12">{session.notice?.text}</p>
      <div className="-mb-2 -ml-2">
        <button type="button" onClick={session.undo} className={TEXT_BUTTON}>
          Undo<span className="sr-only"> that change</span>
        </button>
        <button type="button" onClick={session.dismissNotice} className={TEXT_BUTTON}>
          OK<span className="sr-only">, hide this message</span>
        </button>
      </div>
    </li>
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
  const { plan, route, pending, step, notice, fareLeft } = session;
  const [isOpen, setIsOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const count = plan.stops.length;
  const homeSegment = plan.ending.kind === "flight" ? route.segments[count] : undefined;

  // Long trips outgrow the panel, and the newest stop is the one the next choice follows from
  useEffect(() => {
    const list = listRef.current;
    if (list && step !== "next-0") list.scrollTop = list.scrollHeight;
  }, [step]);

  return (
    <aside aria-label="Your trip" className="border-(--d-line) max-lg:border-b-2 lg:border-r-2">
      {/* The height leaves room for the page header, so the newest stop is never below the screen */}
      <div className="px-5 py-3 sm:px-8 lg:sticky lg:top-0 lg:flex lg:max-h-[calc(100vh-7rem)] lg:flex-col lg:px-0 lg:pt-6 lg:pb-0">
        <div className="flex items-baseline justify-between gap-3 max-lg:sr-only lg:px-8 lg:pb-3">
          <h2 className="display-type text-2xl font-bold">Your trip</h2>
          <p className="display-type text-right text-2xl font-bold tabular-nums">
            {formatMoney(route.price)}
            {fareLeft !== null && <span aria-live="polite" className="block text-base max-lg:hidden">{formatLeft(fareLeft)}</span>}
          </p>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
          className="flex min-h-12 w-full items-center gap-3 text-left lg:hidden"
        >
          <Summary session={session} />
          <span className="text-right">
            <span className="display-type block text-2xl leading-tight font-bold tabular-nums">{formatMoney(route.price)}</span>
            <span className="flex items-center text-sm font-semibold underline underline-offset-4">
              {isOpen ? "Hide trip" : "Show trip"}
              <ChevronDown aria-hidden="true" className={cn("ml-1 h-4 w-4", isOpen && "rotate-180")} />
            </span>
          </span>
        </button>
        <div ref={listRef} className={cn("lg:min-h-0 lg:overflow-y-auto lg:px-8 lg:pb-6", !isOpen && "max-lg:hidden")}>
          <LiveStatus search={session.liveSearch} />
          {session.hasStoredPrices && !session.liveSearch.isLoading && (
            <p className="mb-2 font-semibold">This total includes prices that aren’t live.</p>
          )}
          <BudgetMeter session={session} />
          <ol className="mt-4 space-y-3">
            <li className="flex items-center justify-between gap-3 font-semibold">
              <span>{placeOf(plan.home)}</span>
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
            {notice?.afterStops === 0 && <Notice session={session} />}
            {plan.stops.map((stop, i) => (
              <Fragment key={stop.code}>
                <StopCard
                  session={session}
                  index={i}
                  segment={route.segments[i]}
                  isLatest={i === count - 1}
                />
                {notice?.afterStops === i + 1 && <Notice session={session} />}
              </Fragment>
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
