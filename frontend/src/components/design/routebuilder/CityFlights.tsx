"use client";

/** The cheapest flights onward, one per city, as a single list or by region. */

import { useMemo, useState } from "react";
import { groupByRegion, onwardOptions, type RegionGroup } from "@/lib/routePlan";
import type { Flight } from "@/lib/sampleFlights";
import { cityOf } from "@/lib/sampleRouting";
import { FlightChoice } from "./FlightChoice";
import type { ListSettings } from "./RouteBuilder";
import { SECONDARY } from "./styles";
import type { RoutePlanner } from "./useRoutePlan";

const GROUP_PREVIEW = 4;
const GRID = "grid gap-3 xl:grid-cols-2";

interface CityFlightsProps {
  planner: RoutePlanner;
  settings: ListSettings;
  fareLeft: number | null;
}

function RegionSection({ group, origin, renderFlight }: {
  group: RegionGroup;
  origin: string;
  renderFlight: (flight: Flight) => React.ReactNode;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const shown = isExpanded ? group.flights : group.flights.slice(0, GROUP_PREVIEW);
  return (
    <section>
      <h3 className="design-display mb-3 text-2xl font-bold">{group.title} from {origin}</h3>
      <ul className={GRID}>{shown.map(renderFlight)}</ul>
      {shown.length < group.flights.length && (
        <button type="button" onClick={() => setIsExpanded(true)} className={`${SECONDARY} mt-3`}>
          Show all {group.flights.length}
          <span className="sr-only"> in {group.title}</span>
        </button>
      )}
    </section>
  );
}

export function CityFlights({ planner, settings, fareLeft }: CityFlightsProps) {
  const { plan, route, setPending } = planner;
  const { haul, sortBy, isGrouped } = settings;
  const flights = useMemo(() => onwardOptions(plan, haul, sortBy), [plan, haul, sortBy]);
  const groups = useMemo(() => (isGrouped ? groupByRegion(plan, haul, sortBy) : []), [plan, haul, sortBy, isGrouped]);

  const renderFlight = (flight: Flight) => (
    <FlightChoice
      key={flight.to}
      flights={[flight]}
      price={flight.price}
      hasCity
      fareLeft={fareLeft}
      onPick={() => setPending({ code: flight.to, arriveBy: "flight", variant: flight.variant })}
    />
  );

  if (flights.length === 0) {
    return <p className="text-lg">No flights of that length from {cityOf(route.origin)}. Try “Any length”.</p>;
  }
  if (!isGrouped) return <ul className={GRID}>{flights.map(renderFlight)}</ul>;
  return (
    <div className="space-y-10">
      {groups.map((group) => (
        <RegionSection key={group.title} group={group} origin={cityOf(route.origin)} renderFlight={renderFlight} />
      ))}
    </div>
  );
}
