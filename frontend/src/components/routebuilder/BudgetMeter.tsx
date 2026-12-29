"use client";

/** Optional spending limit with what's left, and what's left once the cheapest flight home is paid. */

import { useRef } from "react";
import { TEXT_BUTTON } from "@/components/shared/buttonStyles";
import { formatMoney } from "@/lib/currency";
import { flightsBetween } from "@/lib/flights";
import { cn } from "@/lib/utils";
import { BudgetField } from "./BudgetField";
import { BudgetTag } from "./BudgetTag";
import type { RouteSession } from "./useRouteSession";

// In US dollars, like the fares
const DEFAULT_BUDGET = 500;
const MIN_BUDGET = 50;
const SLIDER_MAX = 3000;
const BUDGET_STEP = 10;

export function formatLeft(amount: number): string {
  return amount < 0 ? `${formatMoney(-amount)} over` : `${formatMoney(amount)} left`;
}

export function BudgetMeter({ session }: { session: RouteSession }) {
  const { plan, route, budget, fareLeft, setBudget } = session;
  const boxRef = useRef<HTMLDivElement>(null);

  /** Turning the budget on or off swaps the controls, so the keyboard follows to what replaced them. */
  function handleToggle(next: number | null) {
    setBudget(next);
    requestAnimationFrame(() => boxRef.current?.querySelector<HTMLElement>("input, button")?.focus());
  }

  if (budget === null || fareLeft === null) {
    return (
      <div ref={boxRef}>
        <button type="button" onClick={() => handleToggle(DEFAULT_BUDGET)} className={`${TEXT_BUTTON} -ml-2`}>
          Set a budget
        </button>
      </div>
    );
  }
  const canFlyHome = plan.stops.length > 0 && plan.ending.kind === "open";
  const flightHome = canFlyHome ? flightsBetween(route.origin, plan.home, route.leaveDate)[0] : undefined;
  // Left out until it has a live price, when those are on
  const isAway = flightHome !== undefined && !flightHome.isStored;
  const fareHome = isAway ? flightHome.price : 0;

  const leftOnceHome = fareLeft - fareHome;
  const isOver = leftOnceHome < 0;

  return (
    <div ref={boxRef} className={cn("mt-3 rounded-2xl border-3 bg-(--d-mark) p-4", isOver ? "border-(--d-bad)" : "border-transparent")}>
      {isOver && <p className="mb-2"><BudgetTag left={leftOnceHome} className="text-base" /></p>}
      <p aria-live="polite" className="display-type text-3xl leading-tight font-bold lg:hidden">{formatLeft(fareLeft)}</p>
      {isAway && (
        <p>{formatLeft(leftOnceHome)} after the cheapest flight home ({formatMoney(fareHome)})</p>
      )}
      <div aria-hidden="true" className="mt-3 mb-3 h-3 overflow-hidden rounded-full bg-(--d-panel)">
        <div
          className="h-full origin-left bg-(--d-ink) transition-transform duration-500 motion-reduce:transition-none"
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, fareLeft / budget))})` }}
        />
      </div>
      <div className="flex items-end gap-4">
        <BudgetField budget={budget} onChange={setBudget} />
        <input
          type="range"
          aria-label="Budget slider"
          min={MIN_BUDGET}
          max={Math.max(SLIDER_MAX, budget)}
          step={BUDGET_STEP}
          value={budget}
          aria-valuetext={formatMoney(budget)}
          onChange={(e) => setBudget(Number(e.target.value))}
          className="h-11 min-w-0 flex-1 accent-(--d-ink)"
        />
      </div>
      <button type="button" onClick={() => handleToggle(null)} className={`${TEXT_BUTTON} -mb-2 -ml-2`}>
        Turn budget off
      </button>
    </div>
  );
}
