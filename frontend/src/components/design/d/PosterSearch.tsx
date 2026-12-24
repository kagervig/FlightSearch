"use client";

/** Direction D. Fill in a plain search, press one button, and watch every order get checked. */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { TripIdeas } from "@/components/design/a/TripIdeas";
import { DateInput } from "@/components/design/shared/DateInput";
import { usePrefersReducedMotion } from "@/components/design/shared/usePrefersReducedMotion";
import { PLAN_AIRPORTS } from "@/lib/routePlan";
import { DEFAULT_NIGHTS, cityOf, listOrders, type SortBy } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";
import { CitySearch } from "./CitySearch";
import { CitySlots } from "./CitySlots";
import { OrderCheck, type TripSearch } from "./OrderCheck";
import { usePosterSearch } from "./usePosterSearch";

const WRAP = "mx-auto max-w-[1240px] px-5 sm:px-8";
const GOALS: { value: SortBy; label: string }[] = [
  { value: "price", label: "Lowest fare" },
  { value: "duration", label: "Least travel" },
];

export function PosterSearch() {
  const { plan, search, setSearch } = usePosterSearch();
  const { home, stops, date, sortBy } = plan;
  // Counts presses, so repeating the same search still replays the check
  const [searchCount, setSearchCount] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const ideasRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const behavior = prefersReducedMotion ? "auto" : "smooth";

  const draft: TripSearch = { home, stops, date, sortBy };
  const orderCount = listOrders(stops).length;
  const hasCities = stops.length > 0;
  const isOutdated = search !== null && JSON.stringify(search) !== JSON.stringify(draft);

  useEffect(() => {
    if (searchCount === 0) return;
    resultRef.current?.scrollIntoView({ behavior, block: "start" });
    resultRef.current?.querySelector<HTMLElement>("[data-result-heading]")?.focus({ preventScroll: true });
  }, [searchCount, behavior]);

  function runSearch(next: TripSearch) {
    setSearch(next);
    setSearchCount((count) => count + 1);
  }

  function handleAddCity(code: string) {
    runSearch({ ...draft, stops: [...stops, { code, nights: DEFAULT_NIGHTS }] });
  }

  /** Scrolls without a history entry, so Back still returns to the previous search. */
  function handleIdeasClick(e: React.MouseEvent) {
    e.preventDefault();
    ideasRef.current?.scrollIntoView({ behavior, block: "start" });
    ideasRef.current?.focus({ preventScroll: true });
  }

  return (
    <div>
      <main>
        <div className="bg-(--d-ground)">
          <header className={cn(WRAP, "flex items-center justify-between pt-4")}>
            <Link href="/design/routebuilder" className="design-display flex min-h-11 items-center text-2xl font-bold">CityHopper</Link>
            <nav aria-label="CityHopper" className="-mr-3 flex flex-wrap justify-end">
              <Link href="/design/routebuilder" className="flex min-h-11 items-center px-3 font-medium hover:underline">
                Build a trip flight by flight
              </Link>
              <a href="#ideas" onClick={handleIdeasClick} className="flex min-h-11 items-center px-3 font-medium hover:underline">
                Trip ideas
              </a>
            </nav>
          </header>

          <form
            ref={formRef}
            aria-label="Plan a trip"
            onSubmit={(e) => {
              e.preventDefault();
              if (hasCities) runSearch(draft);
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
                airports={PLAN_AIRPORTS}
                exclude={[home, ...stops.map((s) => s.code)]}
                explainExcluded={({ code, city }) =>
                  code === home ? `${city} is your home city.` : `${city} is already in your trip.`
                }
                onPick={plan.addStop}
                disabled={plan.isFull}
                inputRef={searchInputRef}
                className="md:col-span-2 lg:col-span-1"
              />
              <CitySearch
                label="Flying from"
                placeholder="Type your home city"
                airports={PLAN_AIRPORTS}
                exclude={[home]}
                explainExcluded={({ city }) => `${city} is already your home city.`}
                onPick={plan.changeHome}
                selectedCity={cityOf(home)}
              />
              <DateInput label="Leaving" value={date} onChange={plan.setDate} />
              <fieldset className="md:col-span-2 lg:col-span-1">
                <legend className="mb-1 font-semibold">What matters most?</legend>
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
                disabled={!hasCities}
                className="min-h-14 w-full rounded-full bg-(--d-action) px-8 text-xl font-bold text-(--d-on-action) hover:opacity-90 disabled:opacity-50 sm:w-auto"
              >
                {isOutdated ? "Update search" : "Search flights"}
              </button>
              <p className="font-medium">
                {!hasCities
                  ? "Add at least one city to search."
                  : orderCount === 1
                  ? "One city has one route. Add more and we’ll compare every option."
                  : `We’ll check all ${orderCount} route options to find the best one.`}
              </p>
            </div>
          </form>
        </div>

        {search && (
          <section ref={resultRef} aria-label="Best order">
            <OrderCheck
              key={searchCount}
              search={search}
              isOutdated={isOutdated}
              onAddCity={handleAddCity}
              onUpdate={() => hasCities && runSearch(draft)}
            />
          </section>
        )}
        <section ref={ideasRef} id="ideas" tabIndex={-1} aria-label="Trip ideas" className="outline-none bg-(--d-mark)">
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
