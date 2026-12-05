/**
 * Shown when the journey is closed (round trip or one-way confirmed).
 * Displays a stats summary and lets the user keep exploring or start fresh.
 */

"use client";

import { motion } from "framer-motion";
import type { JourneyHop } from "@/lib/journeyReducer";
import { formatDuration } from "@/lib/utils";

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
  const cumulativeDistanceKm = journey.reduce((sum, h) => sum + (h.distanceKm ?? 0), 0);
  // Count visited cities: hops after home, excluding the closing return leg
  const cityCount = journey.length - 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="p-4 flex flex-col gap-4"
    >
      {/* Header */}
      <div className="flex flex-col gap-1.5">
        <span
          className="self-start text-xs font-semibold px-2.5 py-0.5 rounded-full"
          style={{
            background: "color-mix(in srgb, var(--color-green-500, #22c55e) 15%, transparent)",
            color: "var(--color-green-600, #16a34a)",
          }}
        >
          Itinerary Locked
        </span>
        <h2 className="text-lg font-semibold" style={{ color: "var(--foreground)" }}>
          Your trip is ready
        </h2>
      </div>

      {/* Stats grid */}
      <div
        className="grid grid-cols-2 gap-x-4 gap-y-3 p-3 rounded-xl border"
        style={{ background: "var(--card)", borderColor: "var(--border)" }}
      >
        {[
          ["Total fare", `£${totalFare.toLocaleString()}`],
          ["Air time", totalAirMinutes > 0 ? formatDuration(totalAirMinutes) : "—"],
          ["Cities", String(cityCount)],
          ["Distance", cumulativeDistanceKm > 0 ? `${cumulativeDistanceKm.toLocaleString()} km` : "—"],
        ].map(([label, value]) => (
          <div key={label}>
            <p
              className="text-[10px] font-semibold uppercase tracking-wider mb-0.5"
              style={{ color: "var(--muted-foreground, var(--muted))" }}
            >
              {label}
            </p>
            <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Leg list */}
      <div className="flex flex-col">
        {journey.slice(1).map((hop, i) => {
          const from = journey[i];
          const toCity = hop.leg?.cityName ?? cityByCode.get(hop.code);
          return (
            <div
              key={`${from.code}-${hop.code}-${i}`}
              className="flex items-center justify-between py-2 border-b text-sm"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="min-w-0">
                <span className="font-medium" style={{ color: "var(--foreground)" }}>
                  {from.code} → {hop.code}
                </span>
                {toCity && (
                  <span className="ml-1.5 text-xs" style={{ color: "var(--muted-foreground, var(--muted))" }}>
                    {toCity}
                  </span>
                )}
              </div>
              <span className="shrink-0 font-semibold ml-3" style={{ color: "var(--foreground)" }}>
                {hop.price > 0 ? `£${hop.price.toLocaleString()}` : "—"}
              </span>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onKeepExploring}
          className="flex-1 h-10 rounded-xl border text-sm font-medium transition-colors"
          style={{
            borderColor: "var(--border)",
            color: "var(--foreground)",
          }}
        >
          Keep Exploring
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex-1 h-10 rounded-xl text-sm font-medium transition-colors"
          style={{
            background: "var(--primary)",
            color: "var(--primary-foreground, #fff)",
          }}
        >
          Plan New Route
        </button>
      </div>
    </motion.div>
  );
}
