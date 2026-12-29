/** Curated trips from the traveller's own home, which load into the plan, each shown as a strip of its cities. */

import { CityScene } from "@/components/posters/CityScene";
import { POPULAR_ROUTES } from "@/data/popular-routes";
import { cityOf, listAirports } from "@/lib/airports";
import { placeOf } from "@/lib/citySearch";
import { formatMoney } from "@/lib/currency";
import { getFlightSource } from "@/lib/flightSource";
import { priceTrip, rankTrips } from "@/lib/trips";
import type { TripPlan } from "./tripPlan";

export function TripIdeas({ plan, onLoad }: { plan: TripPlan; onLoad: () => void }) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {POPULAR_ROUTES.map(({ title, values }) => {
        const stops = values.destinations
          .filter(({ code }) => listAirports().some((a) => a.code === code) && cityOf(code) !== cityOf(plan.home))
          .map(({ code, days }) => ({ code, nights: days }));
        // Pricing an idea live would cost searches before anyone has asked for it
        const isLive = getFlightSource().live !== undefined;
        const best = isLive ? priceTrip(plan.home, stops, plan.date) : rankTrips(plan.home, stops, plan.date, "price")[0];
        return (
          <button
            key={title}
            type="button"
            onClick={() => {
              plan.loadTrip(stops);
              onLoad();
            }}
            className="group text-left"
          >
            <span className="flex h-64 overflow-hidden rounded-2xl">
              {best.stops.map(({ code }) => (
                <span key={code} className="relative flex-1 transition-[flex-grow] duration-300 hover:grow-[2]">
                  <CityScene code={code} className="absolute inset-0" />
                </span>
              ))}
            </span>
            <span className="display-type mt-4 block text-2xl font-bold group-hover:underline">{title}</span>
            <span className="block">{best.stops.map(({ code }) => cityOf(code)).join(", ")}</span>
            <span className="mt-1 block font-bold">From {placeOf(plan.home)}{!isLive && `, ${formatMoney(best.price)}`}</span>
          </button>
        );
      })}
    </div>
  );
}
