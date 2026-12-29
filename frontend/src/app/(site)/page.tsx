/** The home page: the four tools, each shown at work. */

import type { Metadata } from "next";
import { HomePage } from "@/components/home/HomePage";
import { FlightNetworkGate } from "@/components/site/FlightNetworkGate";
import { HOME_INTRO } from "@/lib/introductions";

export const metadata: Metadata = { title: "CityHopper | Long weekends, budget adventures and multi-city trips" };

export default function Home() {
  return (
    <FlightNetworkGate intro={HOME_INTRO} hasLivePrices={false}>
      <HomePage />
    </FlightNetworkGate>
  );
}
