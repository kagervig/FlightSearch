"use client";

/** Home, date and "what are you looking for?", plus a short explanation of how the tool works. */

import { useState, type Ref } from "react";
import Link from "next/link";
import { CitySearch } from "@/components/design/d/CitySearch";
import { DateInput } from "@/components/design/shared/DateInput";
import { Poster } from "@/components/design/shared/Poster";
import { placeOf } from "@/lib/citySearch";
import { PLAN_AIRPORTS } from "@/lib/routePlan";
import { cityOf, formatFare } from "@/lib/sampleRouting";
import { MODES, type Mode } from "./modes";
import { PRIMARY, SECONDARY } from "./styles";
import type { RouteSession } from "./useRouteSession";

const CARD = "group flex w-full flex-col overflow-hidden rounded-2xl bg-(--d-panel) text-left hover:outline-3 hover:outline-(--d-ink)";
const STEPS = [
  { title: "Pick a flight", text: "We list the 20 cheapest from where you are, with airline and times." },
  { title: "Say how long you’ll stay", text: "Your nights set the date we search for the next flight." },
  { title: "Go on, or go home", text: "Choose another city, or pick the flight home that suits you." },
];

function CardBody({ sceneCode, title, description }: Pick<Mode, "sceneCode" | "title" | "description">) {
  return (
    <>
      <span className="relative block h-28 w-full overflow-hidden lg:h-44">
        <Poster code={sceneCode} className="absolute inset-0" />
      </span>
      <span className="block p-4">
        <span className="design-display block text-xl leading-tight font-bold group-hover:underline">{title}</span>
        <span className="mt-1 block">{description}</span>
      </span>
    </>
  );
}

function TripInProgress({ session }: { session: RouteSession }) {
  const { plan, route, closeStart } = session;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-(--d-panel) p-4">
      <p className="min-w-0 flex-1 basis-60">
        <span className="block font-bold">Your trip so far, {formatFare(route.price)}</span>
        {[plan.home, ...plan.stops.map((s) => s.code)].map(cityOf).join(" to ")}
      </p>
      <button type="button" onClick={closeStart} className={PRIMARY}>Back to your trip</button>
    </div>
  );
}

/** Asks before a change of home, because every flight in the trip starts from it. */
function ConfirmHome({ code, session, onClose }: { code: string; session: RouteSession; onClose: () => void }) {
  const { home, stops } = session.plan;
  return (
    <div role="alert" className="mt-4 max-w-2xl rounded-2xl bg-(--d-panel) p-4">
      <p className="text-lg font-semibold">
        Leaving from {placeOf(code)} removes the {stops.length === 1 ? "stop" : `${stops.length} stops`} in your trip.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            session.setHome(code);
            onClose();
          }}
          className={PRIMARY}
        >
          Start from {placeOf(code)}
        </button>
        <button type="button" onClick={onClose} className={SECONDARY}>Keep {placeOf(home)}</button>
      </div>
    </div>
  );
}

export function StartScreen({ session, mainRef }: { session: RouteSession; mainRef: Ref<HTMLElement> }) {
  const { plan, setHome, setDate, chooseMode } = session;
  const [nextHome, setNextHome] = useState<string | null>(null);
  const hasTrip = plan.stops.length > 0;

  return (
    <main ref={mainRef} tabIndex={-1} className="outline-none">
      <div className="bg-(--d-ground)">
        <div className="mx-auto max-w-[1320px] px-5 pt-4 pb-12 sm:px-8">
          <p className="design-display text-2xl font-bold">CityHopper</p>
          {hasTrip && <TripInProgress session={session} />}
          <h1 className="design-display mt-6 text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.1] font-bold text-balance">
            Build a trip from the cheapest flights
          </h1>
          <div className="mt-6 grid max-w-2xl gap-4 sm:grid-cols-[1fr_auto]">
            <CitySearch
              label="Flying from"
              placeholder="Type your home city or airport"
              airports={PLAN_AIRPORTS}
              exclude={[plan.home]}
              explainExcluded={({ code }) => `${placeOf(code)} is already your home airport.`}
              onPick={hasTrip ? setNextHome : setHome}
              selectedCity={placeOf(plan.home)}
            />
            <DateInput label="Leaving" value={plan.date} onChange={setDate} />
          </div>
          {nextHome && <ConfirmHome code={nextHome} session={session} onClose={() => setNextHome(null)} />}
          <h2 className="mt-8 mb-3 text-xl font-semibold">What are you looking for?</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {MODES.map((mode) => (
              <li key={mode.id} className="flex">
                <button type="button" onClick={() => chooseMode(mode)} className={CARD}><CardBody {...mode} /></button>
              </li>
            ))}
            <li className="flex">
              <Link href={`/design/d?from=${plan.home}&date=${plan.date}`} className={CARD}>
                <CardBody
                  sceneCode="FCO"
                  title="I know my cities"
                  description="Search up to five and we’ll find the best order."
                />
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <section className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8">
        <h2 className="design-display text-3xl font-bold">How it works</h2>
        <ol className="mt-5 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ title, text }, i) => (
            <li key={title}>
              <h3 className="text-xl font-bold">{i + 1}. {title}</h3>
              <p className="mt-1 max-w-[40ch]">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
