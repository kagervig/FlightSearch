"use client";

/** Optional spending limit with what's left, and what's left once the cheapest flight home is paid. */

import { flightsBetween } from "@/lib/sampleFlights";
import { formatFare } from "@/lib/sampleRouting";
import { TEXT_BUTTON } from "./styles";
import type { RoutePlanner } from "./useRoutePlan";

const DEFAULT_BUDGET = 500;
const MIN_BUDGET = 50;
const MAX_BUDGET = 3000;
const BUDGET_STEP = 10;

interface BudgetMeterProps {
  planner: RoutePlanner;
  budget: number | null;
  onChange: (budget: number | null) => void;
}

export function formatLeft(amount: number): string {
  return amount < 0 ? `${formatFare(-amount)} over` : `${formatFare(amount)} left`;
}

export function BudgetMeter({ planner, budget, onChange }: BudgetMeterProps) {
  const { plan, route } = planner;
  if (budget === null) {
    return (
      <button type="button" onClick={() => onChange(DEFAULT_BUDGET)} className={`${TEXT_BUTTON} -ml-2`}>
        Set a budget
      </button>
    );
  }
  const left = budget - route.price;
  const isAway = plan.stops.length > 0 && plan.ending.kind === "open";
  const fareHome = isAway ? flightsBetween(route.origin, plan.home, route.leaveDate)[0].price : 0;

  return (
    <div className="mt-3 rounded-2xl bg-(--d-mark) p-4">
      <p aria-live="polite" className="design-display text-3xl leading-tight font-bold">{formatLeft(left)}</p>
      {isAway && (
        <p>{formatLeft(left - fareHome)} after the cheapest flight home ({formatFare(fareHome)})</p>
      )}
      <div aria-hidden="true" className="mt-3 h-3 overflow-hidden rounded-full bg-(--d-panel)">
        <div
          className="h-full origin-left bg-(--d-ink) transition-transform duration-500 motion-reduce:transition-none"
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, left / budget))})` }}
        />
      </div>
      <label className="mt-2 block">
        <span className="flex justify-between font-semibold">
          Budget <span className="tabular-nums">{formatFare(budget)}</span>
        </span>
        <input
          type="range"
          min={MIN_BUDGET}
          max={MAX_BUDGET}
          step={BUDGET_STEP}
          value={budget}
          aria-valuetext={formatFare(budget)}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-11 w-full accent-(--d-ink)"
        />
      </label>
      <button type="button" onClick={() => onChange(null)} className={`${TEXT_BUTTON} -mb-2 -ml-2`}>
        Turn budget off
      </button>
    </div>
  );
}
