/** The home page: multi-city search. */

import type { Metadata } from "next";
import { MultiCitySearch } from "@/components/multi-city/MultiCitySearch";

export const metadata: Metadata = { title: "Find the best order for your cities | CityHopper" };

export default function MultiCityPage() {
  return <MultiCitySearch />;
}
