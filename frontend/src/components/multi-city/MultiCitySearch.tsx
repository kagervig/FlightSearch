"use client";

/** Fill in a plain search, press one button, and watch every order get checked. */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PRIMARY, SECONDARY } from "@/components/shared/buttonStyles";
import { CitySearch } from "@/components/shared/CitySearch";
import { DateInput } from "@/components/shared/DateInput";
import { SiteHeader } from "@/components/site/SiteHeader";
import { useCurrency } from "@/hooks/useCurrency";
import { useFaresVersion } from "@/hooks/useLiveFares";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { getAirport, listAirports } from "@/lib/airports";
import { getFlightSource } from "@/lib/flightSource";
import { placeOf, sharingCity } from "@/lib/citySearch";
import type { SortBy } from "@/lib/flights";
import { estimateSearches, loadTrip } from "@/lib/liveTrips";
import { MULTI_CITY_INTRO } from "@/lib/introductions";
import { ROUTE_BUILDER_PATH } from "@/lib/paths";
import { DEFAULT_NIGHTS, listOrders } from "@/lib/trips";
import { cn } from "@/lib/utils";
import { CitySlots } from "./CitySlots";
import { LiveResult } from "./LiveResult";
import { OrderCheck, type TripSearch } from "./OrderCheck";
import { TripIdeas } from "./TripIdeas";
import { useMultiCitySearch } from "./useMultiCitySearch";

const WRAP = "mx-auto max-w-[1240px] px-5 sm:px-8";
const GOALS: { value: SortBy; label: string }[] = [
  { value: "price", label: "Lowest fare" },
  { value: "duration", label: "Least travel" },
];

