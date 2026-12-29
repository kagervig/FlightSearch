"use client";

/** The finished trip: total, map and a copyable itinerary, with the flights where the trip list is folded away. */

import { BookNow } from "@/components/shared/BookNow";
import { SECONDARY, TEXT_BUTTON } from "@/components/shared/buttonStyles";
import { CopyText } from "@/components/shared/CopyText";
import { FlightFacts } from "@/components/shared/FlightFacts";
import { RouteSketch } from "@/components/shared/RouteSketch";
import { cityOf } from "@/lib/airports";
import { placeOf } from "@/lib/citySearch";
import { formatMoney } from "@/lib/currency";
import { toRouteText, type Segment } from "@/lib/routePlan";
import { formatLeft } from "./BudgetMeter";
import { BudgetTag } from "./BudgetTag";
import type { RouteSession } from "./useRouteSession";

function SegmentRow({ segment }: { segment: Segment }) {
  if (segment.kind === "overland") {
    return <li className="py-4">{cityOf(segment.from)} to {cityOf(segment.to)} overland, not in the price</li>;
  }
  const { flight } = segment;
  return (
    <li className="py-4">
      <p className="mb-1 flex justify-between text-lg font-bold">
        {cityOf(flight.from)} to {cityOf(flight.to)} <span className="tabular-nums">{formatMoney(flight.price)}</span>
      </p>
      <FlightFacts flight={flight} showDate />
    </li>
  );
}

export function TripDone({ session }: { session: RouteSession }) {
  const { plan, route, mode, budget, fareLeft, keepAdding, isFull } = session;
  const cities = plan.stops.map((s) => cityOf(s.code));
  const finish = plan.ending.kind === "flight" ? plan.ending.to : route.origin;
  const isLoop = cityOf(finish) === cityOf(plan.home);
  const isWeekend = mode?.id === "weekend";
  // The map leaves out the last code, expecting it to repeat the first
  const mapCodes = [plan.home, ...plan.stops.map((s) => s.code), ...(plan.ending.kind === "flight" ? [finish] : [])];
  const routeCodes = isLoop ? mapCodes : [...mapCodes, finish];

  return (
    <div className="flex min-h-full flex-col bg-(--d-ground)">
      <div className="px-5 py-8 sm:px-8">
        <h1 className="display-type text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.1] font-bold">
          Your trip is {formatMoney(route.price)}
        </h1>
        {budget !== null && fareLeft !== null && (
          <p className="mt-2 flex flex-wrap items-center gap-3 text-xl font-bold">
            <BudgetTag left={fareLeft} className="text-base" />
            {fareLeft < 0 ? `Your budget is ${formatMoney(budget)}` : `${formatLeft(fareLeft)} of ${formatMoney(budget)}`}
          </p>
        )}
        <p className="mt-3 max-w-[60ch] text-xl">
          {cities.length > 1 && `${cities.join(", ")}. `}
          {route.nights} {route.nights === 1 ? "night" : "nights"}{cities.length === 1 && ` in ${cities[0]}`},{" "}
          {isLoop ? `finishing back home in ${placeOf(finish)}` : `finishing in ${placeOf(finish)}`}.
          {plan.stops.some((s) => s.arriveBy === "overland") && " Overland travel isn’t in the price."}
          {session.liveSearch.isLoading ? " Checking live prices…" : session.hasStoredPrices && " Some of these prices aren’t live."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <BookNow />
          <CopyText text={toRouteText(plan)} className={SECONDARY} />
          {!isWeekend && (
            <button type="button" onClick={keepAdding} className={SECONDARY}>
              {isFull ? "Change how you finish" : "Keep adding cities"}
            </button>
          )}
        </div>
        {isWeekend && (
          <div className="mt-6 flex flex-wrap items-center gap-x-3">
            <h2 className="text-lg font-semibold">Want to extend your trip?</h2>
            <button type="button" onClick={keepAdding} className={`${TEXT_BUTTON} -ml-2`}>
              {isFull ? "Change how you finish" : "Add another city"}
            </button>
          </div>
        )}
        <section className="mt-6 rounded-2xl bg-(--d-panel) px-4 py-2 lg:hidden">
          <h2 className="sr-only">Your flights</h2>
          <ol className="divide-y divide-(--d-line)">
            {route.segments.map((segment, i) => <SegmentRow key={i} segment={segment} />)}
          </ol>
        </section>
      </div>
      <RouteSketch
        codes={routeCodes}
        overlandTo={plan.stops.filter((s) => s.arriveBy === "overland").map((s) => s.code)}
        className="h-80 overflow-hidden lg:h-auto lg:min-h-[420px] lg:flex-1"
      />
    </div>
  );
}
