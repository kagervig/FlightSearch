/** Decides which tile on the home page moves, so that only one does at a time and never one that is off screen. */

export interface Turn {
  /** Null while no tile is on screen. */
  tile: number | null;
  /** How long the tile has been moving. */
  ms: number;
}

/** The time given to a tile that is waiting, which is past the end of every animation. */
export const FINISHED = Number.MAX_SAFE_INTEGER;

export function nextTurn({ tile, ms }: Turn, elapsed: number, lengths: number[], isOnScreen: boolean[]): Turn {
  if (tile !== null && isOnScreen[tile] && ms + elapsed < lengths[tile]) return { tile, ms: ms + elapsed };
  const first = tile === null ? 0 : tile + 1;
  const order = lengths.map((_, i) => (first + i) % lengths.length);
  return { tile: order.find((i) => isOnScreen[i]) ?? null, ms: 0 };
}