export function MultiCitySearch() {
  const { plan, search, setSearch, ownStops, restoreOwnStops, startOver } = useMultiCitySearch();
  const { home, stops, date, sortBy } = plan;
  useCurrency();
  // Counts presses, so repeating the same search still replays the check
  const [searchCount, setSearchCount] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const ideasRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const behavior = prefersReducedMotion ? "auto" : "smooth";

  useFaresVersion();
  const isLive = getFlightSource().live !== undefined;
  const homeAirports = getAirport(home).airports;
  const searchesNeeded = estimateSearches(home, stops, date);
  // Null unless live prices are being fetched, or couldn't be
  const [liveProgress, setLiveProgress] = useState<{ found: number; problem: string } | null>(null);
  // The latest search asked for, so one that was given up on doesn't bring its result back
  const latestRun = useRef(0);
  const isFetching = liveProgress !== null && liveProgress.problem === "";

  const draft: TripSearch = { home, stops, date, sortBy };
  const orderCount = listOrders(stops).length;
  const hasCities = stops.length > 0;
  const isOutdated = search !== null && JSON.stringify(search) !== JSON.stringify(draft);

  useEffect(() => {
    if (searchCount === 0) return;
    resultRef.current?.scrollIntoView({ behavior, block: "start" });
    resultRef.current?.querySelector<HTMLElement>("[data-result-heading]")?.focus({ preventScroll: true });
  }, [searchCount, behavior]);

  // Leaving the page gives up on the search, so it stops spending
  useEffect(() => () => {
    latestRun.current += 1;
  }, []);

  async function runSearch(next: TripSearch) {
    const run = ++latestRun.current;
    const isWanted = () => run === latestRun.current;
    if (isLive) {
      setLiveProgress({ found: 0, problem: "" });
      function handleFound(count: number) {
        if (isWanted()) setLiveProgress((progress) => progress && { ...progress, found: progress.found + count });
      }
      try {
        await loadTrip(next.home, next.stops, next.date, handleFound, isWanted);
        if (!isWanted()) return;
      } catch (error) {
        if (!isWanted()) return;
        setLiveProgress({ found: 0, problem: (error as Error).message });
        return;
      }
      setLiveProgress(null);
    }
    setSearch(next);
    setSearchCount((count) => count + 1);
  }

  /** The button goes away once used, so the keyboard returns to the top of the form. */
  function handleStartOver() {
    latestRun.current += 1;
    setLiveProgress(null);
    startOver();
    window.scrollTo({ top: 0, behavior });
    formRef.current?.focus({ preventScroll: true });
  }

  function handleAddCity(code: string) {
    runSearch({ ...draft, stops: [...stops, { code, nights: DEFAULT_NIGHTS }] });
  }

  /** The button goes away once used, so the keyboard returns to the top of the form. */
  function handleRestore() {
    restoreOwnStops();
    formRef.current?.focus({ preventScroll: true });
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
          <SiteHeader className={cn(WRAP, "pt-4")}>
            <nav aria-label="CityHopper" className="-mx-3 flex flex-wrap lg:ml-auto">
              <Link href={ROUTE_BUILDER_PATH} className="flex min-h-11 items-center px-3 font-medium hover:underline">
                Build a trip flight by flight
              </Link>
              <a href="#ideas" onClick={handleIdeasClick} className="flex min-h-11 items-center px-3 font-medium hover:underline">
                Trip ideas
              </a>
            </nav>
          </SiteHeader>

          <form
            ref={formRef}
            tabIndex={-1}
            aria-label="Plan a trip"
            onSubmit={(e) => {
              e.preventDefault();
              if (hasCities) runSearch(draft);
            }}
            className={cn(WRAP, "pt-4 pb-10 outline-none")}
          >
            <h1 className="display-type text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.1] font-bold text-balance">
              {MULTI_CITY_INTRO.title}
            </h1>

            <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_auto]">
              <CitySearch
                label="Where do you want to go?"
                placeholder={plan.isFull ? "Five cities, trip is full" : "Type a city or airport"}
                airports={listAirports()}
                exclude={sharingCity([home, ...stops.map((s) => s.code)])}
                explainExcluded={({ code, city }) =>
                  sharingCity([home]).includes(code) ? `${city} is your home city.` : `${city} is already in your trip.`
                }
                onPick={plan.addStop}
                disabled={plan.isFull}
                inputRef={searchInputRef}
                className="md:col-span-2 lg:col-span-1"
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

            {ownStops && (
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-(--d-panel) p-4">
                <p className="min-w-0 flex-1 basis-60">
                  <span className="block font-bold">Your own cities are saved</span>
                  {ownStops.map((s) => placeOf(s.code)).join(", ")}
                </p>
                <button type="button" onClick={handleRestore} className={SECONDARY}>
                  Bring them back
                </button>
              </div>
            )}

            <div className="mt-5"><CitySlots plan={plan} onAdd={() => searchInputRef.current?.focus()} /></div>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="submit"
                disabled={!hasCities || isFetching}
                className={cn(PRIMARY, "min-h-14 w-full px-8 text-xl font-bold sm:w-auto")}
              >
                {isFetching ? "Getting live prices…" : isOutdated ? "Update search" : "Search flights"}
              </button>
              {hasCities && (
                <button type="button" onClick={handleStartOver} className={cn(SECONDARY, "min-h-14 w-full sm:w-auto")}>
                  Start over
                </button>
              )}
              <p className="font-medium">
                {!hasCities
                  ? "Add at least one city to search."
                  : orderCount === 1
                  ? "One city has one route. Add more and we’ll compare every option."
                  : `We’ll check all ${orderCount} route options to find the best one.`}
              </p>
            </div>
            {isLive && hasCities && (
              <p role="status" className="mt-3 font-semibold">
                {isFetching && `${liveProgress.found} live ${liveProgress.found === 1 ? "price" : "prices"} found so far. A long trip can take a minute.`}
                {liveProgress?.problem}
                {!liveProgress &&
                  (searchesNeeded > 0
                    ? `This will use about ${searchesNeeded} paid ${searchesNeeded === 1 ? "search" : "searches"}.`
                    : "These live prices are saved, so searching is free.")}
                {homeAirports && !isFetching && ` Live prices are from ${homeAirports[0]}. Choose another home airport to compare.`}
              </p>
            )}
          </form>
        </div>

        {search && (
          <section ref={resultRef} aria-label="Best order">
            <LiveResult search={search} onSearch={runSearch}>
              <OrderCheck
                key={searchCount}
                search={search}
                isOutdated={isOutdated}
                onAddCity={handleAddCity}
                onUpdate={hasCities ? () => runSearch(draft) : undefined}
              />
            </LiveResult>
          </section>
        )}
        <section ref={ideasRef} id="ideas" tabIndex={-1} aria-label="Trip ideas" className="outline-none bg-(--d-mark)">
          <div className={cn(WRAP, "py-14 lg:py-20")}>
            <h2 className="display-type mb-8 text-4xl font-bold">Start from a trip idea</h2>
            <TripIdeas plan={plan} onLoad={() => formRef.current?.scrollIntoView({ behavior, block: "start" })} />
          </div>
        </section>
      </main>
    </div>
  );
}
