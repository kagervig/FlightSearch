/**
 * Glassmorphic overlay displaying the current journey chain, total cost,
 * and total air time. Positioned absolute top-right inside the map panel.
 */

import type { JourneyHop } from "@/lib/journeyReducer";
import { formatDuration } from "@/lib/utils";

interface MapHUDProps {
  journey: JourneyHop[];
  homeCode: string;
}

export function MapHUD({ journey, homeCode }: MapHUDProps) {
  const hopCount = journey.length - 1;
  if (hopCount <= 0) return null;

  const totalCost = journey.reduce((sum, h) => sum + h.price, 0);
  const totalAirMinutes = journey.reduce((sum, h) => sum + (h.leg?.durationMinutes ?? 0), 0);

  const lastCode = journey.at(-1)!.code;
  const isClosed = lastCode === homeCode && hopCount > 0;

  return (
    <div
      className="absolute top-3 right-3 flex items-center gap-4 px-3 py-2 rounded-xl border backdrop-blur-sm pointer-events-none z-10"
      style={{
        background: "color-mix(in srgb, var(--card) 85%, transparent)",
        borderColor: "var(--border)",
      }}
    >
      {/* Route chain */}
      <div className="flex items-center gap-1 text-xs">
        {journey.map((h, i) => {
          const isLast = i === journey.length - 1;
          const isReturnHome = isLast && isClosed;
          return (
            <span key={`${h.code}-${i}`} className="flex items-center gap-1">
              {i > 0 && (
                <span className="text-muted">→</span>
              )}
              <span
                className={
                  isReturnHome
                    ? "font-semibold text-green-500"
                    : isLast
                    ? "font-semibold text-primary"
                    : "text-foreground"
                }
              >
                {h.code}
              </span>
            </span>
          );
        })}
      </div>

      {/* Total cost */}
      {totalCost > 0 && (
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-wider text-muted">Total</p>
          <p className="text-xs font-semibold text-foreground">£{totalCost.toLocaleString()}</p>
        </div>
      )}

      {/* Air time */}
      {totalAirMinutes > 0 && (
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-wider text-muted">Air Time</p>
          <p className="text-xs font-semibold text-foreground">{formatDuration(totalAirMinutes)}</p>
        </div>
      )}
    </div>
  );
}
