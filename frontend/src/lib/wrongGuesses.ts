/** Counts wrong passwords per visitor. Each server instance keeps its own count, so this slows guessing and a long password stops it. */

const MAX_GUESSES = 10;
const WINDOW_MS = 10 * 60_000;
const guessesByVisitor = new Map<string, number[]>();

function recentGuesses(visitor: string): number[] {
  const cutoff = Date.now() - WINDOW_MS;
  return (guessesByVisitor.get(visitor) ?? []).filter((time) => time > cutoff);
}

export function isBlocked(visitor: string): boolean {
  return recentGuesses(visitor).length >= MAX_GUESSES;
}

export function recordWrongGuess(visitor: string): void {
  guessesByVisitor.set(visitor, [...recentGuesses(visitor), Date.now()]);
  // Forgets old visitors, or the list would grow for as long as the server runs
  for (const key of guessesByVisitor.keys()) {
    if (recentGuesses(key).length === 0) guessesByVisitor.delete(key);
  }
}
