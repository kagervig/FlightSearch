"use client";

/** Price against travel time for every order, with the best trade-offs joined by a line. */

import { useElementSize } from "@/components/design/shared/useElementSize";
import { cityOf, formatFare, paretoTrips, type Trip } from "@/lib/sampleRouting";
import { cn, formatDuration } from "@/lib/utils";

const HEIGHT = 270;
const MARGIN = { top: 16, right: 16, bottom: 34, left: 48 };
const TICKS = 4;
const HIT_RADIUS = 12;

interface TradeoffChartProps {
  trips: Trip[];
  selectedId: string;
  onSelect: (id: string) => void;
}

function toScale(values: number[], from: number, to: number) {
  const [min, max] = [Math.min(...values), Math.max(...values)];
  const span = max - min || 1;
  return {
    at: (v: number) => from + ((v - min) / span) * (to - from),
    // Close values round to the same tick, so repeats are dropped
    ticks: [...new Set(Array.from({ length: TICKS }, (_, i) => Math.round(min + (span * i) / (TICKS - 1))))],
  };
}

export function TradeoffChart({ trips, selectedId, onSelect }: TradeoffChartProps) {
  const { ref, width } = useElementSize<HTMLDivElement>();
  const x = toScale(trips.map((t) => t.minutes), MARGIN.left + 10, width - MARGIN.right - 10);
  const y = toScale(trips.map((t) => t.price), HEIGHT - MARGIN.bottom - 10, MARGIN.top);
  const frontier = paretoTrips(trips);
  const frontierIds = new Set(frontier.map((t) => t.id));

  return (
    <div ref={ref} className="design-display" style={{ height: HEIGHT }}>
      {width > 0 && (
        // The table offers the same selection by keyboard, so the dots stay out of the tab order
        <svg width={width} height={HEIGHT} role="img" aria-label="Total fare against total travel time for each order">
          {y.ticks.map((t) => (
            <g key={t}>
              <path d={`M${MARGIN.left} ${y.at(t)}H${width}`} stroke="var(--d-line)" />
              <text x={0} y={y.at(t) + 5} fill="var(--d-soft)" className="text-base">{formatFare(t)}</text>
            </g>
          ))}
          {x.ticks.map((t) => (
            <text key={t} x={x.at(t)} y={HEIGHT - 6} textAnchor="middle" fill="var(--d-soft)" className="text-base">
              {Math.round(t / 60)}h
            </text>
          ))}
          <polyline
            points={frontier.map((t) => `${x.at(t.minutes)},${y.at(t.price)}`).join(" ")}
            fill="none"
            stroke="var(--d-ink)"
            strokeWidth={2}
          />
          {trips.map((t) => {
            const isSelected = t.id === selectedId;
            const isFrontier = frontierIds.has(t.id);
            return (
              <g key={t.id} onClick={() => onSelect(t.id)} className="group cursor-pointer">
                <title>{`${formatFare(t.price)}, ${formatDuration(t.minutes)}: ${t.stops.map((s) => cityOf(s.code)).join(", ")}`}</title>
                <circle cx={x.at(t.minutes)} cy={y.at(t.price)} r={HIT_RADIUS} fill="transparent" />
                <circle
                  cx={x.at(t.minutes)}
                  cy={y.at(t.price)}
                  r={isSelected ? 10 : 6}
                  fill={isSelected ? "var(--d-mark)" : isFrontier ? "var(--d-ink)" : "var(--d-panel)"}
                  stroke="var(--d-ink)"
                  strokeWidth={isSelected ? 4 : 1.5}
                  className={cn(!isSelected && "group-hover:stroke-[4]")}
                />
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
