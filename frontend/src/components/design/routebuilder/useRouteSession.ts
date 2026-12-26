"use client";

/** Route builder state: the plan, the settings around it, and undo. Kept in browser history. */

import { useMemo, useSyncExternalStore } from "react";
import {
  MAX_ROUTE_NIGHTS,
  MAX_ROUTE_STOPS,
  addStop,
  buildRoute,
  changeHome,
  describeChange,
  removeStop,
  updateStop,
  type Ending,
  type Haul,
  type PlannedStop,
  type RoutePlan,
  type SortBy,
  type WeekendOption,
} from "@/lib/routePlan";
import { createHistoryStore } from "@/lib/historyStore";
import { readFromTab, saveToTab } from "@/lib/tabStorage";
import { getHomeAirport, setHomeAirport, subscribeWithHome } from "@/lib/homeAirport";
import { placeOf } from "@/lib/citySearch";
import { DEFAULT_LEAD_DAYS, DEFAULT_NIGHTS, SAMPLE_HOME, cityOf, formatFare, shiftIsoDate, todayIso } from "@/lib/sampleRouting";
import { MODES, type Mode, type ModeId } from "./modes";

const MAX_UNDO = 30;
const STORAGE_KEY = "routeBuilder";
const START: RoutePlan = {
  home: SAMPLE_HOME,
  date: shiftIsoDate(todayIso(), DEFAULT_LEAD_DAYS),
  stops: [],
  ending: { kind: "open" },
};

export type Direction = "onward" | "home" | "overland";

export interface ListSettings {
  haul: Haul;
  sortBy: SortBy;
  isGrouped: boolean;
}

interface Notice {
  text: string;
  /** How many stops the message sits below, which keeps it out from above the controls in use. */
  afterStops: number;
  /** The trip before a change of home, which rewrites every undo step and so needs its own way back. */
  beforeHome?: Pick<Session, "plans" | "pending">;
}

interface Session {
  modeId: ModeId | null;
  /** On the start screen, which can be reopened while a trip is in progress. */
  isChoosing: boolean;
  /** Oldest first; the last is current and the rest are for undo. */
  plans: RoutePlan[];
  /** The city picked but still waiting for its length of stay to be confirmed. */
  pending: PlannedStop | null;
  settings: ListSettings;
  budget: number | null;
  /** The traveller set the budget, so picking another starting point shouldn't replace it. */
  isBudgetOwn: boolean;
  weekendNights: number;
  openRegions: string[];
  direction: Direction;
  /** What an edit did to later flights. */
  notice: Notice | null;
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

function planOf({ plans }: Session): RoutePlan {
  return plans[plans.length - 1];
}

/** Moves a saved trip, and the undo steps behind it, to the current home. */
function withCurrentHome(session: Session): Session {
  const home = getHomeAirport();
  const before = planOf(session);
  if (before.home === home) return session;
  const plans = session.plans.map((plan) => changeHome(plan, home));
  const after = plans[plans.length - 1];
  const { pending } = session;
  const isPendingHome = pending !== null && cityOf(pending.code) === cityOf(home);
  const isFirstFlight = pending?.arriveBy === "flight" && after.stops.length === 0;
  return {
    ...session,
    plans,
    pending: isPendingHome ? null : pending && { ...pending, variant: isFirstFlight ? 0 : pending.variant },
    notice:
      before.stops.length > 0
        ? { text: describeHomeChange(before, after), afterStops: 0, beforeHome: { plans: session.plans, pending } }
        : null,
  };
}

function describeHomeChange(before: RoutePlan, after: RoutePlan): string {
  const isDropped = after.stops.length < before.stops.length;
  const dropped = isDropped ? ` ${cityOf(after.home)} is no longer a stop.` : "";
  const total = `Total ${formatFare(buildRoute(after).price)}, was ${formatFare(buildRoute(before).price)}.`;
  return `Your trip now starts from ${placeOf(after.home)}.${dropped} ${total}`;
}

/** A fresh visit opens on the start screen, which offers the tab's last trip if it has any stops. */
function readLastTrip(): Session {
  const saved = readFromTab<Session>(STORAGE_KEY);
  return saved && planOf(saved).stops.length > 0 ? { ...saved, isChoosing: true, notice: null } : INITIAL;
}

const store = createHistoryStore<Session>(STORAGE_KEY, INITIAL, readLastTrip, withCurrentHome);
const subscribeToSession = subscribeWithHome(store, withCurrentHome);

function subscribe(listener: () => void) {
  return subscribeToSession(() => {
    saveToTab(STORAGE_KEY, store.get());
    listener();
  });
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

/**
 * Commits a change to the middle of a trip, reporting what it did to the flights after it.
 * A message already showing further up stays there, because moving it would shift the button being pressed.
 */
function edit(next: RoutePlan, afterStops: number) {
  const { notice } = store.get();
  let text = describeChange(planOf(store.get()), next);
  if (!text && notice) text = `Trip updated. Total ${formatFare(buildRoute(next).price)}.`;
  commit(next, { notice: text ? { text, afterStops: Math.min(afterStops, notice?.afterStops ?? afterStops) } : null });
}

export function useRouteSession() {
  const session = useSyncExternalStore(subscribe, store.get, store.getInitial);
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
      const { modeId, isBudgetOwn, settings, budget, direction } = session;
      if (mode.id === modeId) return update({ isChoosing: false });
      update({
        modeId: mode.id,
        isChoosing: false,
        settings: { ...settings, haul: mode.haul, isGrouped: mode.isGrouped },
        budget: isBudgetOwn ? budget : mode.budget,
        direction: direction === "overland" && !mode.hasOverland ? "onward" : direction,
      });
    },
    reopenStart: () => update({ isChoosing: true }),
    closeStart: () => update({ isChoosing: false }),
    /** The nights and journey time are kept with the city, so Back and a refresh return to the same answers. */
    setPending: (stop: Omit<PlannedStop, "nights"> & { nights?: number } | null) =>
      update({ pending: stop && { nights: DEFAULT_NIGHTS, ...stop }, notice: null }),
    /** Backs out of an unanswered stay first, because that is the last thing the traveller did. */
    undo() {
      const beforeHome = session.notice?.beforeHome;
      if (beforeHome) {
        update({ ...beforeHome, notice: null });
        return setHomeAirport(beforeHome.plans[beforeHome.plans.length - 1].home);
      }
      if (session.pending) return update({ pending: null });
      if (session.plans.length > 1) update({ plans: session.plans.slice(0, -1), notice: null });
    },
    setDate: (date: string) => edit({ ...plan, date }, 0),
    confirmStay() {
      if (session.pending) commit(addStop(plan, session.pending), { direction: "onward" });
    },
    setNights: (index: number, nights: number) =>
      edit(updateStop(plan, index, { nights: Math.min(MAX_ROUTE_NIGHTS, Math.max(1, nights)) }), index + 1),
    setVariant: (index: number, variant: number) => edit(updateStop(plan, index, { variant }), index + 1),
    setTravelDays: (index: number, travelDays: number) => edit(updateStop(plan, index, { travelDays }), index + 1),
    remove: (index: number) => edit(removeStop(plan, index), index),
    setEnding: (ending: Ending) => commit({ ...plan, ending }),
    keepAdding: () => commit({ ...plan, ending: { kind: "open" } }, { direction: "onward" }),
    pickReturnTrip: ({ out, back }: WeekendOption) =>
      commit({
        ...plan,
        stops: [{ code: out.to, nights: session.weekendNights, arriveBy: "flight", variant: out.variant }],
        ending: { kind: "flight", to: plan.home, variant: back.variant },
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
