"use client";

/** After a stay: fly to another city, fly home, or carry on overland. */

import { useState } from "react";
import { CitySearch } from "@/components/design/d/CitySearch";
import { PLAN_AIRPORTS } from "@/lib/routePlan";
import { flightsBetween } from "@/lib/sampleFlights";
import { cityOf, formatDay, formatFare } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";
import { CityFlights } from "./CityFlights";
import type { ListStepProps } from "./FirstStep";
import { FlightChoice } from "./FlightChoice";
import { ListControls } from "./ListControls";
import { SECONDARY } from "./styles";
import type { RoutePlanner } from "./useRoutePlan";

type Direction = "onward" | "home" | "overland";

function HomeFlights({ planner, fareLeft }: { planner: RoutePlanner; fareLeft: number | null }) {
  const { plan, route, setEnding } = planner;
  const [destination, setDestination] = useState(plan.home);
  const flights = flightsBetween(route.origin, destination, route.leaveDate);
  return (
    <>
      <CitySearch
        label="Fly back to"
        placeholder="Type a city"
        airports={PLAN_AIRPORTS}
        exclude={[route.origin, destination]}
        onPick={setDestination}
        selectedCity={cityOf(destination)}
        className="mb-6 max-w-md"
      />
      <ul className="grid gap-3 xl:grid-cols-2">
        {flights.map((flight) => (
          <FlightChoice
            key={flight.variant}
            flights={[flight]}
            price={flight.price}
            fareLeft={fareLeft}
            onPick={() => setEnding({ kind: "flight", to: destination, variant: flight.variant })}
          />
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p>Don’t need a flight back?</p>
        <button type="button" onClick={() => setEnding({ kind: "oneWay" })} className={SECONDARY}>
          Finish in {cityOf(route.origin)}
        </button>
      </div>
    </>
  );
}

function Overland({ planner }: { planner: RoutePlanner }) {
  const { plan, route, setPending } = planner;
  return (
    <div className="max-w-xl">
      <p className="mb-5 text-lg">
        Make your own way to another city, then fly on from there. We’ll leave the gap in your trip and won’t price it.
      </p>
      <CitySearch
        label={`From ${cityOf(route.origin)}, travel overland to`}
        placeholder="Type a city or country"
        airports={PLAN_AIRPORTS}
        exclude={[plan.home, ...plan.stops.map((s) => s.code)]}
        onPick={(code) => setPending({ code, arriveBy: "overland", variant: 0 })}
      />
    </div>
  );
}

export function NextStep({
  planner, settings, onSettingsChange, fareLeft, hasOverland, isFull,
}: ListStepProps & { hasOverland: boolean; isFull: boolean }) {
  const { plan, route } = planner;
  const [direction, setDirection] = useState<Direction>(isFull ? "home" : "onward");
  const city = cityOf(route.origin);
  const [cheapestHome] = flightsBetween(route.origin, plan.home, route.leaveDate);
  const directions: { value: Direction; label: string; note: string }[] = [
    ...(isFull ? [] : [{ value: "onward" as const, label: "Another city", note: "20 cheapest onward" }]),
    { value: "home", label: "Fly home", note: `${cityOf(plan.home)} from ${formatFare(cheapestHome.price)}` },
    ...(hasOverland && !isFull
      ? [{ value: "overland" as const, label: "Go overland", note: "Fly on from elsewhere" }]
      : []),
  ];

  return (
    <div className="px-5 py-8 sm:px-8">
      <h1 className="design-display text-4xl leading-tight font-bold">Leaving {city}, where next?</h1>
      <p className="mt-2 text-lg">
        Flights on {formatDay(route.leaveDate, { weekday: "long" })}. Change your nights in {city} to move the date.
      </p>
      <div role="group" aria-label="What next" className="mt-5 mb-6 grid gap-2 sm:flex">
        {directions.map(({ value, label, note }) => (
          <button
            key={value}
            type="button"
            aria-pressed={direction === value}
            onClick={() => setDirection(value)}
            className={cn(
              "min-h-16 rounded-2xl border-2 border-(--d-ink) px-5 text-left sm:min-w-48",
              direction === value ? "bg-(--d-ink) text-(--d-panel)" : "hover:bg-(--d-mark)"
            )}
          >
            <span className="block text-lg leading-tight font-bold">{label}</span>
            <span className="block">{note}</span>
          </button>
        ))}
      </div>
      {direction === "home" && <HomeFlights planner={planner} fareLeft={fareLeft} />}
      {direction === "overland" && <Overland planner={planner} />}
      {direction === "onward" && (
        <>
          <div className="mb-6"><ListControls settings={settings} onChange={onSettingsChange} /></div>
          <CityFlights planner={planner} settings={settings} fareLeft={fareLeft} />
        </>
      )}
    </div>
  );
}
