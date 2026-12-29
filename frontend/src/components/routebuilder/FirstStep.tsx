"use client";

/** The first flight out of home: return trips for a weekend, one-way flights for everything else. */

import { useMemo } from "react";
import { LiveStatus } from "@/components/live/LiveStatus";
import { DateInput } from "@/components/shared/DateInput";
import { useLiveExplore } from "@/hooks/useLiveFares";
import { placeOf } from "@/lib/citySearch";
import { formatDay, shiftIsoDate } from "@/lib/dates";
import { weekendOptions } from "@/lib/routePlan";
import { BudgetField } from "./BudgetField";
import { CityFlights } from "./CityFlights";
import { FlightChoice } from "./FlightChoice";
import { ListControls, Segments } from "./ListControls";
import type { RouteSession } from "./useRouteSession";

const WEEKEND_NIGHTS = [2, 3, 4, 5];
// Matches the height of the switches these fields sit beside
const FIELD_HEIGHT = "h-[52px]";

function Weekend({ session }: { session: RouteSession }) {
  const { plan, settings, fareLeft, weekendNights, faresVersion } = session;
  const { haul, sortBy } = settings;
  const explore = useLiveExplore(plan.home, plan.date, shiftIsoDate(plan.date, weekendNights));
  const isWaiting = explore.isLoading || explore.error !== null;
  const options = useMemo(
    () => weekendOptions(plan.home, plan.date, weekendNights, haul, sortBy),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a live price arriving adds options
    [plan.home, plan.date, weekendNights, haul, sortBy, faresVersion]
  );
  return (
    <>
      <div className="mt-5 flex flex-wrap items-start gap-4">
        <DateInput label="Leaving" value={plan.date} onChange={session.setDate} nights={weekendNights} className={FIELD_HEIGHT} />
        <div>
          <span className="mb-1 block font-semibold">Nights away, and the day you’re back</span>
          <Segments
            label="Nights away"
            value={String(weekendNights)}
            options={WEEKEND_NIGHTS.map((n) => ({
              value: String(n),
              label: `${n} nights`,
              note: formatDay(shiftIsoDate(plan.date, n), { weekday: "short" }),
            }))}
            onChange={(value) => session.setWeekendNights(Number(value))}
          />
        </div>
      </div>
      <div className="mt-4 mb-6">
        <ListControls settings={settings} onChange={session.setSettings} hasGrouping={false} />
      </div>
      <LiveStatus search={explore} />
      {options.length === 0 && !isWaiting && <p className="text-lg">No return flights of that length. Try “Any length”.</p>}
      <ul className="grid gap-3 xl:grid-cols-2">
        {options.map((option) => (
          <FlightChoice
            key={option.out.to}
            flights={[option.out, option.back]}
            price={option.price}
            hasCity
            note={option.out.departureTime ? "You can change either flight after you pick" : "We’ll check both flights once you pick, so the total can change"}
            fareLeft={fareLeft}
            onPick={() => session.pickReturnTrip(option)}
          />
        ))}
      </ul>
    </>
  );
}

export function FirstStep({ session }: { session: RouteSession }) {
  const { plan, mode, budget } = session;
  const home = placeOf(plan.home);
  const isWeekend = mode?.id === "weekend";
  return (
    <div className="px-5 py-8 sm:px-8">
      <h1 className="display-type text-4xl leading-tight font-bold">
        {isWeekend ? `Weekends away from ${home}` : `Where to first from ${home}?`}
      </h1>
      <p className="mt-2 max-w-[60ch] text-lg">
        {isWeekend
          ? "Each price covers both flights on the days you choose."
          : "Pick a flight and we’ll ask how long you want to stay."}
      </p>
      {isWeekend ? (
        <Weekend session={session} />
      ) : (
        <>
          <div className="mt-5 mb-6 flex flex-wrap items-end gap-3">
            {mode?.id === "budget" && budget !== null && (
              <BudgetField budget={budget} onChange={session.setBudget} className={FIELD_HEIGHT} />
            )}
            <DateInput label="Leaving" value={plan.date} onChange={session.setDate} className={FIELD_HEIGHT} />
            <ListControls settings={session.settings} onChange={session.setSettings} />
          </div>
          <CityFlights session={session} />
        </>
      )}
    </div>
  );
}
