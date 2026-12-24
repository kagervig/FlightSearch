/** Tests for the passphrase check that guards paid flight searches. */

import { describe, expect, it } from "vitest";
import { isPassphraseValid } from "./liveAccess";

describe("isPassphraseValid", () => {
  it("should accept the right passphrase", () => {
    expect(isPassphraseValid("open sesame", "open sesame")).toBe(true);
  });

  it("should refuse a wrong passphrase", () => {
    expect(isPassphraseValid("open", "open sesame")).toBe(false);
  });

  it("should refuse a missing passphrase", () => {
    expect(isPassphraseValid(null, "open sesame")).toBe(false);
  });

  it("should refuse everything when none is set on the server", () => {
    expect(["", null].map((given) => isPassphraseValid(given, undefined))).toEqual([false, false]);
  });
});
