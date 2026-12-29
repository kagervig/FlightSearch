/** Tests for moving through the tools on the home page. */

import { describe, expect, it } from "vitest";
import { nextTurn, placeOf, SLIDE_MS, startOf } from "./tileTurns";

const LENGTHS = [1000, 500, 800];

describe("nextTurn", () => {
  it("should keep going while a tile has time left", () => {
    expect(nextTurn({ tile: 0, ms: 100 }, 50, LENGTHS, false)).toEqual({ tile: 0, ms: 150 });
  });

  it("should hand over once a tile's time is up, going back to the first after the last", () => {
    expect(nextTurn({ tile: 0, ms: 990 }, 20, LENGTHS, false)).toEqual(startOf(1));
    expect(nextTurn({ tile: 2, ms: 790 }, 20, LENGTHS, false)).toEqual(startOf(0));
  });

  it("should let a tile slide in before it starts to move", () => {
    expect(startOf(1)).toEqual({ tile: 1, ms: -SLIDE_MS });
  });

  it("should stay on a tile being held, finishing its animation", () => {
    const held = nextTurn({ tile: 0, ms: 990 }, 20, LENGTHS, true);
    expect(held).toEqual({ tile: 0, ms: 1000 });
    expect(nextTurn(held, 20, LENGTHS, false)).toEqual(startOf(1));
  });
});

describe("placeOf", () => {
  const places = (current: number, previous: number) => [0, 1, 2, 3].map((tile) => placeOf(tile, current, previous, 4));

  it("should put the next tile on the right and the last one on the left", () => {
    expect(places(1, 0)).toEqual([-1, 0, 1, 2]);
  });

  it("should carry on around the end", () => {
    expect(places(3, 2)).toEqual([1, 2, -1, 0]);
    expect(places(0, 3)).toEqual([0, 1, 2, -1]);
  });

  it("should send the old tile off to the left when skipping one", () => {
    expect(places(2, 0)).toEqual([-2, -1, 0, 1]);
  });
});
