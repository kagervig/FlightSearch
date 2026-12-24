"use client";

/** Asks what the traveller wants, then shows the trip so far beside the one decision to make next. */

import { useEffect, useRef, useState } from "react";
import { MAX_ROUTE_STOPS, type Haul, type SortBy } from "@/lib/routePlan";
import { cityOf, formatFare } from "@/lib/sampleRouting";
import type { Mode } from "./modes";
import { FirstStep } from "./FirstStep";
import { NextStep } from "./NextStep";
import { StartScreen } from "./StartScreen";
import { StayStep } from "./StayStep";
import { TEXT_BUTTON } from "./styles";
import { TripDone } from "./TripDone";
import { TripPanel } from "./TripPanel";
import { useRoutePlan } from "./useRoutePlan";

export interface ListSettings {
  haul: Haul;
  sortBy: SortBy;
  isGrouped: boolean;
}

export function RouteBuilder() {
  const planner = useRoutePlan();
  const { plan, route, pending } = planner;
  const [mode, setMode] = useState<Mode | null>(null);
  const [settings, setSettings] = useState<ListSettings>({ haul: "any", sortBy: "price", isGrouped: false });
  const [budget, setBudget] = useState<number | null>(null);
  const stepRef = useRef<HTMLElement>(null);

  const isDone = plan.ending.kind !== "open";
  const stepKey = !mode ? "start" : pending ? `stay-${pending.code}` : isDone ? "done" : `next-${plan.stops.length}`;
  const previousStep = useRef(stepKey);

  // Moves the view and the keyboard to the new decision, so a pick visibly leads somewhere
  useEffect(() => {
    if (previousStep.current === stepKey) return;
    previousStep.current = stepKey;
    window.scrollTo({ top: 0 });
    stepRef.current?.focus({ preventScroll: true });
  }, [stepKey]);

  function handleChooseMode(next: Mode) {
    setMode(next);
    setSettings((prev) => ({ ...prev, haul: next.haul, isGrouped: next.isGrouped }));
    setBudget(next.budget);
  }

  if (!mode) return <StartScreen planner={planner} onChoose={handleChooseMode} />;

  const fareLeft = budget === null ? null : budget - route.price;
  const listProps = { planner, settings, onSettingsChange: setSettings, fareLeft };

  return (
    <div className="flex min-h-[calc(100vh-3rem)] flex-col">
      <header className="flex flex-wrap items-center gap-x-6 border-b-2 border-(--d-ink) px-5 py-2 sm:px-8">
        <span className="design-display text-2xl font-bold">CityHopper</span>
        <p className="max-sm:order-last max-sm:flex max-sm:w-full max-sm:items-center max-sm:justify-between">
          <span>{mode.title} from <strong>{cityOf(plan.home)}</strong></span>
          <button type="button" onClick={() => setMode(null)} className={`${TEXT_BUTTON} max-sm:-mr-2 sm:ml-1`}>Change</button>
        </p>
        <div className="-mr-2 ml-auto">
          <button type="button" disabled={!planner.canUndo} onClick={planner.undo} className={TEXT_BUTTON}>Undo</button>
          <button type="button" disabled={plan.stops.length === 0} onClick={planner.reset} className={TEXT_BUTTON}>
            Start over
          </button>
        </div>
      </header>

      <div className="grid flex-1 overflow-x-clip lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)]">
        <TripPanel planner={planner} budget={budget} fareLeft={fareLeft} onBudgetChange={setBudget} />
        <main
          ref={stepRef}
          key={stepKey}
          tabIndex={-1}
          className="route-step min-w-0 outline-none"
        >
          {pending ? (
            <StayStep planner={planner} pending={pending} />
          ) : isDone ? (
            <TripDone planner={planner} />
          ) : plan.stops.length === 0 ? (
            <FirstStep {...listProps} isWeekend={mode.id === "weekend"} />
          ) : (
            <NextStep {...listProps} hasOverland={mode.hasOverland} isFull={plan.stops.length >= MAX_ROUTE_STOPS} />
          )}
        </main>
      </div>
      <p role="status" className="sr-only">
        {plan.stops.length > 0 && `${plan.stops.length} stops, ${formatFare(route.price)} so far`}
      </p>
    </div>
  );
}
