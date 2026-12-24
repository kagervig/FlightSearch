"use client";

/** Fares between every pair of cities in the trip; the flights in the selected order are outlined. */

import { cityOf, formatFare, legBetween, type Trip } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";
import { heatStyle } from "./heat";

export function FareGrid({ trip, date }: { trip: Trip; date: string }) {
  const codes = trip.codes.slice(0, -1);
  const flown = new Set(trip.legs.map((l) => `${l.from}-${l.to}`));
  const fareOf = (from: string, to: string) => legBetween(from, to, date).price;
  const fares = codes.flatMap((from) => codes.filter((to) => to !== from).map((to) => fareOf(from, to)));
  const [min, max] = [Math.min(...fares), Math.max(...fares)];

  return (
    <div className="overflow-x-auto">
      <table className="design-display w-full min-w-max border-separate border-spacing-1 text-lg tabular-nums">
        <thead>
          <tr>
            <th className="text-left font-medium text-(--d-soft)">From / to</th>
            {codes.map((to) => <th key={to} className="px-3 py-1 font-bold">{to}</th>)}
          </tr>
        </thead>
        <tbody>
          {codes.map((from) => (
            <tr key={from}>
              <th className="pr-3 text-left font-bold whitespace-nowrap">{from} <span className="font-normal">{cityOf(from)}</span></th>
              {codes.map((to) => {
                if (to === from) return <td key={to} />;
                const price = fareOf(from, to);
                const isFlown = flown.has(`${from}-${to}`);
                return (
                  <td
                    key={to}
                    className={cn("h-11 px-3 text-center", isFlown && "font-extrabold outline-3 outline-(--d-ink)")}
                    style={heatStyle(price, min, max)}
                  >
                    {formatFare(price)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
