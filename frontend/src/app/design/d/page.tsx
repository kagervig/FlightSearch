/** Direction D, "Poster search": A's posters with a plain search form and C's order-by-order check. */

import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import { PosterSearch } from "@/components/design/d/PosterSearch";
import { FlightNetworkGate } from "@/components/design/shared/FlightNetworkGate";

const display = Gabarito({ subsets: ["latin"], variable: "--d-display" });
const body = Figtree({ subsets: ["latin"], variable: "--d-body" });

export const metadata: Metadata = { title: "Find the best order for your cities | CityHopper" };

export default function PosterSearchPage() {
  return (
    <div className={`design-d ${display.variable} ${body.variable}`}>
      <FlightNetworkGate>
        <PosterSearch />
      </FlightNetworkGate>
    </div>
  );
}
