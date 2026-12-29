/** Works out which live searches a multi-city trip needs, and makes them. */

import { shiftIsoDate } from "./dates";
import { getFlightSource, type LiveLookup } from "./flightSource";
import { loadLegs, type Leg } from "./liveFares";
import { listOrders, type Stop } from "./trips";

interface Walk {
  /** Carries on past a leg that hasn't been searched, as if it landed the same day. */
  isEstimate: boolean;
}

/**
 * The searches still needed to compare every order. Each leg's date depends on when the one before it lands, so
 * without an estimate only the next leg of each order is known.
 */
function legsNeeded(live: LiveLookup, home: string, stops: Stop[], departureDate: string, { isEstimate }: Walk): Leg[] {
  const needed = new Map<string, Leg>();
  for (const order of listOrders(stops)) {
    const codes = [home, ...order.map((s) => s.code), home];
    let date = departureDate;
    for (let i = 0; i < codes.length - 1; i++) {
      const leg = live.legFor(codes[i], codes[i + 1], date);
      const status = live.statusOf(leg);
      if (status === "none") break;
      let landed = date;
      if (status === "found") landed = getFlightSource().flightsBetween(codes[i], codes[i + 1], date)[0].arrivalDate;
      else {
        needed.set(`${leg.from}${leg.to}${leg.date}`, leg);
        if (!isEstimate) break;
      }
      date = shiftIsoDate(landed, order[i]?.nights ?? 0);
    }
  }
  return [...needed.values()];
}

/** About how many paid searches comparing every order will use. Zero once they have all been made. */
export function estimateSearches(home: string, stops: Stop[], date: string): number {
  const { live } = getFlightSource();
  return live && stops.length > 0 ? legsNeeded(live, home, stops, date, { isEstimate: true }).length : 0;
}

/** Makes every search the trip needs, one stage of the journey at a time, for as long as the trip is still wanted. */
export async function loadTrip(
  home: string,
  stops: Stop[],
  date: string,
  onFound: (count: number) => void,
  isWanted: () => boolean = () => true
): Promise<void> {
  const { live } = getFlightSource();
  if (!live) return;
  while (isWanted()) {
    const legs = legsNeeded(live, home, stops, date, { isEstimate: false });
    if (legs.length === 0) return;
    await loadLegs(legs, onFound);
  }
}
