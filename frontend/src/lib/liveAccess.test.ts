/** Tests for the passphrase check that guards paid flight searches. */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkLiveAccess, isPassphraseValid } from "./liveAccess";
import { LIVE_HEADER } from "./liveData";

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

describe("checkLiveAccess", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv("LIVE_DATA_PASSPHRASE", "open sesame");
    vi.stubEnv("SERPAPI_KEY", "key");
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  function status(ip: string, passphrase?: string): number {
    const access = checkLiveAccess(new Headers({ "x-real-ip": ip, ...(passphrase && { [LIVE_HEADER]: passphrase }) }));
    return "error" in access ? access.error.status : 200;
  }

  it("should block a visitor for 10 minutes after 10 wrong passwords, and nobody else", () => {
    for (let n = 0; n < 10; n++) expect(status("192.0.2.1", "wrong")).toBe(401);
    expect(status("192.0.2.1", "open sesame")).toBe(429);
    expect(status("192.0.2.2", "open sesame")).toBe(200);
    vi.advanceTimersByTime(10 * 60_000);
    expect(status("192.0.2.1", "open sesame")).toBe(200);
  });

  it("should not count a missing password as a guess", () => {
    for (let n = 0; n < 11; n++) expect(status("192.0.2.3")).toBe(401);
  });
});
