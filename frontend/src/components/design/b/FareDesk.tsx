"use client";

/** Direction B. A single working screen: edit the trip on top, compare every order below. */

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { CityPicker } from "@/components/design/shared/CityPicker";
import { DateField } from "@/components/design/shared/DateField";
import { NightsStepper } from "@/components/design/shared/NightsStepper";
import { ProposalTag } from "@/components/design/shared/ProposalTag";
import { useTripPlan, type TripPlan, type TripPlanWithCosts } from "@/components/design/shared/useTripPlan";
import { cityOf, formatDay, formatFare, type SortBy, type Trip } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";
import { DateFares } from "./DateFares";
import { FareGrid } from "./FareGrid";
import { OrdersTable } from "./OrdersTable";
import { SelectedOrder } from "./SelectedOrder";
import { TradeoffChart } from "./TradeoffChart";

const EARLIEST_DEPARTURE = "07:00";
const WRAP = "mx-auto max-w-[1440px] px-4 sm:px-6";
const FIELD = "flex h-14 items-center bg-white text-lg text-black";
const HEADING = "design-display text-3xl font-bold";

interface Filters {
  isDirectOnly: boolean;
  isLateStart: boolean;
}

function matchesFilters(trip: Trip, { isDirectOnly, isLateStart }: Filters): boolean {
  return trip.legs.every(
    (leg) => (!isDirectOnly || !leg.via) && (!isLateStart || leg.departureTime >= EARLIEST_DEPARTURE)
  );
}

