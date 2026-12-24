/** Guards the endpoints that spend paid flight searches. The backend checks the same passphrase. */

import { createHash, timingSafeEqual } from "node:crypto";
import { LIVE_HEADER } from "./liveData";

/** Refuses everything when no passphrase is set, so a missing setting can't open up paid searches. */
export function isPassphraseValid(given: string | null, expected: string | undefined): boolean {
  if (!given || !expected) return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(given), digest(expected));
}

/** The error to answer with, or the SerpAPI key when the request may use it. */
export function checkLiveAccess(headers: Headers): { apiKey: string } | { error: Response } {
  if (!isPassphraseValid(headers.get(LIVE_HEADER), process.env.LIVE_DATA_PASSPHRASE)) {
    return { error: Response.json({ message: "Wrong passphrase for live fares" }, { status: 401 }) };
  }
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) return { error: Response.json({ message: "Live fares aren't set up on the server" }, { status: 503 }) };
  return { apiKey };
}
