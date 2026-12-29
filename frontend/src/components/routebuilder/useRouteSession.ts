"use client";

/** Route builder state: the plan, the settings around it, and undo. Kept in browser history. */

import { useMemo, useSyncExternalStore } from "react";
import { cityOf } from "@/lib/airports";
import { useFaresVersion, useLiveLegs } from "@/hooks/useLiveFares";
import { placeOf } from "@/lib/citySearch";
import { formatMoney, subscribeToCurrency } from "@/lib/currency";
import { nextFriday, shiftIsoDate, todayIso } from "@/lib/dates";
import type { SortBy } from "@/lib/flights";
import { getFlightSource } from "@/lib/flightSource";
import { createHistoryStore } from "@/lib/historyStore";
import { DEFAULT_HOME, getHomeAirport, setHomeAirport, subscribeWithHome } from "@/lib/homeAirport";
import { TRIP_TYPE_PARAM } from "@/lib/paths";
import { addStop, buildRoute, changeHome, describeChange, describeTotals, legsToPrice, MAX_ROUTE_NIGHTS, MAX_ROUTE_STOPS, removeStop, updateStop, type Ending, type Haul, type PlannedStop, type RoutePlan, type WeekendOption } from "@/lib/routePlan";
import { readFromTab, saveToTab } from "@/lib/tabStorage";
import { currentPlan as planOf, hasStarted, keepKnownPlaces, switchFlow, usesKnownPlaces, type FlowTrip } from "@/lib/tripFlows";
import { DEFAULT_LEAD_DAYS, DEFAULT_NIGHTS } from "@/lib/trips";
import { MODES, type Mode, type ModeId } from "./modes";

const MAX_UNDO = 30;
const STORAGE_KEY = "routeBuilderTrips";
const START_DATE = shiftIsoDate(todayIso(), DEFAULT_LEAD_DAYS);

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
  beforeHome?: Pick<Session, "plans" | "pending" | "savedTrips">;
}

/** Everything that belongs to one trip, and is put away when the traveller plans a different kind. */
export interface ModeTrip extends FlowTrip {
  settings: ListSettings;
  openRegions: string[];
  direction: Direction;
}

type SavedTrips = Partial<Record<ModeId, ModeTrip>>;

interface Session extends ModeTrip {
  modeId: ModeId | null;
  /** On the start screen, which can be reopened while a trip is in progress. */
  isChoosing: boolean;
  /** Trips of the other kinds, waiting to be picked up again. */
  savedTrips: SavedTrips;
  /** The date the next trip starts with. */
  startDate: string;
  budget: number | null;
  /** The traveller set the budget, so picking another starting point shouldn't replace it. */
  isBudgetOwn: boolean;
  weekendNights: number;
  /** What an edit did to later flights. */
  notice: Notice | null;
}

function emptyTrip(home: string, date: string, mode?: Mode): ModeTrip {
  return {
    plans: [{ home, date, stops: [], ending: { kind: "open" } }],
    pending: null,
    settings: { haul: mode?.haul ?? "any", sortBy: "price", isGrouped: mode?.isGrouped ?? false },
    openRegions: [],
    direction: "onward",
  };
}

function tripOf({ plans, pending, settings, openRegions, direction }: Session): ModeTrip {
  return { plans, pending, settings, openRegions, direction };
}

const INITIAL: Session = {
  modeId: null,
  isChoosing: true,
  savedTrips: {},
  startDate: START_DATE,
  ...emptyTrip(DEFAULT_HOME, START_DATE),
  budget: null,
  isBudgetOwn: false,
  weekendNights: 2,
  notice: null,
};

/** Moves a trip, and the undo steps behind it, to another home. */
function moveTrip<T extends FlowTrip>(trip: T, home: string): T {
  const plans = trip.plans.map((plan) => changeHome(plan, home));
  const { pending } = trip;
  const isPendingHome = pending !== null && cityOf(pending.code) === cityOf(home);
  const isFirstFlight = pending?.arriveBy === "flight" && planOf({ plans, pending }).stops.length === 0;
  return {
    ...trip,
    plans,
    pending: isPendingHome ? null : pending && { ...pending, variant: isFirstFlight ? 0 : pending.variant },
  };
}

function mapTrips(trips: SavedTrips, change: (trip: ModeTrip) => ModeTrip): SavedTrips {
  return Object.fromEntries(Object.entries(trips).map(([id, trip]) => [id, change(trip)]));
}

function withCurrentHome(session: Session): Session {
  const home = getHomeAirport();
  const before = planOf(session);
  if (before.home === home) return session;
  const moved = moveTrip(session, home);
  const after = planOf(moved);
  const { plans, pending, savedTrips } = session;
  return {
    ...moved,
    savedTrips: mapTrips(savedTrips, (trip) => moveTrip(trip, home)),
    notice:
      before.stops.length > 0
        ? { text: describeHomeChange(before, after), afterStops: 0, beforeHome: { plans, pending, savedTrips } }
        : null,
  };
}

