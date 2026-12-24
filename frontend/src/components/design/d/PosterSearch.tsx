"use client";

/** Direction D. Fill in a plain search, press one button, and watch every order get checked. */

import { useEffect, useRef, useState } from "react";
import { TripIdeas } from "@/components/design/a/TripIdeas";
import { DateField } from "@/components/design/shared/DateField";
import { usePrefersReducedMotion } from "@/components/design/shared/usePrefersReducedMotion";
import { useTripPlan } from "@/components/design/shared/useTripPlan";
import { DEFAULT_NIGHTS, cityOf, listOrders, type SortBy } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";
import { CitySearch } from "./CitySearch";
import { CitySlots } from "./CitySlots";
import { OrderCheck, type TripSearch } from "./OrderCheck";

const WRAP = "mx-auto max-w-[1240px] px-5 sm:px-8";
const GOALS: { value: SortBy; label: string }[] = [
  { value: "price", label: "Lowest fare" },
  { value: "duration", label: "Least travel" },
];

export function PosterSearch() {
  const plan = useTripPlan();
  const { home, stops, date, sortBy } = plan;
  const [search, setSearch] = useState<TripSearch | null>(null);
  // Counts presses, so repeating the same search still replays the check
  const [searchCount, setSearchCount] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const behavior = prefersReducedMotion ? "auto" : "smooth";

  const draft: TripSearch = { home, stops, date, sortBy };
  const orderCount = listOrders(stops).length;

  useEffect(() => {
    if (searchCount > 0) resultRef.current?.scrollIntoView({ behavior, block: "start" });
  }, [searchCount, behavior]);

  function runSearch(next: TripSearch) {
    setSearch(next);
    setSearchCount((count) => count + 1);
  }

  function handleAddCity(code: string) {
    plan.addStop(code);
    runSearch({ ...draft, stops: [...stops, { code, nights: DEFAULT_NIGHTS }] });
  }

  return (
    <div>
      <div className="bg-(--d-ground)">
        <header className={cn(WRAP, "flex items-center justify-between pt-4")}>
          <span className="design-display text-2xl font-bold">CityHopper</span>
          <a href="#ideas" className="-mr-3 flex min-h-11 items-center px-3 font-medium hover:underline">Trip ideas</a>
        </header>

        <form
          ref={formRef}
          aria-label="Plan a trip"
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(draft);
          }}
          className={cn(WRAP, "pt-4 pb-10")}
        >
          <h1 className="design-display text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.1] font-bold text-balance">
            Pick your cities. We’ll find the best order.
          </h1>

          <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] lg:grid-cols-[1.6fr_1fr_auto_auto]">
            <CitySearch
              label="Where do you want to go?"
              placeholder={plan.isFull ? "Five cities, trip is full" : "Type a city or country"}
              exclude={[home, ...stops.map((s) => s.code)]}
              onPick={plan.addStop}
              disabled={plan.isFull}
              inputRef={searchInputRef}
              className="md:col-span-2 lg:col-span-1"
            />
            <CitySearch
              label="Flying from"
              placeholder="Type your home city"
              exclude={[home]}
              onPick={plan.changeHome}
              selectedCity={cityOf(home)}
            />
            <div>
              <span aria-hidden="true" className="mb-1 block font-semibold">Leaving</span>
              <DateField
                value={date}
                onChange={plan.setDate}
                className="flex h-14 items-center rounded-xl border-2 border-(--d-ink) bg-(--d-panel) px-4 text-lg font-semibold whitespace-nowrap"
              />
            </div>
            <fieldset className="md:col-span-2 lg:col-span-1">
              <legend className="mb-1 font-semibold">Best means</legend>
              <div className="flex h-14 rounded-xl border-2 border-(--d-ink) bg-(--d-panel) p-1">
                {GOALS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={sortBy === value}
                    onClick={() => plan.setSortBy(value)}
                    className={cn("flex-1 rounded-lg px-3 font-semibold whitespace-nowrap", sortBy === value && "bg-(--d-ink) text-(--d-panel)")}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="mt-5"><CitySlots plan={plan} onAdd={() => searchInputRef.current?.focus()} /></div>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="submit"
              className="min-h-14 w-full rounded-full bg-(--d-action) px-8 text-xl font-bold text-(--d-on-action) hover:opacity-90 sm:w-auto"
            >
              Search flights
            </button>
            <p className="font-medium">
              {orderCount === 1
                ? "One city has one route. Add more and we’ll compare every option."
                : `We’ll check all ${orderCount} route options to find the best one.`}
            </p>
          </div>
        </form>
      </div>

      <main>
        {search && (
          <section ref={resultRef} aria-label="Best order">
            <OrderCheck
              key={searchCount}
              search={search}
              isOutdated={JSON.stringify(search) !== JSON.stringify(draft)}
              onAddCity={handleAddCity}
            />
          </section>
        )}
        <section id="ideas" className="bg-(--d-mark)">
          <div className={cn(WRAP, "py-14 lg:py-20")}>
            <h2 className="design-display mb-8 text-4xl font-bold">Start from a trip idea</h2>
            <TripIdeas plan={plan} onLoad={() => formRef.current?.scrollIntoView({ behavior, block: "start" })} />
          </div>
        </section>
      </main>

      <footer className="bg-(--d-ink) py-8 text-(--d-panel)">
        <div className={WRAP}>CityHopper plans round trips with up to five cities.</div>
      </footer>
    </div>
  );
}
