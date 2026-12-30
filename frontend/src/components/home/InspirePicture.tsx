/** The cheapest place in each region opens up in turn, then they settle side by side. */

import { memo } from "react";
import { CityScene } from "@/components/posters/CityScene";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import type { Flight } from "@/lib/flights";
import { cn } from "@/lib/utils";

const OPEN_MS = 1050;
const REST_MS = 1000;

export const inspireLength = (flights: Flight[]) => flights.length * OPEN_MS + REST_MS;

export const InspirePicture = memo(function InspirePicture({ flights, clock }: { flights: Flight[]; clock: number }) {
  const open = Math.floor(clock / OPEN_MS);
  const isSettled = open >= flights.length;
  return (
    <ul className="flex min-h-52 flex-1">
      {flights.map(({ to, price }, i) => (
        <li
          key={to}
          className="relative min-w-0 basis-0 overflow-hidden transition-[flex-grow] duration-500"
          style={{ flexGrow: i === open ? 3 : 1 }}
        >
          <CityScene code={to} className="absolute inset-0" />
          <span className="absolute top-2 left-1.5 rounded-full bg-(--d-panel) px-2 py-0.5 text-[15px] whitespace-nowrap">
            {/* The name needs room, which a phone only has for the one that is open */}
            <span className={cn(isSettled ? "hidden @xl:inline" : i !== open && "hidden")}>{cityOf(to)} </span>
            <b>{formatMoney(price)}</b>
          </span>
        </li>
      ))}
    </ul>
  );
});
