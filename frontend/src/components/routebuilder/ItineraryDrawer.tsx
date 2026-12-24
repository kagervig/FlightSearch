/**
 * Collapsible timeline of confirmed journey legs.
 * Shows hop-by-hop route with flight details and an undo button to remove the last leg.
 */

"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, ChevronDown, ChevronUp } from "lucide-react";
import type { JourneyHop } from "@/lib/journeyReducer";
import { airlineName } from "@/data/airline-names";

interface ItineraryDrawerProps {
  journey: JourneyHop[];
  onUndo: () => void;
  disableUndo: boolean;
}

export function ItineraryDrawer({ journey, onUndo, disableUndo }: ItineraryDrawerProps) {
  const [isExpanded, setIsExpanded] = useState(() => journey.length <= 4);
  const hopCount = journey.length - 1;

  return (
    <div className="border-b" style={{ borderColor: "var(--border)" }}>
      {/* Header */}
      <div className="px-4 py-2 flex items-center justify-between">
        <button
          type="button"
          className="flex items-center gap-2 flex-1 min-w-0"
          onClick={() => setIsExpanded((v) => !v)}
          aria-expanded={isExpanded}
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Itinerary
          </span>
          {hopCount > 0 && (
            <span
              className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
              style={{ background: "var(--primary-15, color-mix(in srgb, var(--primary) 15%, transparent))", color: "var(--primary)" }}
            >
              {hopCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onUndo}
            disabled={disableUndo}
            className={`flex items-center gap-1 text-xs transition-colors ${
              disableUndo
                ? "text-muted opacity-40 cursor-not-allowed"
                : "text-primary hover:text-primary/80"
            }`}
            aria-label="Undo last leg"
          >
            <RotateCcw className="w-3 h-3" />
            Undo
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            className="text-muted hover:text-foreground transition-colors"
            aria-label={isExpanded ? "Collapse itinerary" : "Expand itinerary"}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible leg list */}
      <AnimatePresence initial={false}>
        {isExpanded && hopCount > 0 && (
          <motion.div
            initial={false}
            animate={{ height: isExpanded ? "auto" : 0, opacity: isExpanded ? 1 : 0 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div className="pb-2">
              {Array.from({ length: hopCount }, (_, idx) => {
                const i = idx + 1;
                const hop = journey[i];
                const from = journey[i - 1];
                const isLast = i === hopCount;
                return (
                  <div key={`${from.code}-${hop.code}-${i}`}>
                    <div className="flex items-start gap-2 px-4 py-1.5">
                      <span
                        className="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0"
                        style={{ background: "var(--primary-15, color-mix(in srgb, var(--primary) 15%, transparent))", color: "var(--primary)" }}
                      >
                        {i}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-medium text-foreground">
                          {from.code} → {hop.code}
                        </span>
                        {hop.leg && (
                          <p className="text-[10px] text-muted mt-0.5 leading-snug">
                            {airlineName(hop.leg.airline)} {hop.leg.flightNumber}
                            {" · "}
                            {hop.leg.departureTime ? `${hop.leg.departureTime.slice(0, 5)} → ${hop.leg.arriveTime}` : "Times not given"}
                            {hop.leg.dayShift > 0 && (
                              <span style={{ color: "var(--primary)" }}> +1d</span>
                            )}
                          </p>
                        )}
                      </div>
                      {hop.price > 0 && (
                        <span className="text-xs text-muted shrink-0">
                          £{hop.price.toLocaleString()}
                        </span>
                      )}
                    </div>

                    {/* Nights in destination city — not shown after the last hop or for 0-night connections */}
                    {!isLast && hop.nights > 0 && (
                      <p className="px-10 pb-1 text-[10px] text-muted">
                        {hop.nights} {hop.nights === 1 ? "night" : "nights"} in{" "}
                        {hop.leg?.cityName ?? hop.code}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
