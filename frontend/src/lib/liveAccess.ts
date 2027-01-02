/** Guards the endpoints that spend paid flight searches. The backend checks the same password. */

import { createHash, timingSafeEqual } from "node:crypto";
import { LIVE_HEADER } from "./liveData";
import { isBlocked, recordWrongGuess } from "./wrongGuesses";

/** Refuses everything when no password is set, so a missing setting can't open up paid searches. */
export function isPassphraseValid(given: string | null, expected: string | undefined): boolean {
  if (!given || !expected) return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(given), digest(expected));
}

/** The error to answer with, or the SerpAPI key when the request may use it. */
export function checkLiveAccess(headers: Headers): { apiKey: string } | { error: Response } {
  const given = headers.get(LIVE_HEADER);
  // Vercel sets this to the visitor's address and replaces any value they send
  const visitor = headers.get("x-real-ip") ?? "unknown";
  if (isBlocked(visitor)) {
    return { error: Response.json({ message: "Too many wrong passwords. Try again in 10 minutes" }, { status: 429 }) };
  }
  if (!isPassphraseValid(given, process.env.LIVE_DATA_PASSPHRASE)) {
    if (given) recordWrongGuess(visitor);
    return { error: Response.json({ message: "Wrong password for live prices" }, { status: 401 }) };
  }
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) return { error: Response.json({ message: "Live prices aren’t set up on the server" }, { status: 503 }) };
  return { apiKey };
}
