"use client";

/** Switcher bar for the prototypes, plus the day/night setting the designs read. */

import { createContext, useContext, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { setFlightSource } from "@/lib/flightSource";
import { cn } from "@/lib/utils";

const ROUTE_BUILDER_PATH = "/design/routebuilder";

const MULTI_CITY_DESIGNS = [
  { href: "/design/a", letter: "A", name: "Poster strip" },
  { href: "/design/b", letter: "B", name: "Fare desk" },
  { href: "/design/c", letter: "C", name: "Every order" },
  { href: "/design/d", letter: "D", name: "Poster search" },
];

const ROUTE_BUILDER_DESIGNS = [
  { href: ROUTE_BUILDER_PATH, letter: "", name: "Route builder" },
];

/** These load the database's flights; the others show sample fares. */
const DATABASE_PATHS = ["/design/d", ROUTE_BUILDER_PATH];

const NightContext = createContext(false);

export function useIsNight(): boolean {
  return useContext(NightContext);
}

export function DesignShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isNight, setIsNight] = useState(false);
  const isRouteBuilder = pathname.startsWith(ROUTE_BUILDER_PATH);
  const isOnDatabase = DATABASE_PATHS.includes(pathname);
  if (!isOnDatabase) setFlightSource(null);
  const designs = isRouteBuilder ? ROUTE_BUILDER_DESIGNS : MULTI_CITY_DESIGNS;

  return (
    <NightContext.Provider value={isNight}>
      <div data-night={isNight}>
        <nav
          aria-label="Redesign prototypes"
          className="flex h-12 items-center gap-1 bg-neutral-900 px-2 text-sm text-white sm:px-4"
        >
          {designs.map(({ href, letter, name }) => {
            const isCurrent = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-2 px-3 text-neutral-300 hover:text-white",
                  isCurrent && "font-semibold text-white underline decoration-2 underline-offset-8"
                )}
              >
                {letter}
                <span className={cn(!isCurrent && "hidden sm:inline")}>{name}</span>
              </Link>
            );
          })}
          <Link
            href={isRouteBuilder ? "/design/d" : ROUTE_BUILDER_PATH}
            className="hidden h-11 items-center border-l border-neutral-700 px-4 text-neutral-300 hover:text-white sm:flex"
          >
            {isRouteBuilder ? "See multi-city designs" : "See route builder"}
          </Link>
          <span className="ml-auto hidden text-neutral-400 md:inline">{isOnDatabase ? "Stored fares, not live prices" : "Sample fares, not real prices"}</span>
          <button
            type="button"
            onClick={() => setIsNight((night) => !night)}
            className="ml-auto flex h-11 items-center gap-2 px-3 hover:text-neutral-300 md:ml-2"
          >
            {isNight ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {isNight ? "Day" : "Night"}
          </button>
        </nav>
        {children}
      </div>
    </NightContext.Provider>
  );
}
