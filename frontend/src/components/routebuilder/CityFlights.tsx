"use client";

/** The cheapest flights onward, one per city, as a single list or by region. */

import { useMemo } from "react";
import { LiveStatus } from "@/components/live/LiveStatus";
import { SECONDARY } from "@/components/shared/buttonStyles";
import { useLiveExplore } from "@/hooks/useLiveFares";
import { cityOf } from "@/lib/airports";
import type { Flight } from "@/lib/flights";
import { groupByRegion, LIST_SIZE, onwardOptions, type RegionGroup } from "@/lib/routePlan";
import { FlightChoice } from "./FlightChoice";
import type { RouteSession } from "./useRouteSession";

const GROUP_PREVIEW = 4;
const GRID = "grid gap-3 xl:grid-cols-2";

interface RegionSectionProps {
  group: RegionGroup;
  origin: string;
  isOpen: boolean;
  onOpen: () => void;
  renderFlight: (flight: Flight) => React.ReactNode;
}

function RegionSection({ group, origin, isOpen, onOpen, renderFlight }: RegionSectionProps) {
  const shown = isOpen ? group.flights : group.flights.slice(0, GROUP_PREVIEW);

  function handleOpen(e: React.MouseEvent<HTMLButtonElement>) {
    const list = e.currentTarget.previousElementSibling;
    onOpen();
    // The button goes away, so the keyboard moves on to the first flight it revealed
    requestAnimationFrame(() => list?.children[GROUP_PREVIEW]?.querySelector("button")?.focus());
  }

  return (
    <section>
      <h2 className="display-type mb-3 text-2xl font-bold">{group.title} from {origin}</h2>
      <ul className={GRID}>{shown.map(renderFlight)}</ul>
      {shown.length < group.flights.length && (
        <button type="button" onClick={handleOpen} className={`${SECONDARY} mt-3`}>
          Show all {group.flights.length}
          <span className="sr-only"> in {group.title}</span>
        </button>
      )}
    </section>
  );
}

export function CityFlights({ session }: { session: RouteSession }) {
  const { plan, route, settings, fareLeft, openRegions, openRegion, setPending, setSettings } = session;
  const { haul, sortBy, isGrouped } = settings;
  const explore = useLiveExplore(route.origin, route.leaveDate);
  // The route is included because a live price can move the date without changing the plan
  const flights = useMemo(() => onwardOptions(plan, haul, sortBy), [plan, haul, sortBy, route]); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = useMemo(() => (isGrouped ? groupByRegion(plan, haul, sortBy) : []), [plan, haul, sortBy, isGrouped, route]); // eslint-disable-line react-hooks/exhaustive-deps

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

  if (explore.isLoading || explore.error) return <LiveStatus search={explore} />;
  if (flights.length === 0) {
    return <p className="text-lg">No flights of that length from {cityOf(route.origin)}. Try “Any length”.</p>;
  }
  if (isGrouped) {
    return (
      <div className="space-y-10">
        {groups.map((group) => (
          <RegionSection
            key={group.title}
            group={group}
            origin={cityOf(route.origin)}
            isOpen={openRegions.includes(group.title)}
            onOpen={() => openRegion(group.title)}
            renderFlight={renderFlight}
          />
        ))}
      </div>
    );
  }
  return (
    <>
      <p className="mb-3">
        The {flights.length === LIST_SIZE ? `${LIST_SIZE} cheapest cities` : `${flights.length} cities`} from{" "}
        {cityOf(route.origin)}, {sortBy === "price" ? "cheapest" : "shortest flight"} first.
      </p>
      <ul className={GRID}>{flights.map(renderFlight)}</ul>
      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p>Don’t see your city?</p>
        <button
          type="button"
          onClick={() => {
            setSettings({ ...settings, isGrouped: true });
            window.scrollTo({ top: 0 });
            document.querySelector("main")?.focus({ preventScroll: true });
          }}
          className={SECONDARY}
        >
          See every city by region
        </button>
      </div>
    </>
  );
}
