/** Route builder: one tool that sets itself up from what the traveller says they're after. */

import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import { RouteBuilder } from "@/components/design/routebuilder/RouteBuilder";
import { FlightNetworkGate } from "@/components/design/shared/FlightNetworkGate";
import "./routebuilder.css";

const display = Gabarito({ subsets: ["latin"], variable: "--d-display" });
const body = Figtree({ subsets: ["latin"], variable: "--d-body" });

export const metadata: Metadata = { title: "Build a trip | CityHopper" };

export default function RouteBuilderPage() {
  return (
    <div className={`design-d ${display.variable} ${body.variable}`}>
      <FlightNetworkGate>
        <RouteBuilder />
      </FlightNetworkGate>
    </div>
  );
}
