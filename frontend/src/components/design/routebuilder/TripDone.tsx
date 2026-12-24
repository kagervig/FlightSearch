"use client";

/** The finished trip: total, map and a copyable itinerary. The trip list beside it holds the flights. */

import { CopyText } from "@/components/design/shared/CopyItinerary";
import { RouteSketch } from "@/components/design/shared/RouteSketch";
import { toRouteText } from "@/lib/routePlan";
import { cityOf, formatFare } from "@/lib/sampleRouting";
import { PRIMARY, SECONDARY } from "./styles";
import type { RoutePlanner } from "./useRoutePlan";

export function TripDone({ planner }: { planner: RoutePlanner }) {
  const { plan, route, setEnding } = planner;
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
        <p className="mt-3 max-w-[60ch] text-xl">
          {cities.join(", ")}. {route.nights} {route.nights === 1 ? "night" : "nights"},{" "}
          {isLoop ? `back in ${cityOf(finish)}` : `finishing in ${cityOf(finish)}`}.
          {plan.stops.some((s) => s.arriveBy === "overland") && " Overland travel isn’t in the price."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <CopyText text={toRouteText(plan)} className={PRIMARY} />
          <button type="button" onClick={() => setEnding({ kind: "open" })} className={SECONDARY}>
            Keep adding cities
          </button>
        </div>
      </div>
      <RouteSketch
        trip={mapTrip}
        overlandTo={plan.stops.filter((s) => s.arriveBy === "overland").map((s) => s.code)}
        className="h-80 overflow-hidden lg:h-auto lg:min-h-[420px] lg:flex-1"
      />
    </div>
  );
}
