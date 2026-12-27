/** Tests for showing US dollar fares in the traveller's currency. */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CURRENCIES, formatMoney, fromUsd, getCurrency, setCurrency, subscribeToCurrency, toUsd } from "./currency";

beforeEach(() => {
  const items = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("currency", () => {
  it("should start in US dollars", () => {
    expect(formatMoney(1234)).toBe("$1,234");
  });

  it("should convert fares to the chosen currency", () => {
    setCurrency("GBP");
    expect(formatMoney(100)).toBe("£78");
  });

  it("should tell the dollars apart", () => {
    setCurrency("CAD");
    expect(formatMoney(100)).toBe("CA$143");
  });

  it("should ignore a saved currency we don't offer", () => {
    localStorage.setItem("cityhopper_currency", "XXX");
    expect(getCurrency()).toBe("USD");
  });

  it("should give back the amount typed, in every currency", () => {
    const amounts = CURRENCIES.map(({ code }) => {
      setCurrency(code);
      return Math.round(fromUsd(toUsd(500)));
    });
    expect(new Set(amounts)).toEqual(new Set([500]));
  });

  it("should tell the screens about a change", () => {
    const seen: string[] = [];
    const unsubscribe = subscribeToCurrency(() => seen.push(getCurrency()));
    setCurrency("JPY");
    unsubscribe();
    expect(seen).toEqual(["JPY"]);
  });
});
