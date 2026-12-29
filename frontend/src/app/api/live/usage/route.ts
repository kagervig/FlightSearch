/** GET /api/live/usage: SerpAPI searches left this month. SerpAPI doesn't charge for asking. */

import type { NextRequest } from "next/server";
import { checkLiveAccess } from "@/lib/liveAccess";

export async function GET(request: NextRequest) {
  const access = checkLiveAccess(request.headers);
  if ("error" in access) return access.error;

  const response = await fetch(`https://serpapi.com/account.json?api_key=${access.apiKey}`, { cache: "no-store" });
  if (!response.ok) return Response.json({ message: `SerpAPI didn’t answer (${response.status})` }, { status: 502 });
  // The answer also holds the key and email, so only the counts are passed on
  const { total_searches_left, searches_per_month } = await response.json();
  return Response.json({ left: total_searches_left, limit: searches_per_month });
}
