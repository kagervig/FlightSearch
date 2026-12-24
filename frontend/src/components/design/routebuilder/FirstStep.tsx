"use client";

/** The first flight out of home: return trips for a weekend, one-way flights for everything else. */

import { useMemo, useState } from "react";
import { DateField } from "@/components/design/shared/DateField";
import { weekendOptions } from "@/lib/routePlan";
import { cityOf, formatDay, shiftIsoDate } from "@/lib/sampleRouting";
import { CityFlights } from "./CityFlights";
import { FlightChoice } from "./FlightChoice";
import { ListControls, Segments } from "./ListControls";
import type { ListSettings } from "./RouteBuilder";
import { FIELD } from "./styles";
import type { RoutePlanner } from "./useRoutePlan";

const WEEKEND_NIGHTS = [2, 3, 4];

export interface ListStepProps {
  planner: RoutePlanner;
  settings: ListSettings;
  onSettingsChange: (settings: ListSettings) => void;
  fareLeft: number | null;
}

function Weekend({ planner, settings, onSettingsChange, fareLeft }: ListStepProps) {
  const { plan, setDate, pickReturnTrip } = planner;
  const [nights, setNights] = useState(WEEKEND_NIGHTS[0]);
  const { haul, sortBy } = settings;
  const options = useMemo(
    () => weekendOptions(plan.home, plan.date, nights, haul, sortBy),
    [plan.home, plan.date, nights, haul, sortBy]
  );
  return (
    <>
      <div className="mt-5 flex flex-wrap items-end gap-4">
        <div>
          <span aria-hidden="true" className="mb-1 block font-semibold">Leaving</span>
          <DateField value={plan.date} onChange={setDate} className={FIELD} />
        </div>
        <div>
          <span className="mb-1 block font-semibold">Coming back</span>
          <Segments
            label="Coming back"
            value={String(nights)}
            options={WEEKEND_NIGHTS.map((n) => ({
              value: String(n),
              label: `${formatDay(shiftIsoDate(plan.date, n), { weekday: "short" })}, ${n} nights`,
            }))}
            onChange={(value) => setNights(Number(value))}
          />
        </div>
      </div>
      <div className="mt-4 mb-6">
        <ListControls settings={settings} onChange={onSettingsChange} hasGrouping={false} />
      </div>
      <ul className="grid gap-3 xl:grid-cols-2">
        {options.map(({ out, back, price }) => (
          <FlightChoice
            key={out.to}
            flights={[out, back]}
            price={price}
            hasCity
            fareLeft={fareLeft}
            onPick={() => pickReturnTrip(out.to, nights)}
          />
        ))}
      </ul>
    </>
  );
}

export function FirstStep({ isWeekend, ...props }: ListStepProps & { isWeekend: boolean }) {
  const { planner, settings, onSettingsChange, fareLeft } = props;
  const home = cityOf(planner.plan.home);
  return (
    <div className="px-5 py-8 sm:px-8">
      <h1 className="design-display text-4xl leading-tight font-bold">
        {isWeekend ? `Weekends away from ${home}` : `Where to first from ${home}?`}
      </h1>
      <p className="mt-2 max-w-[60ch] text-lg">
        {isWeekend
          ? "Each price covers both flights on the days you choose."
          : "Pick a flight and we’ll ask how long you want to stay."}
      </p>
      {isWeekend ? (
        <Weekend {...props} />
      ) : (
        <>
          <div className="mt-5 mb-6 flex flex-wrap items-center gap-3">
            <DateField value={planner.plan.date} onChange={planner.setDate} className={`${FIELD} h-[52px]`} />
            <ListControls settings={settings} onChange={onSettingsChange} />
          </div>
          <CityFlights planner={planner} settings={settings} fareLeft={fareLeft} />
        </>
      )}
    </div>
  );
}
