/** Reads and writes poster review decisions as a JSON file, so they can be acted on outside the browser. */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { PosterDecision, PosterDecisions } from "./posterReview";

/** The review only runs on a developer's machine: a deployed site has nowhere to keep the file. */
export const IS_REVIEW_AVAILABLE = process.env.NODE_ENV === "development";

export const DECISIONS_FILE = join(/* turbopackIgnore: true */ process.cwd(), "..", ".claude", "poster-review.json");

export function readDecisions(file: string): PosterDecisions {
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
}

export function saveDecision(file: string, scene: string, decision: PosterDecision | null): void {
  const decisions = readDecisions(file);
  if (decision) decisions[scene] = decision;
  else delete decisions[scene];
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(decisions, null, 2)}\n`);
}
