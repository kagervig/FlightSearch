/** GET /api/live-routes/home — flights from a city back home on a date. Costs one SerpAPI search. */

import { NextRequest, NextResponse } from "next/server";
import { checkLiveAccess } from "@/lib/liveAccess";
import { searchSerpApi, toHomeOptions } from "@/lib/serpApi";

export async function GET(req: NextRequest) {
  const access = checkLiveAccess(req.headers);
  if ("error" in access) return access.error;

  const { searchParams } = req.nextUrl;
  const from = searchParams.get("from");
  const home = searchParams.get("home");
  const date = searchParams.get("date");
  if (!from || !home || !date) {
    return NextResponse.json({ message: "Missing required query params: from, home, date" }, { status: 400 });
  }

  const response = await searchSerpApi(access.apiKey, {
    engine: "google_flights",
    departure_id: from,
    arrival_id: home,
    outbound_date: date,
  });
  if (!response.ok) {
    return NextResponse.json({ message: `SerpAPI request failed: ${response.status}` }, { status: 502 });
  }
  return NextResponse.json({ options: toHomeOptions(await response.json()) });
}
