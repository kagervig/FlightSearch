/** Keeps a separate trip for each kind of trip the route builder plans, so changing kind never mixes or loses them. */

import { isKnownPlace } from "./airports";
import { hasKnownPlaces, type PlannedStop, type RoutePlan } from "./routePlan";

export interface FlowTrip {
  /** Oldest first; the last is current and the rest are for undo. */
  plans: RoutePlan[];
  /** The city picked but still waiting for its length of stay to be confirmed. */
  pending: PlannedStop | null;
}

type SavedTrips<Id extends string, T> = Partial<Record<Id, T>>;

export function currentPlan({ plans }: FlowTrip): RoutePlan {
  return plans[plans.length - 1];
}

export function hasStarted(trip: FlowTrip): boolean {
  return trip.pending !== null || currentPlan(trip).stops.length > 0;
}

export function usesKnownPlaces({ plans, pending }: FlowTrip): boolean {
  return plans.every(hasKnownPlaces) && (pending === null || isKnownPlace(pending.code));
}

/** Goes back to the last version of the trip that can still be searched. Null when there isn't one. */
export function keepKnownPlaces<T extends FlowTrip>(trip: T): T | null {
  const plans = trip.plans.filter(hasKnownPlaces);
  if (plans.length === 0) return null;
  const isCurrentKept = hasKnownPlaces(currentPlan(trip));
  const isPendingKept = isCurrentKept && trip.pending !== null && isKnownPlace(trip.pending.code);
  return { ...trip, plans, pending: isPendingKept ? trip.pending : null };
}

/** Saves the trip being left and opens the other flow's own trip, or a fresh one. */
export function switchFlow<Id extends string, T extends FlowTrip>(
  from: Id | null, current: T, saved: SavedTrips<Id, T>, to: Id, fresh: T
): { current: T; saved: SavedTrips<Id, T> } {
  if (from === to) return { current, saved };
  const remaining = { ...saved };
  if (from !== null && hasStarted(current)) remaining[from] = current;
  const restored = remaining[to];
  delete remaining[to];
  return { current: restored ?? fresh, saved: remaining };
}
