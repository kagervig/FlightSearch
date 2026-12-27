"use client";

/** Flat map cropped to one trip, in the site's colors. */

import { useMemo } from "react";
import { geoNaturalEarth1, geoPath } from "d3";
import { useElementSize } from "@/hooks/useElementSize";
import { useLand } from "@/hooks/useLand";
import { cityOf, getAirport } from "@/lib/airports";

const PADDING = { x: 70, y: 48 };
const LABEL_GAP = 12;
/** Closer than this, the low-detail coastlines turn into blocks. */
const MAX_SCALE = 1600;

function toPoint(code: string): [number, number] {
  const { lng, lat } = getAirport(code);
  return [lng, lat];
}

interface RouteSketchProps {
  /** Where the trip goes, starting and ending at home. */
  codes: string[];
  /** Numbers the stops; turn off while orders are changing quickly. */
  isNumbered?: boolean;
  /** Cities reached without flying; the line to each is dashed. */
  overlandTo?: string[];
  className?: string;
}

export function RouteSketch({ codes, isNumbered = true, overlandTo = [], className }: RouteSketchProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  const land = useLand();

  // Sorted, so checking another order of the same cities doesn't redraw the land
  const cityKey = [...codes].sort().join(",");
  const base = useMemo(() => {
    if (width === 0 || height === 0) return null;
    const points = cityKey.split(",").map(toPoint);
    const meanLng = points.reduce((sum, [lng]) => sum + lng, 0) / points.length;
    const projection = geoNaturalEarth1()
      // Centring on the trip keeps the map edge away from Pacific crossings
      .rotate([-meanLng, 0])
      .fitExtent(
        [[PADDING.x, PADDING.y], [width - PADDING.x, height - PADDING.y]],
        { type: "MultiPoint", coordinates: points }
      )
      .clipExtent([[0, 0], [width, height]]);
    const zoomOut = Math.min(1, MAX_SCALE / projection.scale());
    const [x, y] = projection.translate();
    projection
      .scale(projection.scale() * zoomOut)
      .translate([width / 2 + (x - width / 2) * zoomOut, height / 2 + (y - height / 2) * zoomOut]);
    const path = geoPath(projection);
    return { projection, path, landPath: land ? path(land) : null };
  }, [cityKey, land, width, height]);

  const cities = codes.slice(0, -1).map((code) => {
    const [x, y] = base?.projection(toPoint(code)) ?? [0, 0];
    return { code, x, y, isRight: x < width / 2 };
  });

  const legs = codes.slice(1).map((to, i) => ({ to, line: [toPoint(codes[i]), toPoint(to)] }));
  const lines = [
    { dash: undefined, legs: legs.filter((leg) => !overlandTo.includes(leg.to)) },
    { dash: "2 9", legs: legs.filter((leg) => overlandTo.includes(leg.to)) },
  ];

  return (
    <div ref={ref} className={className}>
      {base && (
        <svg width={width} height={height} role="img" aria-label={`Map: ${codes.map(cityOf).join(" to ")}`}>
          {base.landPath && <path d={base.landPath} fill="var(--d-mark)" />}
          {lines.map(({ dash, legs }) => (
            <path
              key={dash ?? "flights"}
              d={base.path({ type: "MultiLineString", coordinates: legs.map((leg) => leg.line) }) ?? ""}
              fill="none"
              stroke="var(--d-action)"
              strokeWidth={3}
              strokeDasharray={dash}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {cities.map(({ code, x, y, isRight }, i) => (
            <g key={code}>
              <circle cx={x} cy={y} r={i === 0 ? 8 : 6} fill="var(--d-ink)" />
              <text
                x={isRight ? x + LABEL_GAP : x - LABEL_GAP}
                y={y + 5}
                textAnchor={isRight ? "start" : "end"}
                fill="var(--d-ink)"
                stroke="var(--d-panel)"
                strokeWidth={4}
                paintOrder="stroke"
                className="text-base font-semibold"
              >
                {i === 0 || !isNumbered ? cityOf(code) : `${i}. ${cityOf(code)}`}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