/** Leaves out places the flights no longer include, because a saved trip can be older than the flights. */
function withKnownPlaces(session: Session): Session {
  const beforeHome = session.notice?.beforeHome;
  const trips = [session, ...Object.values(session.savedTrips), ...(beforeHome ? [beforeHome] : [])];
  if (trips.every(usesKnownPlaces)) return session;
  const mode = MODES.find((m) => m.id === session.modeId);
  const savedTrips = Object.fromEntries(
    Object.entries(session.savedTrips).flatMap(([id, trip]) => {
      const kept = keepKnownPlaces(trip);
      return kept ? [[id, kept]] : [];
    })
  );
  return {
    ...session,
    ...(keepKnownPlaces(tripOf(session)) ?? emptyTrip(getHomeAirport(), session.startDate, mode)),
    savedTrips,
    notice: null,
  };
}

function bringUpToDate(saved: Session): Session {
  return withCurrentHome(withKnownPlaces(saved));
}

function describeHomeChange(before: RoutePlan, after: RoutePlan): string {
  const isDropped = after.stops.length < before.stops.length;
  const dropped = isDropped ? ` ${cityOf(after.home)} is no longer a stop.` : "";
  const totals = describeTotals(buildRoute(after).price, buildRoute(before).price);
  return [`Your trip now starts from ${placeOf(after.home)}.${dropped}`, ...totals].join(" ");
}

/** Opens a kind of trip where it was left, or a fresh one. */
function withMode(session: Session, mode: Mode): Session {
  const { modeId, isBudgetOwn, budget, savedTrips, startDate } = session;
  if (mode.id === modeId && hasStarted(session)) return { ...session, isChoosing: false };
  // Weekends open on the next one, until the traveller picks a date
  const date = mode.id === "weekend" && startDate === START_DATE ? nextFriday(todayIso()) : startDate;
  const fresh = emptyTrip(planOf(session).home, date, mode);
  const { current, saved } = switchFlow(modeId, tripOf(session), savedTrips, mode.id, fresh);
  return {
    ...session,
    modeId: mode.id,
    isChoosing: false,
    ...current,
    savedTrips: saved,
    budget: isBudgetOwn ? budget : mode.budget,
    notice: null,
  };
}

/** A fresh visit opens the kind of trip in its address, or the start screen, which offers the trips this tab was planning. */
function readLastTrip(): Session {
  const saved = readFromTab<Session>(STORAGE_KEY);
  const session = saved ? { ...saved, isChoosing: true, notice: null } : INITIAL;
  const type = new URLSearchParams(window.location.search).get(TRIP_TYPE_PARAM);
  const mode = MODES.find((m) => m.id === type);
  return mode ? withMode(session, mode) : session;
}

const store = createHistoryStore<Session>(STORAGE_KEY, INITIAL, readLastTrip, bringUpToDate);
const subscribeToSession = subscribeWithHome(store, withCurrentHome);

function subscribe(listener: () => void) {
  const unsubscribe = subscribeToSession(() => {
    saveToTab(STORAGE_KEY, store.get());
    listener();
  });
  // A message on screen quotes totals in the currency it was written in
  const unsubscribeCurrency = subscribeToCurrency(() => store.set({ ...store.get(), notice: null }));
  return () => {
    unsubscribeCurrency();
    unsubscribe();
  };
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
  if (!text && notice) text = getFlightSource().live ? "Trip updated." : `Trip updated. Total ${formatMoney(buildRoute(next).price)}.`;
  commit(next, { notice: text ? { text, afterStops: Math.min(afterStops, notice?.afterStops ?? afterStops) } : null });
}

export function useRouteSession() {
  const session = useSyncExternalStore(subscribe, store.get, store.getInitial);
  const plan = planOf(session);
  const faresVersion = useFaresVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a live price arriving changes the route without changing the plan
  const route = useMemo(() => buildRoute(plan), [plan, faresVersion]);
  const liveSearch = useLiveLegs(legsToPrice(plan, session.pending));

  return {
    ...session,
    plan, route, faresVersion, liveSearch,
    /** Live prices are on, but part of the total isn't one. */
    hasStoredPrices: route.segments.some((s) => s.kind === "flight" && s.flight.isStored),
    mode: MODES.find((m) => m.id === session.modeId) ?? null,
    step: stepOf(session),
    isFull: plan.stops.length >= MAX_ROUTE_STOPS,
    fareLeft: session.budget === null ? null : session.budget - route.price,
    canUndo: session.plans.length > 1 || session.pending !== null,

    chooseMode: (mode: Mode) => update(withMode(session, mode)),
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
    /** Sets the date for new trips, leaving a trip in progress on its own dates. */
    setStartDate: (startDate: string) =>
      update(hasStarted(session) ? { startDate } : { startDate, plans: [{ ...plan, date: startDate }] }),
    setDate(date: string) {
      edit({ ...plan, date }, 0);
      update({ startDate: date });
    },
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
