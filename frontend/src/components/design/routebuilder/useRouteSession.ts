"use client";

/** Route builder state: the plan, the settings around it, and undo. Kept in browser history. */

import { useMemo, useSyncExternalStore } from "react";
import {
  MAX_ROUTE_NIGHTS,
  MAX_ROUTE_STOPS,
  addStop,
  buildRoute,
  describeChange,
  removeStop,
  updateStop,
  type Ending,
  type Haul,
  type PlannedStop,
  type RoutePlan,
  type SortBy,
} from "@/lib/routePlan";
import { createHistoryStore } from "@/lib/historyStore";
import { SAMPLE_DATE, SAMPLE_HOME } from "@/lib/sampleRouting";
import { MODES, type Mode, type ModeId } from "./modes";

const MAX_UNDO = 30;
const START: RoutePlan = { home: SAMPLE_HOME, date: SAMPLE_DATE, stops: [], ending: { kind: "open" } };

export type PendingStop = Omit<PlannedStop, "nights">;
export type Direction = "onward" | "home" | "overland";

export interface ListSettings {
  haul: Haul;
  sortBy: SortBy;
  isGrouped: boolean;
}

interface Session {
  modeId: ModeId | null;
  /** On the start screen, which can be reopened while a trip is in progress. */
  isChoosing: boolean;
  /** Oldest first; the last is current and the rest are for undo. */
  plans: RoutePlan[];
  /** The city picked but still waiting for a length of stay. */
  pending: PendingStop | null;
  settings: ListSettings;
  budget: number | null;
  /** The traveller set the budget, so picking another starting point shouldn't replace it. */
  isBudgetOwn: boolean;
  weekendNights: number;
  openRegions: string[];
  direction: Direction;
  /** What an edit did to later flights. */
  notice: string | null;
}

const INITIAL: Session = {
  modeId: null,
  isChoosing: true,
  plans: [START],
  pending: null,
  settings: { haul: "any", sortBy: "price", isGrouped: false },
  budget: null,
  isBudgetOwn: false,
  weekendNights: 2,
  openRegions: [],
  direction: "onward",
  notice: null,
};

const store = createHistoryStore<Session>("routeBuilder", INITIAL);

function planOf({ plans }: Session): RoutePlan {
  return plans[plans.length - 1];
}

/** Names the decision on screen. A change of step is what Back should return to. */
function stepOf(session: Session): string {
  const plan = planOf(session);
  if (session.isChoosing) return "start";
  if (session.pending) return `stay-${session.pending.code}`;
  return plan.ending.kind === "open" ? `next-${plan.stops.length}` : "done";
}

function update(patch: Partial<Session>) {
  const current = store.get();
  const next = { ...current, ...patch };
  store.set(next, stepOf(next) !== stepOf(current));
}

function commit(next: RoutePlan, patch: Partial<Session> = {}) {
  const { plans } = store.get();
  update({ plans: [...plans, next].slice(-MAX_UNDO), pending: null, notice: null, ...patch });
}

/** Commits a change to the middle of a trip, reporting what it did to the flights after it. */
function edit(next: RoutePlan) {
  commit(next, { notice: describeChange(planOf(store.get()), next) });
}

export function useRouteSession() {
  const session = useSyncExternalStore(store.subscribe, store.get, store.getInitial);
  const plan = planOf(session);
  const route = useMemo(() => buildRoute(plan), [plan]);

  return {
    ...session,
    plan, route,
    mode: MODES.find((m) => m.id === session.modeId) ?? null,
    step: stepOf(session),
    isFull: plan.stops.length >= MAX_ROUTE_STOPS,
    fareLeft: session.budget === null ? null : session.budget - route.price,
    canUndo: session.plans.length > 1 || session.pending !== null,

    chooseMode(mode: Mode) {
      const { modeId, isBudgetOwn, settings, budget } = session;
      if (mode.id === modeId) return update({ isChoosing: false });
      update({
        modeId: mode.id,
        isChoosing: false,
        settings: { ...settings, haul: mode.haul, isGrouped: mode.isGrouped },
        budget: isBudgetOwn ? budget : mode.budget,
      });
    },
    reopenStart: () => update({ isChoosing: true }),
    closeStart: () => update({ isChoosing: false }),
    setPending: (pending: PendingStop | null) => update({ pending, notice: null }),
    /** Backs out of an unanswered stay first, because that is the last thing the traveller did. */
    undo() {
      if (session.pending) return update({ pending: null });
      if (session.plans.length > 1) update({ plans: session.plans.slice(0, -1), notice: null });
    },
    setHome: (home: string) => commit({ ...plan, home, stops: [], ending: { kind: "open" } }, { direction: "onward" }),
    setDate: (date: string) => edit({ ...plan, date }),
    confirmStay(nights: number, travelDays?: number) {
      if (session.pending) commit(addStop(plan, { ...session.pending, nights, travelDays }), { direction: "onward" });
    },
    setNights: (index: number, nights: number) =>
      edit(updateStop(plan, index, { nights: Math.min(MAX_ROUTE_NIGHTS, Math.max(1, nights)) })),
    setVariant: (index: number, variant: number) => edit(updateStop(plan, index, { variant })),
    remove: (index: number) => edit(removeStop(plan, index)),
    setEnding: (ending: Ending) => commit({ ...plan, ending }),
    keepAdding: () => commit({ ...plan, ending: { kind: "open" } }, { direction: "onward" }),
    pickReturnTrip: (code: string) =>
      commit({
        ...plan,
        stops: [{ code, nights: session.weekendNights, arriveBy: "flight", variant: 0 }],
        ending: { kind: "flight", to: plan.home, variant: 0 },
      }),
    reset: () => commit({ ...plan, stops: [], ending: { kind: "open" } }, { direction: "onward" }),
    setSettings: (settings: ListSettings) => update({ settings }),
    setBudget: (budget: number | null) => update({ budget, isBudgetOwn: true }),
    setWeekendNights: (weekendNights: number) => update({ weekendNights }),
    openRegion: (title: string) => update({ openRegions: [...session.openRegions, title] }),
    setDirection: (direction: Direction) => update({ direction }),
    dismissNotice: () => update({ notice: null }),
  };
}

export type RouteSession = ReturnType<typeof useRouteSession>;
