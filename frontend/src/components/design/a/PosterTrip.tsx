"use client";

/** Direction A. One page replaces search, results and the hop-by-hop builder: the trip is always on screen. */

import { useRef } from "react";
import { CityPicker } from "@/components/design/shared/CityPicker";
import { CopyText } from "@/components/design/shared/CopyItinerary";
import { DateField } from "@/components/design/shared/DateField";
import { ProposalTag } from "@/components/design/shared/ProposalTag";
import { RouteSketch } from "@/components/design/shared/RouteSketch";
import { useTripPlan, type TripPlan, type TripPlanWithCosts } from "@/components/design/shared/useTripPlan";
import { toTripText } from "@/lib/routePlan";
import { cityOf, formatDay, formatFare, type Trip } from "@/lib/sampleRouting";
import { cn, formatDuration } from "@/lib/utils";
import { CityScene } from "./CityScene";
import { FlightList } from "./FlightList";
import { TripIdeas } from "./TripIdeas";
import { TripStrip } from "./TripStrip";

const SUGGESTION_COUNT = 5;
const FRIEND_PICKS = [
  { name: "Maya", code: "LIS", reason: "Custard tarts for breakfast." },
  { name: "Jonas", code: "KEF", reason: "Hot springs in the snow." },
  { name: "Priya", code: "IST", reason: "One long dinner on the water." },
];
const SECTION = "mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-20";
const INLINE_CONTROL = "underline decoration-[color:var(--d-action)] decoration-4 underline-offset-8 hover:text-(--d-action)";
const PRIMARY_BUTTON =
  "min-h-12 rounded-full bg-(--d-action) px-6 font-semibold text-(--d-on-action) hover:opacity-90 disabled:opacity-50";

function formatExtra(extra: number): string {
  return extra < 0 ? `saves ${formatFare(-extra)}` : `+${formatFare(extra)}`;
}

