"use client";

/** Every order as a row, with one column per flight so fares can be compared straight down. */

import { useState } from "react";
import { cityOf, formatFare, type Trip } from "@/lib/sampleRouting";
import { cn, formatDuration } from "@/lib/utils";
import { heatStyle } from "./heat";

const INITIAL_ROWS = 14;

interface OrdersTableProps {
  trips: Trip[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function OrdersTable({ trips, selectedId, onSelect }: OrdersTableProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const visible = isExpanded ? trips : trips.slice(0, INITIAL_ROWS);
  const fares = trips.flatMap((t) => t.legs.map((l) => l.price));
  const [min, max] = [Math.min(...fares), Math.max(...fares)];
  const bestPrice = Math.min(...trips.map((t) => t.price));

  function handleKeyDown(e: React.KeyboardEvent<HTMLTableSectionElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = visible[visible.findIndex((t) => t.id === selectedId) + step];
    if (!next) return;
    onSelect(next.id);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-trip="${next.id}"]`)?.focus();
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="design-display w-full min-w-max border-collapse text-lg tabular-nums">
          <thead className="text-left text-base text-(--d-soft)">
            <tr className="border-b-2 border-(--d-ink)">
              <th className="py-2 pr-2 font-medium">Total</th>
              <th className="px-2 font-medium">Over best</th>
              <th className="px-2 font-medium">Time</th>
              {trips[0].legs.map((_, i) => (
                <th key={i} className="px-2 font-medium">
                  {i === trips[0].legs.length - 1 ? "Home" : `Flight ${i + 1}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody onKeyDown={handleKeyDown}>
            {visible.map((trip) => {
              const isSelected = trip.id === selectedId;
              return (
                <tr
                  key={trip.id}
                  onClick={() => onSelect(trip.id)}
                  className={cn(
                    "cursor-pointer border-b border-(--d-line)",
                    isSelected ? "outline-3 -outline-offset-3 outline-(--d-ink)" : "hover:border-(--d-ink)"
                  )}
                >
                  <td className="p-0">
                    <button
                      type="button"
                      data-trip={trip.id}
                      aria-pressed={isSelected}
                      aria-label={`${formatFare(trip.price)}: ${trip.codes.map(cityOf).join(", ")}`}
                      className="h-11 px-3 text-xl font-bold"
                    >
                      {formatFare(trip.price)}
                    </button>
                  </td>
                  <td className="px-2 text-(--d-soft)">
                    {trip.price === bestPrice ? "Best" : `+${formatFare(trip.price - bestPrice)}`}
                  </td>
                  <td className="px-2 whitespace-nowrap">{formatDuration(trip.minutes)}</td>
                  {trip.legs.map((leg) => (
                    <td key={leg.from} className="border-l border-(--d-line) px-3" style={heatStyle(leg.price, min, max)}>
                      <span className="flex items-baseline justify-between gap-3">
                        <strong>{leg.to}</strong>
                        <span>{leg.price}{leg.via && <abbr title={`1 stop in ${cityOf(leg.via)}`} className="no-underline">*</abbr>}</span>
                      </span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-(--d-soft)">
        <p>Brighter cells are cheaper flights. * means one stop. Use the up and down arrow keys to move between rows.</p>
        {trips.length > INITIAL_ROWS && (
          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            className="min-h-11 text-base font-semibold text-(--d-ink) underline underline-offset-4"
          >
            {isExpanded ? "Show fewer" : `Show all ${trips.length} orders`}
          </button>
        )}
      </div>
    </>
  );
}
