/** Tests for whose turn it is to move on the home page. */

import { describe, expect, it } from "vitest";
import { nextTurn } from "./tileTurns";

const LENGTHS = [1000, 500, 800];
const ALL = [true, true, true];

describe("nextTurn", () => {
  it("should keep going while a tile has time left", () => {
    expect(nextTurn({ tile: 0, ms: 100 }, 50, LENGTHS, ALL)).toEqual({ tile: 0, ms: 150 });
  });

  it("should hand over once a tile's time is up, going back to the first after the last", () => {
    expect(nextTurn({ tile: 0, ms: 990 }, 20, LENGTHS, ALL)).toEqual({ tile: 1, ms: 0 });
    expect(nextTurn({ tile: 2, ms: 790 }, 20, LENGTHS, ALL)).toEqual({ tile: 0, ms: 0 });
  });

  it("should pass over tiles that are off screen", () => {
    expect(nextTurn({ tile: 0, ms: 990 }, 20, LENGTHS, [true, false, true])).toEqual({ tile: 2, ms: 0 });
  });

  it("should leave a tile as soon as it is scrolled away", () => {
    expect(nextTurn({ tile: 0, ms: 100 }, 20, LENGTHS, [false, true, true])).toEqual({ tile: 1, ms: 0 });
  });

  it("should replay a tile that is alone on screen", () => {
    expect(nextTurn({ tile: 1, ms: 490 }, 20, LENGTHS, [false, true, false])).toEqual({ tile: 1, ms: 0 });
  });

  it("should wait while nothing is on screen, and start again when something is", () => {
    const waiting = nextTurn({ tile: 1, ms: 100 }, 20, LENGTHS, [false, false, false]);
    expect(waiting).toEqual({ tile: null, ms: 0 });
    expect(nextTurn(waiting, 20, LENGTHS, [false, false, true])).toEqual({ tile: 2, ms: 0 });
  });
});
