/** GET /api/live-routes/search — cheapest onward flights from an airport on a date. Costs one SerpAPI search. */

import { NextRequest, NextResponse } from "next/server";
import { checkLiveAccess } from "@/lib/liveAccess";
import { searchSerpApi, toOnwardFlights } from "@/lib/serpApi";

export async function GET(req: NextRequest) {
  const access = checkLiveAccess(req.headers);
  if ("error" in access) return access.error;

  const { searchParams } = req.nextUrl;
  const origin = searchParams.get("origin");
  const date = searchParams.get("date");
  if (!origin || !date) {
    return NextResponse.json({ message: "Missing required query params: origin, date" }, { status: 400 });
  }

  const response = await searchSerpApi(access.apiKey, {
    engine: "google_travel_explore",
    departure_id: origin,
    outbound_date: date,
  });
  if (!response.ok) {
    return NextResponse.json({ message: `SerpAPI request failed: ${response.status}` }, { status: 502 });
  }
  const excluded = (searchParams.get("exclude") ?? "").split(",");
  return NextResponse.json(toOnwardFlights(await response.json(), origin, excluded));
}
