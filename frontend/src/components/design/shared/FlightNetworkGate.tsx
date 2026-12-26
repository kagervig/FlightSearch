"use client";

/** Loads the database's flights before showing a design, which then searches them without further requests. */

import { useQuery } from "@tanstack/react-query";
import { createFlightNetwork, type FlightNetworkData } from "@/lib/flightNetwork";
import { setFlightSource, type FlightSource } from "@/lib/flightSource";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

async function fetchFlightNetwork(): Promise<FlightSource> {
  const response = await fetch(`${API_URL}/api/flights/network`);
  if (!response.ok) throw new Error(`Flights request failed: ${response.status}`);
  return createFlightNetwork((await response.json()) as FlightNetworkData);
}

export function FlightNetworkGate({ children }: { children: React.ReactNode }) {
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["flight-network"],
    queryFn: fetchFlightNetwork,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  if (data) {
    // Set while rendering, because the screens below read flights as they first render
    setFlightSource(data);
    return children;
  }
  return (
    <main className="flex min-h-[calc(100vh-3rem)] flex-col items-center justify-center gap-4 bg-(--d-ground) px-5 text-center">
      <p role="status" className="design-display text-3xl font-bold">
        {isError && !isFetching ? "We couldn’t load the flights" : "Loading flights…"}
      </p>
      {isError && !isFetching && (
        <button
          type="button"
          onClick={() => refetch()}
          className="min-h-12 rounded-full bg-(--d-action) px-6 font-semibold text-(--d-on-action) hover:opacity-90"
        >
          Try again
        </button>
      )}
    </main>
  );
}
