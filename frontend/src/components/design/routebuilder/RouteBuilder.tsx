"use client";

/** Asks what the traveller wants, then shows the trip so far beside the one decision to make next. */

import { useEffect, useRef } from "react";
import { CurrencySelect } from "@/components/design/shared/CurrencySelect";
import { HomeAirport } from "@/components/design/shared/HomeAirport";
import { useCurrency } from "@/components/design/shared/useCurrency";
import { formatFare } from "@/lib/sampleRouting";
import { FirstStep } from "./FirstStep";
import { NextStep } from "./NextStep";
import { StartScreen } from "./StartScreen";
import { StayStep } from "./StayStep";
import { TEXT_BUTTON } from "./styles";
import { TripDone } from "./TripDone";
import { TripPanel } from "./TripPanel";
import { useRouteSession, type RouteSession } from "./useRouteSession";

const TITLES: [prefix: string, title: string][] = [
  ["start", "Plan a trip"],
  ["stay", "How long will you stay?"],
  ["next", "Choose a flight"],
  ["done", "Your trip"],
];

function CurrentStep({ session }: { session: RouteSession }) {
  const { pending, plan } = session;
  if (pending) return <StayStep session={session} pending={pending} />;
  if (plan.ending.kind !== "open") return <TripDone session={session} />;
  return plan.stops.length === 0 ? <FirstStep session={session} /> : <NextStep session={session} />;
}

export function RouteBuilder() {
  const session = useRouteSession();
  useCurrency();
  const { mode, plan, route, step, pending, notice } = session;
  const stepRef = useRef<HTMLElement>(null);
  const previous = useRef({ step, pendingCode: pending?.code });

  // Moves the view and the keyboard to the new decision, so a pick visibly leads somewhere
  useEffect(() => {
    const { step: lastStep, pendingCode } = previous.current;
    previous.current = { step, pendingCode: pending?.code };
    document.title = `${TITLES.find(([prefix]) => step.startsWith(prefix))?.[1]} | CityHopper`;
    if (lastStep === step) return;
    // Coming back to a list returns to the city that was opened, not to the top
    const lastCity = stepRef.current?.querySelector<HTMLElement>(`[data-city="${pendingCode}"]`);
    if (lastCity) {
      lastCity.scrollIntoView({ block: "center" });
      lastCity.focus({ preventScroll: true });
      return;
    }
    window.scrollTo({ top: 0 });
    stepRef.current?.focus({ preventScroll: true });
  }, [step, pending]);

  if (!mode || session.isChoosing) return <StartScreen session={session} mainRef={stepRef} />;

  const count = plan.stops.length;
  return (
    <div className="flex min-h-[calc(100vh-3rem)] flex-col">
      <header className="relative flex flex-wrap items-center gap-x-6 border-b-2 border-(--d-ink) px-5 py-2 sm:px-8">
        <button type="button" onClick={session.reopenStart} className="design-display min-h-11 text-2xl font-bold">
          CityHopper
        </button>
        <HomeAirport />
        <CurrencySelect />
        <p className="max-sm:order-last max-sm:flex max-sm:w-full max-sm:items-center max-sm:justify-between">
          <span>{mode.title}</span>
          <button type="button" onClick={session.reopenStart} className={`${TEXT_BUTTON} max-sm:-mr-2 sm:ml-1`}>
            Change<span className="sr-only"> type of trip</span>
          </button>
        </p>
        <div className="-mr-2 ml-auto">
          <button type="button" disabled={!session.canUndo} onClick={session.undo} className={TEXT_BUTTON}>Undo</button>
          <button type="button" disabled={count === 0} onClick={session.reset} className={TEXT_BUTTON}>
            Start over
          </button>
        </div>
      </header>

      <div className="grid flex-1 overflow-x-clip max-lg:grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)]">
        <TripPanel session={session} />
        <main ref={stepRef} key={step} tabIndex={-1} className="route-step min-w-0 outline-none">
          <CurrentStep session={session} />
        </main>
      </div>
      <p role="status" className="sr-only">
        {notice?.text ?? (count > 0 && `${count} ${count === 1 ? "stop" : "stops"}, ${formatFare(route.price)} so far`)}
      </p>
    </div>
  );
}
