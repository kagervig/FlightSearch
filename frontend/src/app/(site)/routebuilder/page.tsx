/** Route builder: one tool that sets itself up from what the traveller says they're after. */

import type { Metadata } from "next";
import { RouteBuilder } from "@/components/routebuilder/RouteBuilder";
import { FlightNetworkGate } from "@/components/site/FlightNetworkGate";
import { ROUTE_BUILDER_INTRO } from "@/lib/introductions";

export const metadata: Metadata = { title: "Build a trip | CityHopper" };

export default function RouteBuilderPage() {
  return (
    <FlightNetworkGate intro={ROUTE_BUILDER_INTRO}>
      <RouteBuilder />
    </FlightNetworkGate>
  );
}
