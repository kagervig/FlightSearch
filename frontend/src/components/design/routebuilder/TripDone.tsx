"use client";

/** The finished trip: total, map and a copyable itinerary, with the flights where the trip list is folded away. */

import { CopyText } from "@/components/design/shared/CopyItinerary";
import { FlightFacts } from "@/components/design/shared/FlightFacts";
import { RouteSketch } from "@/components/design/shared/RouteSketch";
import { toRouteText, type Segment } from "@/lib/routePlan";
import { cityOf, formatFare } from "@/lib/sampleRouting";
import { formatLeft } from "./BudgetMeter";
import { PRIMARY, SECONDARY } from "./styles";
import type { RouteSession } from "./useRouteSession";

function SegmentRow({ segment }: { segment: Segment }) {
  if (segment.kind === "overland") {
    return <li className="py-4">{cityOf(segment.from)} to {cityOf(segment.to)} overland, not in the price</li>;
  }
  const { flight } = segment;
  return (
    <li className="py-4">
      <p className="mb-1 flex justify-between text-lg font-bold">
        {cityOf(flight.from)} to {cityOf(flight.to)} <span className="tabular-nums">{formatFare(flight.price)}</span>
      </p>
      <FlightFacts flight={flight} showDate />
    </li>
  );
}

export function TripDone({ session }: { session: RouteSession }) {
  const { plan, route, budget, fareLeft, keepAdding, isFull } = session;
  const cities = plan.stops.map((s) => cityOf(s.code));
  const finish = plan.ending.kind === "flight" ? plan.ending.to : route.origin;
  const isLoop = finish === plan.home;
  // The map leaves out the last code, expecting it to repeat the first
  const mapCodes = [plan.home, ...plan.stops.map((s) => s.code), ...(plan.ending.kind === "flight" ? [finish] : [])];
  const mapTrip = { codes: isLoop ? mapCodes : [...mapCodes, finish] };

  return (
    <div className="flex min-h-full flex-col bg-(--d-ground)">
      <div className="px-5 py-8 sm:px-8">
        <h1 className="design-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.1] font-bold">
          Your trip is {formatFare(route.price)}
        </h1>
        {budget !== null && fareLeft !== null && (
          <p className="mt-2 text-xl font-bold">
            {fareLeft < 0
              ? `${formatFare(-fareLeft)} over your ${formatFare(budget)} budget`
              : `${formatLeft(fareLeft)} of ${formatFare(budget)}`}
          </p>
        )}
        <p className="mt-3 max-w-[60ch] text-xl">
          {cities.join(", ")}. {route.nights} {route.nights === 1 ? "night" : "nights"},{" "}
          {isLoop ? `back in ${cityOf(finish)}` : `finishing in ${cityOf(finish)}`}.
          {plan.stops.some((s) => s.arriveBy === "overland") && " Overland travel isn’t in the price."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <CopyText text={toRouteText(plan)} className={PRIMARY} />
          <button type="button" onClick={keepAdding} className={SECONDARY}>
            {isFull ? "Change how you finish" : "Keep adding cities"}
          </button>
        </div>
        <p className="mt-4 max-w-[60ch]">
          CityHopper doesn’t sell tickets. Copy your itinerary, then book each flight with its airline.
        </p>
        <section className="mt-6 rounded-2xl bg-(--d-panel) px-4 py-2 lg:hidden">
          <h2 className="sr-only">Your flights</h2>
          <ol className="divide-y divide-(--d-line)">
            {route.segments.map((segment, i) => <SegmentRow key={i} segment={segment} />)}
          </ol>
        </section>
      </div>
      <RouteSketch
        trip={mapTrip}
        overlandTo={plan.stops.filter((s) => s.arriveBy === "overland").map((s) => s.code)}
        className="h-80 overflow-hidden lg:h-auto lg:min-h-[420px] lg:flex-1"
      />
    </div>
  );
}
