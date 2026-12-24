/** GET /api/live-routes/usage — SerpAPI searches left this month. SerpAPI doesn't charge for asking. */

import { NextRequest, NextResponse } from "next/server";
import { checkLiveAccess } from "@/lib/liveAccess";

export async function GET(req: NextRequest) {
  const access = checkLiveAccess(req.headers);
  if ("error" in access) return access.error;

  const response = await fetch(`https://serpapi.com/account.json?api_key=${access.apiKey}`, { cache: "no-store" });
  if (!response.ok) {
    return NextResponse.json({ message: `SerpAPI request failed: ${response.status}` }, { status: 502 });
  }
  // The account response also holds the key and email, so only the counts are passed on
  const { total_searches_left, searches_per_month } = await response.json();
  return NextResponse.json({ left: total_searches_left, limit: searches_per_month });
}
