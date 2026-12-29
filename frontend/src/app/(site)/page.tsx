/** The home page: multi-city search. */

import type { Metadata } from "next";
import { MultiCitySearch } from "@/components/multi-city/MultiCitySearch";
import { FlightNetworkGate } from "@/components/site/FlightNetworkGate";
import { MULTI_CITY_INTRO } from "@/lib/introductions";

export const metadata: Metadata = { title: "Find the best order for your cities | CityHopper" };

export default function MultiCityPage() {
  return (
    <FlightNetworkGate intro={MULTI_CITY_INTRO}>
      <MultiCitySearch />
    </FlightNetworkGate>
  );
}