function QueryBar({ plan }: { plan: TripPlanWithCosts }) {
  const taken = [plan.home, ...plan.stops.map((s) => s.code)];
  return (
    <div className="design-display flex flex-wrap gap-1.5">
      <CityPicker title="Leave from" exclude={[plan.home]} onPick={plan.changeHome} className={cn(FIELD, "gap-2 px-3 hover:underline")}>
        From <strong>{cityOf(plan.home)}</strong>
      </CityPicker>
      <DateField value={plan.date} onChange={plan.setDate} className={cn(FIELD, "inline-flex px-3 font-bold")} />
      {plan.stops.map((stop) => (
        <div key={stop.code} className={cn(FIELD, "pl-3")}>
          <strong className="mr-1">{cityOf(stop.code)}</strong>
          <NightsStepper stop={stop} onChange={(nights) => plan.setNights(stop.code, nights)} buttonClassName="w-8" />
          <button
            type="button"
            aria-label={`Remove ${cityOf(stop.code)}`}
            disabled={plan.stops.length === 1}
            onClick={() => plan.removeStop(stop.code)}
            className="flex h-14 w-9 items-center justify-center border-l border-neutral-300 disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      <CityPicker
        title="Add a city"
        exclude={taken}
        notes={new Map(plan.cityCosts.map(({ code, extra }) => [code, `${extra < 0 ? "-" : "+"}${formatFare(Math.abs(extra))}`]))}
        disabled={plan.isFull}
        onPick={plan.addStop}
        className="flex h-14 items-center gap-2 border-2 border-black px-3 text-lg font-bold text-black hover:bg-white disabled:opacity-60"
      >
        <Plus className="h-5 w-5" /> {plan.isFull ? "Five cities, full" : "Add city"}
      </CityPicker>
    </div>
  );
}

function FilterBar({ plan, filters, onChange }: { plan: TripPlan; filters: Filters; onChange: (f: Filters) => void }) {
  const sorts: { value: SortBy; label: string }[] = [
    { value: "price", label: "Price" },
    { value: "duration", label: "Time" },
  ];
  const checks: { key: keyof Filters; label: string }[] = [
    { key: "isDirectOnly", label: "Direct only" },
    { key: "isLateStart", label: `Nothing before ${EARLIEST_DEPARTURE}` },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
      <div role="group" aria-label="Sort by" className="flex items-center gap-1">
        <span className="mr-1 text-(--d-soft)">Sort</span>
        {sorts.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={plan.sortBy === value}
            onClick={() => plan.setSortBy(value)}
            className={cn("h-11 px-3 font-semibold", plan.sortBy === value ? "bg-(--d-ink) text-(--d-panel)" : "underline underline-offset-4")}
          >
            {label}
          </button>
        ))}
      </div>
      {checks.map(({ key, label }) => (
        <label key={key} className="flex min-h-11 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={filters[key]}
            onChange={(e) => onChange({ ...filters, [key]: e.target.checked })}
            className="h-5 w-5 accent-(--d-ink)"
          />
          {label}
        </label>
      ))}
    </div>
  );
}

function AddCityFares({ plan }: { plan: TripPlanWithCosts }) {
  if (plan.isFull) return <p>The trip has five cities, which is the limit. Remove one to see what others would add.</p>;
  return (
    <ul className="design-display grid grid-cols-2 gap-x-6 text-lg tabular-nums sm:grid-cols-3">
      {plan.cityCosts.map(({ code, extra }) => (
        <li key={code} className="border-b border-(--d-line)">
          <button type="button" onClick={() => plan.addStop(code)} className="flex min-h-11 w-full items-center justify-between gap-2 text-left hover:underline">
            {cityOf(code)}
            <strong>{extra < 0 ? "-" : "+"}{formatFare(Math.abs(extra))}</strong>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function FareDesk() {
  const plan = useTripPlan();
  const [filters, setFilters] = useState<Filters>({ isDirectOnly: false, isLateStart: false });
  const [pickedId, setPickedId] = useState<string | null>(null);

  const trips = plan.trips.filter((t) => matchesFilters(t, filters));
  const selected = trips.find((t) => t.id === pickedId) ?? trips[0];

  return (
    <div>
      <header className="on-ground bg-(--d-ground) text-(--d-on-ground)">
        <div className={cn(WRAP, "py-4")}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <span className="design-display text-2xl font-extrabold">CityHopper</span>
            <nav aria-label="Page" className="-mx-3 flex font-semibold">
              {[["#orders", "Orders"], ["#dates", "Dates"], ["#grid", "Fare grid"]].map(([href, label]) => (
                <a key={href} href={href} className="flex min-h-11 items-center px-3 hover:underline">{label}</a>
              ))}
            </nav>
          </div>
          <h1 className="design-display mt-2 mb-4 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-none font-extrabold">
            {plan.trips.length} {plan.trips.length === 1 ? "order" : "orders"} priced, from {formatFare(Math.min(...plan.trips.map((t) => t.price)))}
          </h1>
          <QueryBar plan={plan} />
        </div>
      </header>

      <main className={cn(WRAP, "pb-20")}>
        <section id="orders" className="pt-4">
          <FilterBar plan={plan} filters={filters} onChange={setFilters} />
          {selected ? (
            <div className="mt-2 grid gap-10 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              <div className="min-w-0"><OrdersTable trips={trips} selectedId={selected.id} onSelect={setPickedId} /></div>
              <div className="min-w-0 space-y-8">
                <SelectedOrder trip={selected} />
                <section>
                  <h2 className="design-display text-2xl font-bold">Fare against travel time</h2>
                  <p className="mb-3 text-(--d-soft)">Solid dots are the best deals: any quicker order costs more.</p>
                  <TradeoffChart trips={trips} selectedId={selected.id} onSelect={setPickedId} />
                </section>
              </div>
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="design-display text-3xl font-bold">No order fits both filters</p>
              <button
                type="button"
                onClick={() => setFilters({ isDirectOnly: false, isLateStart: false })}
                className="mt-4 min-h-12 bg-(--d-action) px-6 font-bold text-(--d-on-action)"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section id="dates" className="mt-16">
          <h2 className={HEADING}>Leave another day</h2>
          <p className="text-(--d-soft)">Cheapest total for the same cities and nights. Yellow is the lowest.</p>
          <div className="mt-1 mb-4"><ProposalTag needs="a search across a range of departure dates" /></div>
          <DateFares plan={plan} />
        </section>

        <div className="mt-16 grid gap-12 lg:grid-cols-2">
          <section id="grid" className="min-w-0">
            <h2 className={HEADING}>Fare grid</h2>
            <p className="mb-4 text-(--d-soft)">
              One-way fares if you flew on {formatDay(plan.date, { weekday: "short" })}. The selected order is outlined.
            </p>
            {selected && <FareGrid trip={selected} date={plan.date} />}
          </section>
          <section className="min-w-0">
            <h2 className={HEADING}>What one more city costs</h2>
            <p className="mb-4 text-(--d-soft)">Added to the cheapest total for a 3-night stay, after re-sorting the whole trip.</p>
            <AddCityFares plan={plan} />
          </section>
        </div>
      </main>
    </div>
  );
}
