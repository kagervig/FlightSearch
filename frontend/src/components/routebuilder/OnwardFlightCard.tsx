/**
 * Displays a single onward flight option as a selectable card row in the route builder.
 * Shows destination airport name, city, code, airline, times, duration, distance, and price.
 */

"use client";

import { motion } from "framer-motion";
import { computeLegTimes } from "@/lib/journeyReducer";
import { airlineName } from "@/data/airline-names";
import { formatDuration, cn } from "@/lib/utils";
import type { RouteSearchResult } from "@/lib/apiTypes";

interface OnwardFlightCardProps {
  flight: RouteSearchResult;
  rank: number;
  /** Full airport name from the airports lookup (e.g. "Charles de Gaulle Airport") */
  airportName?: string;
  isHovered: boolean;
  onHoverEnter: () => void;
  onHoverLeave: () => void;
  onSelect: () => void;
}

export function OnwardFlightCard({
  flight,
  rank,
  airportName,
  isHovered,
  onHoverEnter,
  onHoverLeave,
  onSelect,
}: OnwardFlightCardProps) {
  const { arriveTime, dayShift } = flight.arrival ?? computeLegTimes(flight.departureTime, flight.durationMinutes);
  const depTime = flight.departureTime.slice(0, 5);

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onMouseEnter={onHoverEnter}
      onMouseLeave={onHoverLeave}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 border-t text-left transition-colors",
        isHovered ? "bg-primary/10" : "hover:bg-card/60"
      )}
      style={{ borderColor: "var(--border)" }}
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.18, delay: (rank - 1) * 0.03 }}
    >
      <div className="flex-1 min-w-0">
        {/* Airport name (primary) */}
        <p className="text-sm font-bold truncate" style={{ color: "var(--foreground)" }}>
          {airportName ?? flight.destinationCity}
        </p>

        {/* City + code */}
        <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
          {flight.destinationCity}
          <span className="font-mono ml-1">{flight.destination}</span>
        </p>

        {/* Airline + flight number */}
        <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
          {[airlineName(flight.airline), flight.flightNumber].filter(Boolean).join(" · ")}
        </p>

        {/* Departure → arrival */}
        <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
          {depTime ? `${depTime} → ${arriveTime}` : "Times not given"}
          {dayShift > 0 && (
            <span className="ml-0.5" style={{ color: "var(--primary)" }}>+1d</span>
          )}
          {" · "}
          {formatDuration(flight.durationMinutes)}
          {flight.distanceKm > 0 && ` · ${flight.distanceKm.toLocaleString()} km`}
        </p>
      </div>

      {/* Price — styled as a button */}
      <span
        className="shrink-0 text-sm font-semibold px-3 py-1.5 rounded-lg"
        style={{ background: "var(--primary)", color: "white" }}
      >
        £{flight.price.toLocaleString()}
      </span>
    </motion.button>
  );
}
