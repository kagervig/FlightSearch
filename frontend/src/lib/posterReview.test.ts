/** Tests for listing the poster drawings with the airports each one is for. */

import { describe, expect, it } from "vitest";
import { listReviewItems, type ReviewAirport } from "./posterReview";

const LONDON: ReviewAirport = { code: "LGW", name: "Gatwick", city: "London", country: "United Kingdom", lat: 51.15, lng: -0.18 };
const STANSTED: ReviewAirport = { ...LONDON, code: "STN", name: "Stansted" };
const USHUAIA: ReviewAirport = { code: "USH", name: "Ushuaia", city: "Ushuaia", country: "Argentina", lat: -54.8, lng: -68.3 };

describe("listReviewItems", () => {
  it("should list every airport that shares a drawing", () => {
    const [item] = listReviewItems(new Set(["LGW"]), [LONDON, STANSTED]);
    expect(item.airports.map(({ code }) => code)).toEqual(["LGW", "STN"]);
  });

  it("should title a city drawing with its city", () => {
    const [item] = listReviewItems(new Set(["LGW"]), [STANSTED, LONDON]);
    expect(item).toMatchObject({ title: "London", country: "United Kingdom" });
  });

  it("should title a city drawing from an airport that shares it when its own is missing", () => {
    const [item] = listReviewItems(new Set(["LGW"]), [STANSTED]);
    expect(item).toMatchObject({ title: "London", country: "United Kingdom" });
  });

  it("should title a country drawing with what it shows", () => {
    const [item] = listReviewItems(new Set(["argentina-patagonia"]), [USHUAIA]);
    expect(item).toMatchObject({ title: "Patagonia", country: "Argentina" });
  });

  it("should include a drawing that no airport uses", () => {
    const [item] = listReviewItems(new Set(["RIX"]), []);
    expect(item).toMatchObject({ title: "RIX", country: "Latvia", airports: [] });
  });

  it("should sort drawings by country", () => {
    const items = listReviewItems(new Set(["LGW", "argentina-patagonia"]), [LONDON, USHUAIA]);
    expect(items.map(({ country }) => country)).toEqual(["Argentina", "United Kingdom"]);
  });
});
