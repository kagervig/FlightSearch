"use client";

/** Canvas globe showing the order being checked, over a faint trace of every flight considered. Drag to turn it. */

import { useEffect, useMemo, useRef, useState } from "react";
import { geoCentroid, geoDistance, geoGraticule10, geoOrthographic, geoPath, type GeoProjection } from "d3";
import { useIsNight } from "@/components/design/shared/DesignShell";
import { useElementSize } from "@/components/design/shared/useElementSize";
import { useLand } from "@/components/design/shared/useLand";
import { cityOf, getAirport, type Trip } from "@/lib/sampleRouting";

const DRAG_DEGREES_PER_PIXEL = 0.3;
const MAX_TILT = 80;
const SPHERE_MARGIN = 6;
const MIN_ZOOM = 1;
const MAX_ZOOM = 2.6;
/** Share of the globe's radius the trip should reach before zooming stops. */
const TRIP_FILL = 0.62;
const LABEL_FONT_PX = 17;

interface OrderGlobeProps {
  trip: Trip;
  /** Drawn heavier once the search has finished. */
  isFinal: boolean;
  className?: string;
}

type Point = [number, number];

function toPoint(code: string): Point {
  const { lng, lat } = getAirport(code);
  return [lng, lat];
}

function drawLabels(ctx: CanvasRenderingContext2D, projection: GeoProjection, codes: string[], fill: string, halo: string) {
  const [centerLng, centerLat] = projection.rotate().map((d) => -d);
  ctx.lineJoin = "round";
  codes.forEach((code) => {
    const point = toPoint(code);
    const isFarSide = geoDistance(point, [centerLng, centerLat]) > Math.PI / 2;
    const xy = projection(point);
    if (isFarSide || !xy) return;
    ctx.beginPath();
    ctx.arc(xy[0], xy[1], 5, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = halo;
    ctx.strokeText(cityOf(code), xy[0] + 10, xy[1] - 8);
    ctx.fillText(cityOf(code), xy[0] + 10, xy[1] - 8);
  });
}

export function OrderGlobe({ trip, isFinal, className }: OrderGlobeProps) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const land = useLand();
  const isNight = useIsNight();

  const cityKey = [...new Set(trip.codes)].sort().join(",");
  const view = useMemo(() => {
    const points = cityKey.split(",").map(toPoint);
    const center = geoCentroid({ type: "MultiPoint", coordinates: points });
    const reach = Math.sin(Math.min(Math.PI / 2, Math.max(...points.map((p) => geoDistance(p, center)))));
    return { center, zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, TRIP_FILL / reach)) };
  }, [cityKey]);

  // The drag offset belongs to one set of cities; a new set starts centred again
  const [drag, setDrag] = useState({ cityKey, lng: 0, lat: 0 });
  const offset = drag.cityKey === cityKey ? drag : { lng: 0, lat: 0 };

  function handlePointerMove(e: React.PointerEvent) {
    if (e.buttons !== 1) return;
    const speed = DRAG_DEGREES_PER_PIXEL / view.zoom;
    setDrag({ cityKey, lng: offset.lng + e.movementX * speed, lat: offset.lat - e.movementY * speed });
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || width === 0) return;

    const css = getComputedStyle(canvas);
    const token = (name: string) => css.getPropertyValue(name).trim();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);

    const [lng, lat] = view.center;
    const radius = Math.min(width, height) / 2 - SPHERE_MARGIN;
    const tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, -lat + offset.lat));
    const projection = geoOrthographic()
      .rotate([-lng + offset.lng, tilt])
      .scale(radius * view.zoom)
      .translate([width / 2, height / 2]);
    const path = geoPath(projection, ctx);

    // Zooming magnifies the map inside a fixed disc, like a porthole
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, radius, 0, 2 * Math.PI);
    ctx.clip();
    ctx.fillStyle = token("--d-sphere");
    ctx.fill();

    if (land) {
      ctx.beginPath();
      path(land);
      ctx.fillStyle = token("--d-land");
      ctx.fill();
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#ffffff";
    ctx.globalAlpha = 0.1;
    ctx.beginPath();
    path(geoGraticule10());
    ctx.stroke();

    const codes = cityKey.split(",");
    ctx.globalAlpha = 0.28;
    codes.forEach((from, i) =>
      codes.slice(i + 1).forEach((to) => {
        ctx.beginPath();
        path({ type: "LineString", coordinates: [toPoint(from), toPoint(to)] });
        ctx.stroke();
      })
    );

    ctx.globalAlpha = 1;
    ctx.lineWidth = isFinal ? 6 : 3;
    ctx.lineJoin = "round";
    ctx.beginPath();
    path({ type: "LineString", coordinates: trip.codes.map(toPoint) });
    ctx.stroke();

    ctx.font = `600 ${LABEL_FONT_PX}px ${css.fontFamily}`;
    drawLabels(ctx, projection, codes, "#ffffff", token("--d-sphere"));
  }, [trip, isFinal, isNight, land, width, height, view, cityKey, offset.lng, offset.lat]);

  return (
    <div ref={ref} className={className}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Globe showing ${trip.codes.map(cityOf).join(" to ")}`}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={handlePointerMove}
        style={{ width, height }}
        className="cursor-grab touch-pan-y active:cursor-grabbing"
      />
    </div>
  );
}
