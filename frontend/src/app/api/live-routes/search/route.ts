/** GET /api/live-routes/search — wraps SerpAPI google_travel_explore to return onward
 *  flights from a given airport. Only called when SERPAPI_ENABLED is true on the backend. */

import { NextRequest, NextResponse } from "next/server";
import type { RouteSearchResult } from "@/lib/apiTypes";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const origin = searchParams.get("origin");
  const date = searchParams.get("date");
  const excludeParam = searchParams.get("exclude") ?? "";

  if (!origin || !date) {
    return NextResponse.json(
      { message: "Missing required query params: origin, date" },
      { status: 400 }
    );
  }

  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { message: "SERPAPI_KEY is not configured" },
      { status: 500 }
    );
  }

  const excluded = new Set(
    excludeParam
      .split(",")
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean)
  );

  try {
    const url = new URL("https://serpapi.com/search");
    url.searchParams.set("engine", "google_travel_explore");
    url.searchParams.set("departure_id", origin);
    url.searchParams.set("outbound_date", date);
    url.searchParams.set("type", "2");
    url.searchParams.set("currency", "GBP");
    url.searchParams.set("hl", "en");
    url.searchParams.set("api_key", apiKey);

    const response = await fetch(url.toString());
    if (!response.ok) {
      return NextResponse.json(
        { message: `SerpAPI request failed: ${response.statusText}` },
        { status: 502 }
      );
    }

    const data = await response.json();

    const raw: unknown[] =
      data.destinations ??
      data.best_flights ??
      data.other_flights ??
      data.flights ??
      [];

    const results: RouteSearchResult[] = (raw as Record<string, unknown>[])
      .filter((item) => {
        const airport = item.destination_airport as Record<string, unknown> | undefined;
        const code = airport?.code as string | undefined;
        return code && item.flight_price != null && !excluded.has(code.toUpperCase());
      })
      .map((item) => {
        const airport = item.destination_airport as Record<string, unknown>;
        return {
          flightNumber: (item.airline_code as string) ?? "",
          origin,
          destination: (airport.code as string),
          destinationCity: (item.name as string) ?? "",
          price: item.flight_price as number,
          airline: (item.airline as string) ?? "",
          departureTime: "",
          distanceKm: 0,
          durationMinutes: (item.flight_duration as number) ?? 0,
          bookingUrl: (item.link as string) ?? undefined,
          stops: (item.number_of_stops as number) ?? undefined,
        };
      });

    return NextResponse.json(results);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ message }, { status: 500 });
  }
}
