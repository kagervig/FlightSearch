/** Tests for keeping poster review decisions in a file. */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readDecisions, saveDecision } from "./posterDecisions";

let folder: string;
let file: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "poster-review-"));
  file = join(folder, "nested", "decisions.json");
});

afterEach(() => rmSync(folder, { recursive: true }));

describe("poster decisions", () => {
  it("should have no decisions before the first save", () => {
    expect(readDecisions(file)).toEqual({});
  });

  it("should keep earlier decisions when another is saved", () => {
    saveDecision(file, "LGW", { status: "approved", note: "" });
    saveDecision(file, "PRG", { status: "redesign", note: "Bigger castle" });
    expect(readDecisions(file)).toEqual({
      LGW: { status: "approved", note: "" },
      PRG: { status: "redesign", note: "Bigger castle" },
    });
  });

  it("should forget a decision that is undone", () => {
    saveDecision(file, "LGW", { status: "approved", note: "" });
    saveDecision(file, "LGW", null);
    expect(readDecisions(file)).toEqual({});
  });
});
