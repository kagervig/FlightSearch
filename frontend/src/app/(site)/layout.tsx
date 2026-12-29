/** Shared by every screen that searches flights: type, colors, day or night, the flights themselves and the footer. */

import { Figtree, Gabarito } from "next/font/google";
import { FlightNetworkGate } from "@/components/site/FlightNetworkGate";
import { NightModeProvider } from "@/components/site/NightMode";
import "./site.css";

const display = Gabarito({ subsets: ["latin"], variable: "--d-display" });
const body = Figtree({ subsets: ["latin"], variable: "--d-body" });

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <NightModeProvider>
      <div className={`site ${display.variable} ${body.variable}`}>
        <FlightNetworkGate>{children}</FlightNetworkGate>
        <footer className="bg-(--d-ink) px-5 py-8 text-center text-(--d-panel)">Stored fares, not live prices.</footer>
      </div>
    </NightModeProvider>
  );
}
