"use client";

/** Loads the database's flights before showing a screen, which then searches them without further requests. */

import { Fragment, useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { PRIMARY } from "@/components/shared/buttonStyles";
import { useLivePassphrase } from "@/hooks/useLivePassphrase";
import { createFlightNetwork, type FlightNetworkData } from "@/lib/flightNetwork";
import { setFlightSource, type FlightSource } from "@/lib/flightSource";
import type { Introduction } from "@/lib/introductions";
import { createLiveSource } from "@/lib/liveSource";
import { HOME_PATH } from "@/lib/paths";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

async function fetchFlightNetwork(): Promise<FlightSource> {
  const response = await fetch(`${API_URL}/api/flights/network`);
  if (!response.ok) throw new Error(`Flights request failed: ${response.status}`);
  return createFlightNetwork((await response.json()) as FlightNetworkData);
}

interface FlightNetworkGateProps {
  /** Shown while the flights load, so visitors and search engines can see what the screen is for. */
  intro: Introduction;
  /** False for a screen that would spend live searches before the traveller has asked for anything. */
  hasLivePrices?: boolean;
  children: React.ReactNode;
}

export function FlightNetworkGate({ intro, hasLivePrices = true, children }: FlightNetworkGateProps) {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["flight-network"],
    queryFn: fetchFlightNetwork,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const isLive = useLivePassphrase() !== null && hasLivePrices;
  const source = useMemo(() => (data && isLive ? createLiveSource(data) : data), [data, isLive]);

  if (source) {
    // Set while rendering, because the screens below read flights as they first render
    setFlightSource(source);
    // Starts the screen again when live prices go on or off, so no price from before is left behind
    return <Fragment key={isLive ? "live" : "stored"}>{children}</Fragment>;
  }
  const hasFailed = isError && !isFetching;
  return (
    <main className="min-h-screen bg-(--d-ground)">
      <div className="mx-auto max-w-[1240px] px-5 pt-4 sm:px-8">
        <Link href={HOME_PATH} className="display-type flex min-h-11 w-fit items-center text-2xl font-bold">CityHopper</Link>
        <h1 className="display-type mt-4 text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.1] font-bold text-balance">{intro.title}</h1>
        <p className="mt-3 max-w-[60ch] text-lg">{intro.description}</p>
        <div className="mt-6 flex min-h-56 flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-(--d-ink) p-5 text-center">
          <p role="status" className="text-xl font-semibold">
            {hasFailed ? "We couldn’t load the flights" : "Loading flights…"}
          </p>
          {hasFailed && <button type="button" onClick={() => refetch()} className={PRIMARY}>Try again</button>}
        </div>
      </div>
    </main>
  );
}
