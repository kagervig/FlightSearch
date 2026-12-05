/**
 * Displays a single onward flight option as a selectable card row in the route builder.
 * Shows destination, airline, times, duration, distance, and price.
 * Highlights the top three cheapest options with a Deal badge.
 */

"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { computeLegTimes } from "@/lib/journeyReducer";
import { airlineName } from "@/data/airline-names";
import { formatDuration, cn } from "@/lib/utils";
import type { RouteSearchResult } from "@/lib/apiTypes";

interface OnwardFlightCardProps {
  flight: RouteSearchResult;
  rank: number;
  isHovered: boolean;
  onHoverEnter: () => void;
  onHoverLeave: () => void;
  onSelect: () => void;
}

export function OnwardFlightCard({
  flight,
  rank,
  isHovered,
  onHoverEnter,
  onHoverLeave,
  onSelect,
}: OnwardFlightCardProps) {
  const { arriveTime, dayShift } = computeLegTimes(flight.departureTime, flight.durationMinutes);
  const depTime = flight.departureTime.slice(0, 5);

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onMouseEnter={onHoverEnter}
      onMouseLeave={onHoverLeave}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 border-t text-left transition-colors group",
        isHovered ? "bg-primary/10" : "hover:bg-card/60"
      )}
      style={{ borderColor: "var(--border)" }}
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.18, delay: (rank - 1) * 0.03 }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
            {flight.destination}
          </span>
          <span className="text-sm" style={{ color: "var(--muted-foreground)" }}>
            · {flight.destinationCity}
          </span>
          {rank <= 3 && (
            <span
              className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-full"
              style={{
                background: "var(--primary)",
                color: "var(--primary-foreground)",
              }}
            >
              Deal
            </span>
          )}
        </div>

        <p className="text-[11px] mt-0.5" style={{ color: "var(--muted-foreground)" }}>
          {airlineName(flight.airline)}
          {" · "}
          {flight.flightNumber}
          {" · "}
          {depTime} → {arriveTime}
          {dayShift > 0 && (
            <span className="ml-0.5" style={{ color: "var(--primary)" }}>
              +1d
            </span>
          )}
        </p>

        <p className="text-[11px] mt-0.5" style={{ color: "var(--muted-foreground)" }}>
          {formatDuration(flight.durationMinutes)}
          {" · "}
          {flight.distanceKm.toLocaleString()} km
        </p>
      </div>

      <span className="text-sm font-semibold shrink-0" style={{ color: "var(--foreground)" }}>
        £{flight.price.toLocaleString()}
      </span>
      <ArrowRight
        className="w-4 h-4 shrink-0 opacity-25 group-hover:opacity-100 transition-opacity"
        style={{ color: "var(--primary)" }}
      />
    </motion.button>
  );
}
