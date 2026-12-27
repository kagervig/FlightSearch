/** Keeps a separate trip for each kind of trip the route builder plans, so changing kind never mixes or loses them. */

import type { PlannedStop, RoutePlan } from "./routePlan";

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
