/** Decides which tool the home page shows, for how long, and where the others wait. */

export interface Turn {
  tile: number;
  /** How long the tile has been moving. Below zero while it slides in. */
  ms: number;
}

export const SLIDE_MS = 600;

/** The time given to a tile that isn't playing, which is past the end of every animation. */
export const FINISHED = Number.MAX_SAFE_INTEGER;

export const startOf = (tile: number): Turn => ({ tile, ms: -SLIDE_MS });

/** A held tile finishes its animation and stays, so it doesn't slide away from someone about to click it. */
export function nextTurn({ tile, ms }: Turn, elapsed: number, lengths: number[], isHeld: boolean): Turn {
  if (ms + elapsed < lengths[tile]) return { tile, ms: ms + elapsed };
  return isHeld ? { tile, ms: lengths[tile] } : startOf((tile + 1) % lengths.length);
}

/** Places from the middle: 1 is the next tile, on the right, and -1 the last one. Tiles two away are out of sight. */
export function placeOf(tile: number, current: number, previous: number, count: number): number {
  const ahead = (tile - current + count) % count;
  if (ahead === count - 1) return -1;
  // Skipping ahead leaves the old tile two away, and it should go out the way the others do
  return ahead === 2 && tile === previous ? -2 : ahead;
}
