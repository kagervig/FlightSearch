"use client";

/** After a stay: fly to another city, fly home, carry on overland, or finish there. */

import { useState } from "react";
import { LiveStatus } from "@/components/live/LiveStatus";
import { SECONDARY } from "@/components/shared/buttonStyles";
import { CitySearch } from "@/components/shared/CitySearch";
import { useLiveLegs } from "@/hooks/useLiveFares";
import { cityOf, listAirports, listHomes } from "@/lib/airports";
import { placeOf, sharingCity } from "@/lib/citySearch";
import { formatMoney } from "@/lib/currency";
import { formatDay } from "@/lib/dates";
import { flightsBetween } from "@/lib/flights";
import { getFlightSource } from "@/lib/flightSource";
import { cn } from "@/lib/utils";
import { BudgetTag } from "./BudgetTag";
import { CityFlights } from "./CityFlights";
import { FlightChoice } from "./FlightChoice";
import { ListControls } from "./ListControls";
import type { Direction, RouteSession } from "./useRouteSession";

const CHOICE = "min-h-16 rounded-2xl border-2 border-(--d-ink) px-5 py-2 text-left sm:min-w-44";

function HomeFlights({ session, hasFinish }: { session: RouteSession; hasFinish: boolean }) {
  const { plan, route, fareLeft, setEnding } = session;
  const [destination, setDestination] = useState(plan.home);
  const { live } = getFlightSource();
  const search = useLiveLegs(live ? [live.legFor(route.origin, destination, route.leaveDate)] : []);
  const isWaiting = search.isLoading || search.error !== null;
  const flights = isWaiting ? [] : flightsBetween(route.origin, destination, route.leaveDate);
  return (
    <>
      <CitySearch
        label="Fly back to"
        placeholder="Type a city or airport"
        airports={listHomes()}
        exclude={[...listHomes().filter((a) => a.city === cityOf(route.origin)).map((a) => a.code), destination]}
        explainExcluded={({ code, city }) =>
          code === destination ? `You’re already looking at flights to ${placeOf(code)}.` : `You’re leaving from ${city}.`
        }
        onPick={setDestination}
        selectedCity={placeOf(destination)}
        className="mb-6 max-w-md"
      />
      <LiveStatus search={search} />
      <ul className="grid gap-3 xl:grid-cols-2">
        {flights.map((flight) => (
          <FlightChoice
            key={flight.variant}
            flights={[flight]}
            price={flight.price}
            fareLeft={fareLeft}
            hasBudgetTag
            onPick={() => setEnding({ kind: "flight", to: destination, variant: flight.variant })}
          />
        ))}
      </ul>
      {hasFinish && (
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p>Don’t need a flight back?</p>
          <button type="button" onClick={() => setEnding({ kind: "oneWay" })} className={SECONDARY}>
            Finish in {cityOf(route.origin)}
          </button>
        </div>
      )}
    </>
  );
}

function Overland({ session }: { session: RouteSession }) {
  const { plan, route, setPending } = session;
  return (
    <div className="max-w-xl">
      <p className="mb-5 text-lg">
        Make your own way to another city, then fly on from there. We’ll leave the gap in your trip and won’t price it.
      </p>
      <CitySearch
        label={`From ${cityOf(route.origin)}, travel overland to`}
        placeholder="Type a city or airport"
        airports={listAirports()}
        exclude={sharingCity([plan.home, ...plan.stops.map((s) => s.code)])}
        explainExcluded={({ code, city }) =>
          sharingCity([plan.home]).includes(code) ? `${city} is your home city. Choose “Fly home” instead.` : `${city} is already in your trip.`
        }
        onPick={(code) => setPending({ code, arriveBy: "overland", variant: 0 })}
      />
    </div>
  );
}

export function NextStep({ session }: { session: RouteSession }) {
  const { plan, route, mode, fareLeft, isFull, settings, setDirection, setEnding } = session;
  const direction = isFull ? "home" : session.direction;
  const isOpenEnded = mode?.id === "budget" || mode?.id === "date";
  const city = cityOf(route.origin);
  const [cheapestHome] = flightsBetween(route.origin, plan.home, route.leaveDate);
  const directions: { value: Direction; label: string; note: string }[] = [
    ...(isFull ? [] : [{ value: "onward" as const, label: "Another city", note: "See flights onward" }]),
    { value: "home", label: "Fly home", note: cheapestHome.isStored ? `See flights to ${cityOf(plan.home)}` : `${cityOf(plan.home)} from ${formatMoney(cheapestHome.price)}` },
    ...(mode?.hasOverland && !isFull
      ? [{ value: "overland" as const, label: "Go overland", note: "Fly on from elsewhere" }]
      : []),
  ];

  return (
    <div className="px-5 py-8 sm:px-8">
      <h1 className="display-type text-4xl leading-tight font-bold">Leaving {city}, where next?</h1>
      <p className="mt-2 text-lg">
        Flights on {formatDay(route.leaveDate, { weekday: "long" })}. Change your nights in {city} to move the date.
      </p>
      {isFull && <p className="mt-2 text-lg font-semibold">That’s the most stops one trip can have. Choose how to finish.</p>}
      <div role="group" aria-label="What next" className="mt-5 mb-6 grid gap-2 sm:flex sm:flex-wrap">
        {directions.map(({ value, label, note }) => (
          <button
            key={value}
            type="button"
            aria-pressed={direction === value}
            onClick={() => setDirection(value)}
            className={cn(CHOICE, direction === value ? "bg-(--d-ink) text-(--d-panel)" : "hover:bg-(--d-mark)")}
          >
            <span className="block text-lg leading-tight font-bold">{label}</span>
            <span className="block">{note}</span>
            {value === "home" && fareLeft !== null && !cheapestHome.isStored && <BudgetTag left={fareLeft - cheapestHome.price} className="mt-1 mb-2 -ml-1" />}
          </button>
        ))}
        {isOpenEnded && (
          <button type="button" onClick={() => setEnding({ kind: "oneWay" })} className={cn(CHOICE, "hover:bg-(--d-mark)")}>
            <span className="block text-lg leading-tight font-bold">Finish in {city}</span>
            <span className="block">No flight home</span>
          </button>
        )}
      </div>
      {direction === "home" && <HomeFlights session={session} hasFinish={!isOpenEnded} />}
      {direction === "overland" && <Overland session={session} />}
      {direction === "onward" && (
        <>
          <div className="mb-6"><ListControls settings={settings} onChange={session.setSettings} /></div>
          <CityFlights session={session} />
        </>
      )}
    </div>
  );
}
