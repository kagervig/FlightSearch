/** GET /api/live/explore: the cheapest places to fly from an airport on a date, there and back if `return` is set. Costs one SerpAPI search. */

import type { NextRequest } from "next/server";
import { toExploreFares } from "@/lib/explore";
import { checkLiveAccess } from "@/lib/liveAccess";

const SEARCH_URL = "https://serpapi.com/search";
const TRIP_TYPE = { return: "1", oneWay: "2" };
const CODE = /^[A-Z]{3}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  const access = checkLiveAccess(request.headers);
  if ("error" in access) return access.error;

  const { searchParams } = request.nextUrl;
  const origin = searchParams.get("origin") ?? "";
  const date = searchParams.get("date") ?? "";
  const returnDate = searchParams.get("return");
  if (!CODE.test(origin) || !DATE.test(date) || (returnDate !== null && !DATE.test(returnDate))) {
    return Response.json({ message: "Send an airport code and dates" }, { status: 400 });
  }

  const query = new URLSearchParams({
    engine: "google_travel_explore",
    departure_id: origin,
    outbound_date: date,
    type: returnDate ? TRIP_TYPE.return : TRIP_TYPE.oneWay,
    ...(returnDate && { return_date: returnDate }),
    currency: "USD",
    hl: "en",
    api_key: access.apiKey,
  });
  const response = await fetch(`${SEARCH_URL}?${query}`, { cache: "no-store" });
  if (!response.ok) return Response.json({ message: `Google Flights search failed (${response.status})` }, { status: 502 });
  return Response.json(toExploreFares(await response.json()));
}
