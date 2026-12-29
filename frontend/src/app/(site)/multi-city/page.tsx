/** Multi-city search, kept out of search engines until it is the home page. */

import type { Metadata } from "next";
import { MultiCitySearch } from "@/components/multi-city/MultiCitySearch";

export const metadata: Metadata = { title: "Find the best order for your cities | CityHopper", robots: { index: false } };

export default function MultiCityPage() {
  return <MultiCitySearch />;
}
