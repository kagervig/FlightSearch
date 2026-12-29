/** Shared by every screen that searches flights: type, colors, day or night, and the footer. */

import { Figtree, Gabarito } from "next/font/google";
import Link from "next/link";
import { LiveSwitch } from "@/components/live/LiveSwitch";
import { NightModeProvider } from "@/components/site/NightMode";
import { ROUTE_MAP_PATH } from "@/lib/paths";
import "./site.css";

const display = Gabarito({ subsets: ["latin"], variable: "--d-display" });
const body = Figtree({ subsets: ["latin"], variable: "--d-body" });

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <NightModeProvider>
      <div className={`site ${display.variable} ${body.variable}`}>
        {children}
        <footer className="bg-(--d-ink) px-5 py-6 text-center text-(--d-panel)">
          <LiveSwitch />
          <Link href={ROUTE_MAP_PATH} className="mx-auto flex w-fit min-h-11 items-center underline underline-offset-4">
            See every route on a map
          </Link>
        </footer>
      </div>
    </NightModeProvider>
  );
}
