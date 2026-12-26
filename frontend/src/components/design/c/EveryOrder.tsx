"use client";

/** Direction C. The search is the show: every order is priced on screen until one is left. */

import { useMemo } from "react";
import { CityPicker } from "@/components/design/shared/CityPicker";
import { CopyItinerary } from "@/components/design/shared/CopyItinerary";
import { DateField } from "@/components/design/shared/DateField";
import { NightsStepper } from "@/components/design/shared/NightsStepper";
import { useTripPlan, type TripPlan, type TripPlanWithCosts } from "@/components/design/shared/useTripPlan";
import { MAX_STOPS, SAMPLE_AIRPORTS, cityOf, formatDay, formatFare, searchTrips, type Trip } from "@/lib/sampleRouting";
import { cn, formatDuration } from "@/lib/utils";
import { OrderBars } from "./OrderBars";
import { OrderGlobe } from "./OrderGlobe";
import { useSearchReplay } from "./useSearchReplay";

const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five"];
const WRAP = "mx-auto max-w-[1360px] px-5 sm:px-8";
const WIDE_TYPE = "design-display font-extrabold [font-stretch:125%]";
const BUTTON = "min-h-12 bg-(--d-action) px-6 font-semibold text-(--d-on-action) hover:opacity-90";
/** City counts for the growth table, past the limit to show why it exists. */
const GROWTH_COUNTS = [1, 2, 3, 4, 5, 6, 8, 10];

function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

/** Index of the cheapest order among those checked so far. */
function findBestIndex(orders: Trip[], step: number): number {
  return orders.slice(0, step + 1).reduce((best, order, i) => (order.price < orders[best].price ? i : best), 0);
}

function Hero({ plan, orders }: { plan: TripPlan; orders: Trip[] }) {
  const searchKey = `${plan.home}|${plan.date}|${plan.stops.map((s) => `${s.code}${s.nights}`).join()}`;
  const { step, isPlaying, isDone, scrubTo, replay } = useSearchReplay(searchKey, orders.length);
  const bestIndex = findBestIndex(orders, step);
  const best = orders[bestIndex];
  const shown = isDone ? best : orders[step];
  const cityCount = plan.stops.length;

  return (
    <section className={cn(WRAP, "grid gap-x-8 pt-2 pb-8 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[1fr_auto]")}>
      <div className="flex flex-col justify-center py-4">
        <h1 className={cn(WIDE_TYPE, "text-[clamp(2.3rem,4.7vw,4.6rem)] leading-[0.98]")}>
          {NUMBER_WORDS[cityCount]} {cityCount === 1 ? "city" : "cities"}. {orders.length} {orders.length === 1 ? "order" : "orders"}. One costs least.
        </h1>
        <div className="mt-5 min-h-[7.5rem]">
          <p className="text-lg font-medium">
            {isDone ? "Cheapest of them all" : `Checking ${step + 1} of ${orders.length}`}
          </p>
          <p className={cn(WIDE_TYPE, "text-6xl leading-tight tabular-nums")}>{formatFare(shown.price)}</p>
          <p className="text-lg">{shown.codes.map(cityOf).join(", ")}</p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={replay} disabled={isPlaying} className={cn(BUTTON, "disabled:opacity-60")}>
            {isPlaying ? "Searching" : "Replay the search"}
          </button>
          <a href="#cities" className="flex min-h-12 items-center px-3 font-semibold underline underline-offset-4">Change the cities</a>
        </div>
      </div>
      <OrderGlobe trip={shown} isFinal={isDone} className="h-[88vw] max-h-[620px] min-h-0 lg:h-auto lg:max-h-none" />
      <div className="mt-6 lg:col-span-2">
        <OrderBars orders={orders} step={step} bestIndex={bestIndex} onScrub={scrubTo} />
        <p className="mt-2 font-medium">
          Each bar is one order, and its height is the total fare. The highlighted one is the cheapest so far. Drag across to check them yourself.
        </p>
      </div>
    </section>
  );
}

