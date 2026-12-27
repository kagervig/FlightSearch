/** Tests for work kept for the life of a browser tab. */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFromTab, saveToTab } from "./tabStorage";

const KEY = "trip";

function stubStorage(saved: Record<string, string> = {}) {
  const items = new Map(Object.entries(saved));
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  });
}

beforeEach(() => stubStorage());
afterEach(() => vi.unstubAllGlobals());

describe("tab storage", () => {
  it("should return what was saved", () => {
    saveToTab(KEY, { stops: ["Paris"] });
    expect(readFromTab(KEY)).toEqual({ stops: ["Paris"] });
  });

  it("should return null when nothing was saved", () => {
    expect(readFromTab(KEY)).toBeNull();
  });
});
