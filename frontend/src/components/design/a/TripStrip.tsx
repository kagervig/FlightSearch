"use client";

/** The trip as one panorama: a poster per city, as wide as the stay, with each flight on the join. */

import { Fragment } from "react";
import { motion } from "framer-motion";
import { Plane, X } from "lucide-react";
import { NightsStepper } from "@/components/design/shared/NightsStepper";
import { Poster } from "@/components/design/shared/Poster";
import { usePrefersReducedMotion } from "@/components/design/shared/usePrefersReducedMotion";
import type { TripPlan } from "@/components/design/shared/useTripPlan";
import { cityOf, formatDay, formatFare, type Trip } from "@/lib/sampleRouting";
import { flightsOf, type Flight } from "@/lib/sampleFlights";
import { formatDuration } from "@/lib/utils";

const REORDER_SECONDS = 0.5;

/** Sits across the join between two posters, so the pictures can touch. */
function FlightPill({ leg }: { leg: Flight }) {
  const stopCount = leg.via?.length ?? 0;
  return (
    <li className="relative z-10 w-0 shrink-0">
      <div className="absolute top-[58%] left-0 flex w-[92px] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-full bg-(--d-panel) px-1 py-5 text-center leading-snug shadow-lg">
        <span className="sr-only">Flight from {cityOf(leg.from)} to {cityOf(leg.to)}</span>
        <Plane aria-hidden="true" className="mb-1 h-5 w-5 rotate-45 text-(--d-action)" />
        <span className="design-display font-bold whitespace-nowrap tabular-nums">{formatFare(leg.price)}</span>
        <span className="text-sm font-semibold tabular-nums">{leg.departureTime}</span>
        <span className="text-sm">{formatDuration(leg.minutes)}</span>
        <span className="text-sm">{stopCount === 0 ? "Direct" : `${stopCount} ${stopCount === 1 ? "stop" : "stops"}`}</span>
        {/* One line per plane */}
        {leg.flightNumber.split(" and ").map((number) => (
          <span key={number} className="text-sm whitespace-nowrap">{number}</span>
        ))}
      </div>
    </li>
  );
}

function HomePanel({ code, label }: { code: string; label: string }) {
  return (
    <li className="relative w-[136px] shrink-0">
      <Poster code={code} className="absolute inset-0" />
      <div className="relative p-3">
        <p className="design-display text-xl font-bold">{cityOf(code)}</p>
        <p className="text-sm font-medium">{label}</p>
      </div>
    </li>
  );
}

interface TripStripProps {
  trip: Trip;
  /** Adds the remove and nights controls; leave out for a read-only strip. */
  plan?: TripPlan;
}

export function TripStrip({ trip, plan }: TripStripProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const flights = flightsOf(trip);
  const lastFlight = flights[flights.length - 1];

  return (
    <ol
      aria-label="Your trip, in order"
      tabIndex={0}
      className="relative flex h-[clamp(360px,54vh,540px)] overflow-x-auto"
    >
      <HomePanel code={trip.codes[0]} label={`Leave ${formatDay(trip.legs[0].date)}`} />
      {trip.stops.map((stop, i) => {
        const arrival = flights[i].arrivalDate;
        const city = cityOf(stop.code);
        return (
          <Fragment key={stop.code}>
            <FlightPill leg={flights[i]} />
            <motion.li
              layout={prefersReducedMotion ? false : "position"}
              transition={{ duration: REORDER_SECONDS }}
              className="relative min-w-[208px] basis-0"
              style={{ flexGrow: stop.nights }}
            >
              <Poster code={stop.code} className="absolute inset-0" />
              <div className="relative flex h-full flex-col px-3 py-4">
                <div className="flex h-6 items-center justify-between">
                  <p className="font-medium">{formatDay(arrival)}</p>
                  {plan && trip.stops.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove ${city}`}
                      onClick={() => plan.removeStop(stop.code)}
                      className="-mr-3 flex h-11 w-11 shrink-0 items-center justify-center"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>
                <h2 className="design-display text-2xl leading-tight font-bold xl:text-3xl">{city}</h2>
                {plan ? (
                  <NightsStepper
                    stop={stop}
                    onChange={(nights) => plan.setNights(stop.code, nights)}
                    className="mt-auto self-start rounded-full bg-(--d-panel) font-semibold"
                  />
                ) : (
                  <p className="mt-auto self-start rounded-full bg-(--d-panel) px-4 py-2 font-semibold">
                    {stop.nights} {stop.nights === 1 ? "night" : "nights"}
                  </p>
                )}
              </div>
            </motion.li>
          </Fragment>
        );
      })}
      <FlightPill leg={lastFlight} />
      <HomePanel code={trip.codes[0]} label={`Home ${formatDay(lastFlight.arrivalDate)}`} />
    </ol>
  );
}
