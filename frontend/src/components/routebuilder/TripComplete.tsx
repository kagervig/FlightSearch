/**
 * Shown when the journey is closed (round trip or one-way confirmed).
 * Displays the full itinerary in linear order followed by actions.
 */

"use client";

import { motion } from "framer-motion";
import { Plane } from "lucide-react";
import type { JourneyHop } from "@/lib/journeyReducer";
import { formatDuration } from "@/lib/utils";
import { airlineName } from "@/data/airline-names";

interface TripCompleteProps {
  journey: JourneyHop[];
  homeCode: string;
  cityByCode: Map<string, string>;
  onKeepExploring: () => void;
  onReset: () => void;
}

export function TripComplete({
  journey,
  cityByCode,
  onKeepExploring,
  onReset,
}: TripCompleteProps) {
  const totalFare = journey.reduce((sum, h) => sum + h.price, 0);
  const totalAirMinutes = journey.reduce((sum, h) => sum + (h.leg?.durationMinutes ?? 0), 0);
  const hopCount = journey.length - 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col h-full"
    >
      {/* Header */}
      <div
        className="px-4 py-3 border-b flex items-center justify-between shrink-0"
        style={{ borderColor: "var(--border)" }}
      >
        <div>
          <span
            className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{
              background: "color-mix(in srgb, var(--color-green-500, #22c55e) 15%, transparent)",
              color: "var(--color-green-600, #16a34a)",
            }}
          >
            Itinerary Locked
          </span>
          <p className="text-xs text-muted mt-1">
            {hopCount} {hopCount === 1 ? "flight" : "flights"} · £{totalFare.toLocaleString()}
            {totalAirMinutes > 0 && ` · ${formatDuration(totalAirMinutes)} air time`}
          </p>
        </div>
      </div>

      {/* Linear itinerary: flight → nights → flight → nights → ... */}
      <div className="flex-1 overflow-y-auto">
        {journey.slice(1).map((hop, i) => {
          const from = journey[i];
          const toCity = hop.leg?.cityName ?? cityByCode.get(hop.code) ?? hop.code;
          const isLast = i === journey.length - 2;

          return (
            <div key={`${from.code}-${hop.code}-${i}`}>
              {/* Flight row */}
              <div
                className="px-4 py-3 border-b"
                style={{ borderColor: "var(--border)" }}
              >
                {/* Route */}
                <div className="flex items-center gap-2 mb-1">
                  <Plane className="w-3 h-3 shrink-0" style={{ color: "var(--primary)" }} />
                  <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
                    {from.code} → {hop.code}
                  </span>
                  <span className="text-xs" style={{ color: "var(--muted-foreground, var(--muted))" }}>
                    {toCity}
                  </span>
                </div>

                {/* Flight details */}
                {hop.leg ? (
                  <p className="text-[11px] ml-5" style={{ color: "var(--muted-foreground, var(--muted))" }}>
                    {airlineName(hop.leg.airline)} {hop.leg.flightNumber}
                    {" · "}
                    {hop.leg.departureTime ? `${hop.leg.departureTime.slice(0, 5)} → ${hop.leg.arriveTime}` : "Times not given"}
                    {hop.leg.dayShift > 0 && (
                      <span style={{ color: "var(--primary)" }}> +1d</span>
                    )}
                    {hop.leg.durationMinutes > 0 && (
                      <> · {formatDuration(hop.leg.durationMinutes)}</>
                    )}
                  </p>
                ) : null}

                {/* Price + optional booking link */}
                <div className="flex items-center gap-3 mt-1 ml-5">
                  {hop.price > 0 && (
                    <p className="text-xs font-semibold" style={{ color: "var(--foreground)" }}>
                      £{hop.price.toLocaleString()}
                    </p>
                  )}
                  {hop.leg?.bookingUrl && (
                    <a
                      href={hop.leg.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-medium underline"
                      style={{ color: "var(--primary)" }}
                    >
                      Book
                    </a>
                  )}
                </div>
              </div>

              {/* Nights in city — between flights, not after the final leg */}
              {!isLast && hop.nights > 0 && (
                <div
                  className="px-4 py-2 flex items-center gap-2 border-b"
                  style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--primary) 4%, transparent)" }}
                >
                  <div
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ background: "var(--primary)" }}
                  />
                  <span className="text-[11px]" style={{ color: "var(--muted-foreground, var(--muted))" }}>
                    {hop.nights} {hop.nights === 1 ? "night" : "nights"} in {toCity}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="p-3 border-t flex gap-2 shrink-0" style={{ borderColor: "var(--border)" }}>
        <button
          type="button"
          onClick={onKeepExploring}
          className="flex-1 h-9 rounded-xl border text-xs font-medium transition-colors"
          style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
        >
          Keep Exploring
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex-1 h-9 rounded-xl text-xs font-medium transition-colors"
          style={{ background: "var(--primary)", color: "var(--primary-foreground, #fff)" }}
        >
          Plan New Route
        </button>
      </div>
    </motion.div>
  );
}