function CityWall({ plan }: { plan: TripPlanWithCosts }) {
  const chosen = new Set(plan.stops.map((s) => s.code));
  const extras = new Map(plan.cityCosts.map(({ code, extra }) => [code, extra]));
  return (
    <ul className="flex flex-wrap gap-x-5">
      {SAMPLE_AIRPORTS.filter((a) => a.code !== plan.home).map(({ code, city }) => {
        const isChosen = chosen.has(code);
        const extra = extras.get(code);
        return (
          <li key={code}>
            <button
              type="button"
              aria-pressed={isChosen}
              disabled={isChosen ? chosen.size === 1 : plan.isFull}
              onClick={() => (isChosen ? plan.removeStop(code) : plan.addStop(code))}
              className={cn(
                WIDE_TYPE,
                "group flex min-h-14 items-start gap-1 text-[clamp(1.7rem,4vw,3.4rem)] leading-tight",
                isChosen ? "underline decoration-[color:var(--d-mark)] decoration-[6px] underline-offset-4" : "font-medium [font-stretch:75%] hover:underline disabled:opacity-60"
              )}
            >
              {city}
              {!isChosen && extra !== undefined && (
                <span className="font-[family-name:var(--d-body)] text-base font-semibold [font-stretch:100%]">
                  {extra < 0 ? "-" : "+"}{formatFare(Math.abs(extra))}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Winner({ trip, plan }: { trip: Trip; plan: TripPlan }) {
  return (
    <section id="winner" className="bg-(--d-panel) text-(--d-on-panel)">
      <div className={cn(WRAP, "py-16 lg:py-24")}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className={cn(WIDE_TYPE, "text-[clamp(2rem,4vw,3.6rem)] leading-none")}>The order that won</h2>
          <CopyItinerary trip={trip} className="min-h-12 bg-(--d-on-panel) px-6 font-semibold text-(--d-panel) hover:opacity-90" />
        </div>
        <ol className="mt-10">
          {trip.legs.map((leg, i) => {
            const stop = trip.stops[i];
            return (
              <li key={leg.from} className="grid items-center gap-x-8 gap-y-1 border-t border-current py-5 md:grid-cols-[1.2fr_1.1fr_9rem_6rem]">
                <h3 className={cn(WIDE_TYPE, "text-[clamp(1.7rem,3.4vw,3rem)] leading-tight")}>{cityOf(leg.to)}</h3>
                <p>
                  {formatDay(leg.date, { weekday: "short" })}, {leg.departureTime} to {leg.arriveTime}{leg.dayShift > 0 && " next day"}
                  <span className="block">
                    {formatDuration(leg.minutes)} from {cityOf(leg.from)}, {leg.via ? `1 stop in ${cityOf(leg.via)}` : "direct"}
                  </span>
                </p>
                {stop
                  ? <NightsStepper stop={stop} onChange={(nights) => plan.setNights(stop.code, nights)} className="-ml-2 font-semibold md:ml-0" />
                  : <span className="font-semibold">Home</span>}
                <p className={cn(WIDE_TYPE, "text-2xl tabular-nums md:text-right")}>{formatFare(leg.price)}</p>
              </li>
            );
          })}
        </ol>
        <p className="border-t border-current pt-5 text-lg">
          {formatFare(trip.price)} in total, {formatDuration(trip.minutes)} travelling
        </p>
      </div>
    </section>
  );
}

function Growth() {
  return (
    <section className={cn(WRAP, "grid gap-10 py-16 lg:grid-cols-2 lg:py-24")}>
      <div>
        <h2 className={cn(WIDE_TYPE, "text-[clamp(2rem,4vw,3.6rem)] leading-none")}>Why it stops at five</h2>
        <div className="mt-6 max-w-[56ch] space-y-4 text-lg">
          <p>
            Each city you add multiplies the number of possible orders. Five cities make 120, few enough to
            price every one. Ten would make more than three million.
          </p>
          <p>
            CityHopper never guesses at a good order and stops there. It checks them all, so nothing
            cheaper is hiding in the fares it has.
          </p>
        </div>
      </div>
      <table className="w-full text-left text-lg">
        <thead><tr><th className="pb-2 font-medium">Cities</th><th className="pb-2 text-right font-medium">Possible orders</th></tr></thead>
        <tbody className="design-display">
          {GROWTH_COUNTS.map((n) => (
            <tr key={n} className={cn("border-t border-(--d-line)", n === MAX_STOPS && "bg-(--d-ink) text-(--d-ground)")}>
              <td className="px-3 py-2 text-2xl font-bold">{n}{n === MAX_STOPS && " (the limit)"}</td>
              <td className="px-3 py-2 text-right text-2xl font-bold tabular-nums">{factorial(n).toLocaleString("en-GB")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function EveryOrder() {
  const plan = useTripPlan();
  const { home, stops, date } = plan;
  const orders = useMemo(() => searchTrips(home, stops, date), [home, stops, date]);
  // This direction never changes the sort, so the first ranked trip is the cheapest
  const winner = plan.trips[0];

  return (
    <div className="overflow-x-clip">
      <header className={cn(WRAP, "flex min-h-16 flex-wrap items-center justify-between gap-x-6")}>
        <span className={cn(WIDE_TYPE, "text-xl")}>CityHopper</span>
        <div className="font-medium">
          From{" "}
          <CityPicker title="Leave from" exclude={[home]} onPick={plan.changeHome} className="min-h-11 font-bold underline underline-offset-4">
            {cityOf(home)}
          </CityPicker>
          , leaving <DateField value={date} onChange={plan.setDate} className="py-2 font-bold underline underline-offset-4" />
        </div>
      </header>
      <main>
        <Hero plan={plan} orders={orders} />
        <Winner trip={winner} plan={plan} />
        <section id="cities" className={cn(WRAP, "py-16 lg:py-24")}>
          <h2 className={cn(WIDE_TYPE, "text-[clamp(2rem,4vw,3.6rem)] leading-none")}>Pick up to five cities</h2>
          <p className="mt-4 mb-8 max-w-[60ch] text-lg">
            {plan.isFull
              ? "That’s five, the limit. Tap an underlined city to take it out."
              : "Underlined cities are in the trip. The small figure is what a city would add to the cheapest total."}
          </p>
          <CityWall plan={plan} />
          <a href="#" className={cn(BUTTON, "mt-10 inline-flex items-center")}>Back to the globe</a>
        </section>
        <div className="border-t border-(--d-line)"><Growth /></div>
      </main>
    </div>
  );
}
