"use client";

/** Route builder state: the plan, the city waiting for a length of stay, and undo. */

import { useMemo, useState } from "react";
import {
  addStop,
  buildRoute,
  removeStop,
  updateStop,
  type Ending,
  type PlannedStop,
  type RoutePlan,
} from "@/lib/routePlan";
import { MAX_NIGHTS, SAMPLE_DATE, SAMPLE_HOME } from "@/lib/sampleRouting";

const START: RoutePlan = { home: SAMPLE_HOME, date: SAMPLE_DATE, stops: [], ending: { kind: "open" } };

export type PendingStop = Omit<PlannedStop, "nights">;

export function useRoutePlan() {
  const [plans, setPlans] = useState<RoutePlan[]>([START]);
  const plan = plans[plans.length - 1];
  const [pending, setPending] = useState<PendingStop | null>(null);
  const route = useMemo(() => buildRoute(plan), [plan]);

  function commit(next: RoutePlan) {
    if (next !== plan) setPlans((prev) => [...prev, next]);
    setPending(null);
  }

  return {
    plan, route, pending, setPending,
    canUndo: plans.length > 1 || pending !== null,
    /** Backs out of an unanswered stay first, because that is the last thing the traveller did. */
    undo: () => (pending ? setPending(null) : setPlans((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev))),
    setHome: (home: string) => commit({ ...plan, home, stops: [], ending: { kind: "open" } }),
    setDate: (date: string) => commit({ ...plan, date }),
    confirmStay: (nights: number) => pending && commit(addStop(plan, { ...pending, nights })),
    setNights: (index: number, nights: number) =>
      commit(updateStop(plan, index, { nights: Math.min(MAX_NIGHTS, Math.max(1, nights)) })),
    setVariant: (index: number, variant: number) => commit(updateStop(plan, index, { variant })),
    remove: (index: number) => commit(removeStop(plan, index)),
    setEnding: (ending: Ending) => commit({ ...plan, ending }),
    pickReturnTrip: (code: string, nights: number) =>
      commit({
        ...plan,
        stops: [{ code, nights, arriveBy: "flight", variant: 0 }],
        ending: { kind: "flight", to: plan.home, variant: 0 },
      }),
    reset: () => commit({ ...plan, stops: [], ending: { kind: "open" } }),
  };
}

export type RoutePlanner = ReturnType<typeof useRoutePlan>;
