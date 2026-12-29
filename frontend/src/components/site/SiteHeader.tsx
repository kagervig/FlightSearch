/** The bar at the top of every screen: name, home airport, currency, then the screen's own links, and day or night. */

import Link from "next/link";
import { HOME_PATH } from "@/lib/paths";
import { cn } from "@/lib/utils";
import { CurrencySelect } from "./CurrencySelect";
import { HomeAirport } from "./HomeAirport";
import { NightModeButton } from "./NightMode";

const BRAND = "display-type flex min-h-11 items-center text-2xl font-bold";

interface SiteHeaderProps {
  className?: string;
  children?: React.ReactNode;
}

export function SiteHeader({ className, children }: SiteHeaderProps) {
  return (
    // Relative, because the home airport picker opens across the bar on phones
    <header className={cn("relative flex flex-wrap items-center gap-x-3 sm:gap-x-6", className)}>
      <Link href={HOME_PATH} className={BRAND}>CityHopper</Link>
      <HomeAirport />
      <div className="-mr-3 flex items-center gap-x-1 sm:gap-x-3">
        <CurrencySelect />
        <NightModeButton />
      </div>
      {children}
    </header>
  );
}
