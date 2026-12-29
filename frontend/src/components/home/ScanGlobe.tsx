"use client";

/** Globe with the best route so far in bold, and the routes being checked against it flickering past. */

import { useEffect, useMemo, useRef } from "react";
import { geoCentroid, geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3";
import { useElementSize } from "@/hooks/useElementSize";
import { useLand } from "@/hooks/useLand";
import { cityOf, getAirport } from "@/lib/airports";

const MARGIN = 10;
const MAX_ZOOM = 2.6;
/** Share of the globe's radius the furthest city should reach. */
const TRIP_FILL = 0.8;
/** How far the globe turns while the routes are checked. */
const TURN_DEGREES = 28;
const LABEL_GAP = 13;
const LABEL_INSET = 6;
const SEA = "#1a6470";
const LAND = "#8fdfd3";
const INK = "#0b2e36";
const LINE = "#ffffff";
const BEST = "#c8321f";

type Point = [number, number];

function toPoint(code: string): Point {
  const { lng, lat } = getAirport(code);
  return [lng, lat];
}

interface ScanGlobeProps {
  /** Airport codes from home back to home. */
  best: string[];
  /** The routes being checked, the latest last. */
  checking: string[][];
  /** From 0 to 1 through the globe's turn. */
  turned: number;
  /** Numbers the stops once the order is settled. */
  isDone: boolean;
  className?: string;
}

export function ScanGlobe({ best, checking, turned, isDone, className }: ScanGlobeProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const land = useLand();

  const cityKey = [...new Set(best)].sort().join(",");
  const view = useMemo(() => {
    const points = cityKey.split(",").map(toPoint);
    const center = geoCentroid({ type: "MultiPoint", coordinates: points });
    const reach = Math.sin(Math.min(Math.PI / 2, Math.max(...points.map((p) => geoDistance(p, center)))));
    return { center, zoom: Math.min(MAX_ZOOM, Math.max(1, TRIP_FILL / reach)) };
  }, [cityKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || width === 0 || height === 0) return;

    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);

    const [lng, lat] = view.center;
    const radius = Math.min(width, height) / 2 - MARGIN;
    const middle: Point = [lng + (1 - turned) * TURN_DEGREES, lat];
    const projection = geoOrthographic()
      .rotate([-middle[0], -middle[1]])
      .scale(radius * view.zoom)
      .translate([width / 2, height / 2]);
    const path = geoPath(projection, ctx);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    function drawRoute(codes: string[], color: string, lineWidth: number) {
      ctx!.beginPath();
      path({ type: "LineString", coordinates: codes.map(toPoint) });
      ctx!.strokeStyle = color;
      ctx!.lineWidth = lineWidth;
      ctx!.stroke();
    }

    ctx.save();
    // Zooming magnifies the map inside a fixed disc, like a porthole
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, radius, 0, 2 * Math.PI);
    ctx.clip();
    ctx.fillStyle = SEA;
    ctx.fill();
    if (land) {
      ctx.beginPath();
      path(land);
      ctx.fillStyle = LAND;
      ctx.fill();
    }
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    path(geoGraticule10());
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
    checking.forEach((codes, i) => {
      ctx.globalAlpha = (i + 1) / checking.length;
      drawRoute(codes, INK, 2);
    });
    ctx.globalAlpha = 1;
    drawRoute(best, LINE, isDone ? 9 : 7);
    drawRoute(best, BEST, isDone ? 5 : 3.5);
    ctx.restore();

    const fontSize = width < 420 ? 13 : 16;
    ctx.font = `700 ${fontSize}px ${getComputedStyle(canvas).fontFamily}`;
    best.slice(0, -1).forEach((code, i) => {
      const point = toPoint(code);
      const xy = projection(point);
      if (!xy || geoDistance(point, middle) > Math.PI / 2) return;
      const [x, y] = xy;
      ctx.beginPath();
      ctx.arc(x, y, i === 0 ? 8 : 6, 0, 2 * Math.PI);
      ctx.fillStyle = i === 0 ? BEST : INK;
      ctx.fill();
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      const label = isDone && i > 0 ? `${i}. ${cityOf(code)}` : cityOf(code);
      // Towards the outside, clear of the routes. Goes by where the city ends up, so no label swaps sides as the globe turns
      const isLeft = Math.sin(((point[0] - lng) * Math.PI) / 180) < 0;
      const labelWidth = ctx.measureText(label).width;
      const labelX = isLeft ? Math.max(LABEL_INSET, x - LABEL_GAP - labelWidth) : Math.min(width - LABEL_INSET - labelWidth, x + LABEL_GAP);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.strokeText(label, labelX, y + fontSize / 3);
      ctx.fillStyle = LINE;
      ctx.fillText(label, labelX, y + fontSize / 3);
    });
  }, [best, checking, turned, isDone, land, width, height, view]);

  return (
    <div ref={ref} className={className}>
      <canvas ref={canvasRef} style={{ width, height }} className="block" />
    </div>
  );
}