function OrderToggle({ plan }: { plan: TripPlan }) {
  const options = [
    { value: "price", label: "Cheapest order" },
    { value: "duration", label: "Quickest order" },
  ] as const;
  return (
    <div role="group" aria-label="Choose the order by" className="flex w-fit rounded-full bg-(--d-panel) p-1">
      {options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={plan.sortBy === value}
          onClick={() => plan.setSortBy(value)}
          className={cn(
            "min-h-11 rounded-full px-4 font-semibold",
            plan.sortBy === value && "bg-(--d-ink) text-(--d-panel)"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function AddStop({ plan }: { plan: TripPlanWithCosts }) {
  if (plan.isFull) {
    return <p className="font-medium">Five cities is the most one trip can hold. Remove one to swap in another.</p>;
  }
  const notes = new Map(plan.cityCosts.map(({ code, extra }) => [code, formatExtra(extra)]));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-2 font-semibold">Add a stop</span>
      {plan.cityCosts.slice(0, SUGGESTION_COUNT).map(({ code, extra }) => (
        <button
          key={code}
          type="button"
          onClick={() => plan.addStop(code)}
          className="min-h-11 rounded-full bg-(--d-panel) px-4 hover:underline"
        >
          <strong>{cityOf(code)}</strong> {formatExtra(extra)}
        </button>
      ))}
      <CityPicker
        title="Add a stop"
        exclude={[plan.home, ...plan.stops.map((s) => s.code)]}
        notes={notes}
        onPick={plan.addStop}
        className="min-h-11 px-3 font-semibold underline underline-offset-4"
      >
        All cities
      </CityPicker>
    </div>
  );
}

function OrderReasons({ trip, plan }: { trip: Trip; plan: TripPlan }) {
  const prices = plan.trips.map((t) => t.price);
  const average = Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length);
  const dearest = Math.max(...prices);
  const rows = [
    { label: "This order", price: trip.price, isChosen: true },
    { label: "The order you added them", price: plan.listedTrip.price },
    { label: "Average order", price: average },
    { label: "Dearest order", price: dearest },
  ];
  return (
    <dl className="space-y-4">
      {rows.map(({ label, price, isChosen }) => (
        <div key={label}>
          <div className="flex justify-between gap-4 text-lg">
            <dt className={cn(isChosen && "font-bold")}>{label}</dt>
            <dd className="font-bold tabular-nums">{formatFare(price)}</dd>
          </div>
          <div
            aria-hidden="true"
            className={cn("mt-1 h-4 rounded-full", isChosen ? "bg-(--d-action)" : "bg-(--d-line)")}
            style={{ width: `${(price / dearest) * 100}%` }}
          />
        </div>
      ))}
    </dl>
  );
}

function FriendPicks({ plan }: { plan: TripPlan }) {
  const inTrip = new Set([plan.home, ...plan.stops.map((s) => s.code)]);
  return (
    <ul className="grid gap-6 md:grid-cols-3">
      {FRIEND_PICKS.map(({ name, code, reason }) => {
        const isIn = inTrip.has(code);
        return (
          <li key={name} className="relative h-80 overflow-hidden rounded-2xl">
            <CityScene code={code} className="absolute inset-0" />
            <div className="relative flex h-full flex-col p-5">
              <p className="font-medium">{name} picks</p>
              <h3 className="design-display text-3xl font-bold">{cityOf(code)}</h3>
              <p className="max-w-[45%]">{reason}</p>
              <button
                type="button"
                disabled={isIn || plan.isFull}
                onClick={() => plan.addStop(code)}
                className={cn(PRIMARY_BUTTON, "mt-auto self-start disabled:opacity-100")}
              >
                {isIn ? "In the trip" : plan.isFull ? "Trip is full" : `Add ${cityOf(code)}`}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function PosterTrip() {
  const plan = useTripPlan();
  const topRef = useRef<HTMLDivElement>(null);
  const trip = plan.trips[0];
  const cityCount = plan.stops.length === 1 ? "1 city" : `${plan.stops.length} cities`;

  function scrollToTrip() {
    topRef.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div ref={topRef}>
      <div className="bg-(--d-ground)">
        <header className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-6 px-5 pt-4 sm:px-8">
          <span className="design-display text-2xl font-bold">CityHopper</span>
          <nav aria-label="Page" className="-mx-3 flex text-base font-medium">
            {[["#order", "Flights"], ["#ideas", "Trip ideas"], ["#friends", "With friends"]].map(([href, label]) => (
              <a key={href} href={href} className="flex min-h-11 items-center px-3 hover:underline">{label}</a>
            ))}
          </nav>
        </header>

        <div className="mx-auto max-w-[1240px] px-5 pt-4 pb-6 sm:px-8">
          <h1 className="design-display text-[clamp(2rem,4.6vw,3.5rem)] leading-[1.2] font-bold text-balance">
            Leave{" "}
            <CityPicker title="Leave from" exclude={[plan.home]} onPick={plan.changeHome} className={INLINE_CONTROL}>
              {cityOf(plan.home)}
            </CityPicker>{" "}
            on{" "}
            <span className="whitespace-nowrap"><DateField value={plan.date} onChange={plan.setDate} className={INLINE_CONTROL} />,</span>{" "}
            see {cityCount}, fly for <span aria-live="polite">{formatFare(trip.price)}</span>
          </h1>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <OrderToggle plan={plan} />
            <p className="font-medium">
              Home {formatDay(trip.legs[trip.legs.length - 1].arrivalDate, { weekday: "short" })}, after {formatDuration(trip.minutes)} of travel
            </p>
          </div>
        </div>

        <TripStrip trip={trip} plan={plan} />

        <div className="mx-auto max-w-[1240px] px-5 py-6 sm:px-8">
          <AddStop plan={plan} />
        </div>
      </div>

      <main>
        <section id="order" className={SECTION}>
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="design-display text-4xl leading-tight font-bold">The order changes the price</h2>
              <p className="mt-3 mb-8 max-w-[60ch] text-lg">
                Same cities, same nights. We priced all {plan.trips.length} possible orders, and this is the{" "}
                {plan.sortBy === "price" ? "cheapest" : "quickest"}.
              </p>
              <OrderReasons trip={trip} plan={plan} />
            </div>
            <RouteSketch trip={trip} className="h-[380px] overflow-hidden rounded-2xl bg-(--d-ground) lg:h-auto lg:min-h-[420px]" />
          </div>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-4">
            <h2 className="design-display text-3xl font-bold">Your flights</h2>
            <CopyText text={toTripText(trip)} className={PRIMARY_BUTTON} />
          </div>
          <div className="mt-4"><FlightList trip={trip} /></div>
        </section>

        <section id="ideas" className="bg-(--d-mark)">
          <div className={SECTION}>
            <h2 className="design-display mb-8 text-4xl font-bold">Start from a trip idea</h2>
            <TripIdeas plan={plan} onLoad={scrollToTrip} />
          </div>
        </section>

        <section id="friends" className="bg-(--d-ground)">
          <div className={SECTION}>
            <h2 className="design-display text-4xl font-bold">Everyone picks a city</h2>
            <p className="mt-3 max-w-[60ch] text-lg">Send the trip to friends. Each adds one place, and the order sorts itself out.</p>
            <div className="mt-2 mb-8"><ProposalTag needs="saved trips and share links" /></div>
            <FriendPicks plan={plan} />
          </div>
        </section>
      </main>

      <footer className="bg-(--d-ink) py-8 text-(--d-panel)">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">CityHopper plans round trips with up to five cities.</div>
      </footer>
    </div>
  );
}
