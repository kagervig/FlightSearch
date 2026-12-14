/**
 * Displays all available return-home route options fetched from the backend,
 * allowing the user to pick or hover-preview each before committing.
 */

"use client";

import { motion } from "framer-motion";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { airlineName } from "@/data/airline-names";
import { formatDuration } from "@/lib/utils";
import type { FlyHomeOption } from "@/lib/apiTypes";

interface FlyHomeOptionsProps {
  options: FlyHomeOption[];
  homeCode: string;
  currentCode: string;
  isLoading: boolean;
  noRoute: boolean;
  onSelect: (option: FlyHomeOption) => void;
  onHoverOption: (option: FlyHomeOption | null) => void;
  onBack: () => void;
}

function routeChain(currentCode: string, option: FlyHomeOption, homeCode: string): string {
  const vias = option.legs.slice(0, -1).map((l) => l.destination);
  return [currentCode, ...vias, homeCode].join(" → ");
}

export function FlyHomeOptions({
  options,
  homeCode,
  currentCode,
  isLoading,
  noRoute,
  onSelect,
  onHoverOption,
  onBack,
}: FlyHomeOptionsProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 py-3 border-b shrink-0"
        style={{ borderColor: "var(--border)" }}
      >
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 text-xs text-muted hover:text-foreground transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <span className="text-sm font-semibold text-foreground">
          Fly home to {homeCode}
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {isLoading ? (
          <>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </>
        ) : noRoute ? (
          <div className="flex flex-col items-center gap-3 p-6 text-center">
            <AlertCircle className="w-6 h-6 text-destructive" />
            <p className="text-sm text-muted">
              No route found from {currentCode} to {homeCode}. Try backtracking.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="text-xs border rounded-lg px-3 py-1.5 text-muted hover:text-foreground hover:border-primary transition-colors"
              style={{ borderColor: "var(--border)" }}
            >
              ← Go back
            </button>
          </div>
        ) : (
          options.map((option, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15, delay: index * 0.05 }}
              className="rounded-xl border p-3 cursor-pointer transition-colors hover:border-primary/60"
              style={{ borderColor: "var(--border)", background: "var(--card)" }}
              onMouseEnter={() => onHoverOption(option)}
              onMouseLeave={() => onHoverOption(null)}
              onClick={() => onSelect(option)}
            >
              {/* Top row: badges + price */}
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {option.direct ? (
                    <span
                      className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full"
                      style={{
                        background: "color-mix(in srgb, var(--primary) 15%, transparent)",
                        color: "var(--primary)",
                      }}
                    >
                      Direct
                    </span>
                  ) : (
                    <span
                      className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full"
                      style={{
                        background: "color-mix(in srgb, var(--muted) 20%, transparent)",
                        color: "var(--muted-foreground, var(--foreground))",
                      }}
                    >
                      {option.legs.length - 1}-stop
                    </span>
                  )}
                  {index === 0 && (
                    <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full text-green-600 dark:text-green-400 bg-green-500/15">
                      Cheapest
                    </span>
                  )}
                </div>
                <span className="text-sm font-semibold text-foreground shrink-0">
                  £{option.totalPrice.toLocaleString()}
                </span>
              </div>

              {/* Route chain */}
              <p className="text-xs text-muted mb-1.5">{routeChain(currentCode, option, homeCode)}</p>

              {/* Leg breakdown (multi-stop only) */}
              {!option.direct && option.legs.length > 0 && (
                <div className="flex flex-col gap-0.5 mb-1.5">
                  {option.legs.map((leg, li) => (
                    <p key={li} className="text-xs text-muted">
                      {leg.origin} → {leg.destination}
                      {" · "}
                      {airlineName(leg.airline)} {leg.flightNumber}
                      {" · "}
                      {leg.departureTime.slice(0, 5)}
                    </p>
                  ))}
                </div>
              )}

              {/* Footer: air time */}
              <p className="text-[10px] text-muted">
                {formatDuration(option.totalDurationMinutes)} air time
              </p>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
