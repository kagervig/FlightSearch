"use client";

/** The trip so far: optional budget, then every flight and stay in order. Folds away on small screens. */

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Segment } from "@/lib/routePlan";
import { cityOf, formatDay, formatFare } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";
import { BudgetMeter, formatLeft } from "./BudgetMeter";
import { FlightFacts } from "./FlightFacts";
import { StopCard } from "./StopCard";
import { TEXT_BUTTON } from "./styles";
import type { RoutePlanner } from "./useRoutePlan";

interface TripPanelProps {
  planner: RoutePlanner;
  budget: number | null;
  fareLeft: number | null;
  onBudgetChange: (budget: number | null) => void;
}

function HomeFlight({ planner, segment }: { planner: RoutePlanner; segment: Segment }) {
  if (segment.kind !== "flight") return null;
  const { flight } = segment;
  return (
    <li className="rounded-2xl border-2 border-(--d-ink) bg-(--d-mark) p-4">
      <p className="mb-2 flex justify-between text-lg font-bold">
        {flight.to === planner.plan.home ? "Flight home" : `Flight to ${cityOf(flight.to)}`}
        <span className="tabular-nums">{formatFare(flight.price)}</span>
      </p>
      <FlightFacts flight={flight} showDate />
      <button
        type="button"
        onClick={() => planner.setEnding({ kind: "open" })}
        className={cn(TEXT_BUTTON, "-ml-2")}
      >
        Choose another flight
      </button>
    </li>
  );
}

export function TripPanel({ planner, budget, fareLeft, onBudgetChange }: TripPanelProps) {
  const { plan, route } = planner;
  const [isOpen, setIsOpen] = useState(false);
  const count = plan.stops.length;
  const homeSegment = plan.ending.kind === "flight" ? route.segments[count] : undefined;

  return (
    <aside aria-label="Your trip" className="border-(--d-line) max-lg:border-b-2 lg:border-r-2">
      <div className="px-5 py-3 sm:px-8 lg:sticky lg:top-0 lg:max-h-screen lg:overflow-y-auto lg:py-6">
        <div className="hidden items-baseline justify-between gap-3 lg:flex">
          <h2 className="design-display text-2xl font-bold">Your trip</h2>
          <p className="design-display text-2xl font-bold tabular-nums">{formatFare(route.price)}</p>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
          className="flex min-h-12 w-full items-center gap-3 text-left lg:hidden"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">
              {count === 0 ? "Your trip" : [plan.home, ...plan.stops.map((s) => s.code)].join(" to ")}
            </span>
            {fareLeft !== null && <span className="block">{formatLeft(fareLeft)}</span>}
          </span>
          <span className="design-display text-2xl font-bold tabular-nums">{formatFare(route.price)}</span>
          <ChevronDown aria-hidden="true" className={cn("h-5 w-5", isOpen && "rotate-180")} />
        </button>
        <div className={cn(!isOpen && "max-lg:hidden")}>
          <BudgetMeter planner={planner} budget={budget} onChange={onBudgetChange} />
          <ol className="mt-4 space-y-3">
            <li className="flex justify-between font-semibold">
              <span>{cityOf(plan.home)}</span>
              <span>{formatDay(plan.date, { weekday: "short" })}</span>
            </li>
            {plan.stops.map((stop, i) => (
              <StopCard
                key={stop.code}
                planner={planner}
                index={i}
                segment={route.segments[i]}
                isLatest={i === count - 1 && !homeSegment}
              />
            ))}
            {homeSegment && <HomeFlight planner={planner} segment={homeSegment} />}
          </ol>
          {count === 0 && (
            <p className="mt-3 rounded-2xl border-2 border-dashed border-(--d-line) p-4">
              Your flights and stays will build up here. You can change the nights or the flight at any point.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
