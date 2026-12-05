"use client";

/**
 * Visualises a multi-city flight journey as animated great-circle arcs on a world map.
 * Uses D3's geoNaturalEarth1 projection and TopoJSON world topology data from CDN.
 * Supports scroll-to-zoom and drag-to-pan. Defaults to a view fitted around the route.
 */

import { useEffect, useRef, useState, useId, useCallback } from "react";
import { RotateCcw } from "lucide-react";
import type { ZoomBehavior, ZoomTransform } from "d3";

interface AirportCoord {
  code: string;
  lat: number;
  lng: number;
}

interface RouteMapProps {
  /** Ordered airport codes for the journey, e.g. ["LHR", "DXB", "JFK", "LHR"] */
  journey: string[];
  /** Coordinates for each airport code referenced in journey */
  airports: AirportCoord[];
  /** Override the auto-calculated SVG height (default: containerWidth × 0.46) */
  mapHeight?: number;
  /** Show the "The CityHopper Way" heading above the map (default: false) */
  showHeading?: boolean;
  /** Disable zoom/pan and hide the reset button — for use as a static thumbnail (default: true) */
  interactive?: boolean;
  /**
   * Airport codes to draw as faint spider arcs from the last journey point.
   * Used by the route builder to preview available next hops.
   */
  spiderDestinations?: string[];
  /** Destination code to highlight (from external hover, e.g. the flight list) */
  hoveredDestination?: string | null;
  /** Called when the user hovers or un-hovers a spider arc on the map */
  onSpiderHover?: (code: string | null) => void;
}

// Map drawing constants — centralised so zoom handler and draw path stay in sync
const FLIGHT_PATH_STROKE_WIDTH = 2.5;
const SPIDER_STROKE_WIDTH = FLIGHT_PATH_STROKE_WIDTH;
const COUNTRY_BORDER_STROKE_WIDTH = 0.4;
const MARKER_RADIUS = 4.5;
const MARKER_STROKE_WIDTH = 1.5;

// Airport label tile layout
const FONT_SIZE = 10;
const TILE_PAD_X = 5;
const TILE_PAD_Y = 2;
const TILE_CORNER = 4;
const TILE_OFFSET_X = 10;
const TILE_OFFSET_Y = -7;

// Module-level cache so world data is fetched only once per page session
let worldDataCache: unknown = null;

async function getWorldData(): Promise<unknown> {
  if (worldDataCache) return worldDataCache;
  const res = await fetch(
    "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"
  );
  worldDataCache = await res.json();
  return worldDataCache;
}

export function RouteMap({
  journey,
  airports,
  mapHeight,
  showHeading = false,
  interactive = true,
  spiderDestinations,
  hoveredDestination,
  onSpiderHover,
}: RouteMapProps) {
  const uid = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const initialTransformRef = useRef<ZoomTransform | null>(null);
  // Cached d3 module reference so the reset handler doesn't need a dynamic import
  const d3Ref = useRef<typeof import("d3") | null>(null);
  // Tracks the journey key that has already been animated so that re-draws
  // triggered by reference-unstable props (new array on every render) don't
  // replay the animation; a genuinely different journey resets the key.
  const hasAnimated = useRef<string | null>(null);
  // Tracks the currently hovered destination without triggering a full map redraw
  const hoveredDestRef = useRef<string | null>(null);

  // Sets spider arc opacity: full for the hovered arc, dimmed for all others
  const applyHighlight = useCallback((hovered: string | null) => {
    if (!svgRef.current || !d3Ref.current) return;
    const d3 = d3Ref.current;
    d3.select(svgRef.current)
      .selectAll<SVGPathElement, unknown>(".spider-path")
      .transition("spider-opacity")
      .duration(80)
      .attr("stroke-opacity", function() {
        const dest = (this as SVGPathElement).getAttribute("data-dest");
        if (!hovered) return 1;
        return dest === hovered ? 1 : 0.15;
      });
  }, []);

  // Sync external hover state (list → map) without triggering a draw effect re-run
  useEffect(() => {
    hoveredDestRef.current = hoveredDestination ?? null;
    applyHighlight(hoveredDestination ?? null);
  }, [hoveredDestination, applyHighlight]);

  // Keep containerWidth in sync with the parent container's actual width.
  // Static maps read clientWidth once after mount — no observer needed and no
  // risk of a second ResizeObserver fire (caused by the SVG setting its own
  // height) triggering a duplicate draw and replaying the animation.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (!interactive) {
      setContainerWidth(el.clientWidth);
      return;
    }

    const obs = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setContainerWidth(Math.floor(w));
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [interactive]);

  useEffect(() => {
    if (!svgRef.current || containerWidth === 0) return;

    let cancelled = false;

    async function draw() {
      const [d3, { feature }, worldData] = await Promise.all([
        import("d3"),
        import("topojson-client"),
        getWorldData(),
      ]);

      if (cancelled || !svgRef.current) return;

      d3Ref.current = d3;

      const journeyKey = journey.join(",");
      const prevKey = hasAnimated.current ?? "";
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // When journey shrinks to a single airport (RESET), clear animation state so
      // the map resets without playing extension animations.
      if (prevKey.includes(",") && !journeyKey.includes(",")) {
        hasAnimated.current = null;
        initialTransformRef.current = null;
      }

      const effectivePrevKey = hasAnimated.current ?? "";
      const changed = journeyKey !== effectivePrevKey;
      // Only animate new legs: if the new key is a strict extension of the previous one,
      // skip legs that already animated.
      const isExtension = changed && effectivePrevKey !== "" && journeyKey.startsWith(effectivePrevKey + ",");
      const firstNewLeg = isExtension ? Math.max(0, effectivePrevKey.split(",").length - 1) : 0;
      const shouldAnimate = changed && !prefersReducedMotion;
      // Mark before any async work so a concurrent re-run skips the animation
      if (changed) hasAnimated.current = journeyKey;

      // Fade out existing spider arcs before redrawing when the journey is growing
      if (isExtension && svgRef.current) {
        const hasSpiders = d3.select(svgRef.current).selectAll(".spider-path").size() > 0;
        if (hasSpiders) {
          await new Promise<void>(resolve => {
            d3.select(svgRef.current!)
              .selectAll<SVGPathElement, unknown>(".spider-path")
              .transition()
              .duration(200)
              .attr("stroke-opacity", 0);
            setTimeout(resolve, 220);
          });
          if (cancelled) return;
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const world = worldData as any;
      const width = containerWidth;
      const height = mapHeight ?? Math.round(width * 0.46);

      const svg = d3.select(svgRef.current);
      svg.selectAll("*").remove();
      svg.attr("width", width).attr("height", height);

      // Gradient lives outside the content group so it isn't affected by the zoom transform
      const gradientId = `route-gradient-${uid}`;
      const defs = svg.append("defs");
      const grad = defs
        .append("linearGradient")
        .attr("id", gradientId)
        .attr("x1", "0%")
        .attr("y1", "0%")
        .attr("x2", "100%")
        .attr("y2", "0%");
      grad.append("stop").attr("offset", "0%").attr("stop-color", "#3b82f6");
      grad.append("stop").attr("offset", "100%").attr("stop-color", "#8b5cf6");

      // Marching-dashes animation for spider preview arcs; respects reduced-motion preference
      defs.append("style").text(
        "@keyframes dashFlow { to { stroke-dashoffset: -24; } }" +
        "@media (prefers-reduced-motion: no-preference) {" +
        " .preview-arc-path { animation: dashFlow 0.6s linear infinite; }" +
        "}"
      );

      // All drawable content goes in this group — the zoom transform is applied here
      const g = svg.append("g");

      const airportLookup = new Map(airports.map((a) => [a.code, a]));

      // Rotate the projection so its centre sits on the journey's mean longitude.
      // This moves the antimeridian (±180°) away from the route, preventing D3
      // from clipping Pacific-crossing legs into two disconnected segments.
      const journeyLons = [...new Set(journey)]
        .map((code) => airportLookup.get(code))
        .filter(Boolean)
        .map((a) => a!.lng);
      const meanLon =
        journeyLons.length > 0
          ? journeyLons.reduce((s, l) => s + l, 0) / journeyLons.length
          : 0;

      const projection = d3
        .geoNaturalEarth1()
        .rotate([-meanLon, 0])
        .scale(width / 6.28)
        .translate([width / 2, height / 2]);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pathGen = d3.geoPath().projection(projection) as any;

      // Country polygons — colours adapt to theme so borders are visible in both modes
      const isDarkMode = document.documentElement.classList.contains("dark");
      const countryFill = isDarkMode ? "#1e293b" : "#dde3ea";
      const countryStroke = isDarkMode ? "#334155" : "#94a3b8";

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const countries = feature(world, world.objects.countries) as any;
      g.append("g")
        .selectAll("path")
        .data(countries.features.filter((d: any) => d.id !== "010"))
        .join("path")
        .attr("class", "country-border")
        .attr("d", pathGen)
        .attr("fill", countryFill)
        .attr("stroke", countryStroke)
        .attr("stroke-width", COUNTRY_BORDER_STROKE_WIDTH);

      // Spider arcs — red preview lines from the current airport to each available next hop.
      // Drawn under the journey arcs so they don't obscure confirmed legs.
      const currentAirport = airportLookup.get(journey[journey.length - 1]);

      // Delay spider appearance until after any new arc animation finishes
      const numNewLegs = journey.length >= 2 && shouldAnimate
        ? journey.length - 1 - firstNewLeg
        : 0;
      const spiderDelay = numNewLegs > 0 ? (numNewLegs - 1) * 240 + 900 : 0;

      if (spiderDestinations && spiderDestinations.length > 0 && currentAirport) {
        for (const destCode of spiderDestinations) {
          const dest = airportLookup.get(destCode);
          if (!dest) continue;
          const lineFeature = {
            type: "LineString" as const,
            coordinates: [
              [currentAirport.lng, currentAirport.lat],
              [dest.lng, dest.lat],
            ],
          };
          const spiderPath = g.append("path")
            .attr("class", "spider-path preview-arc-path")
            .attr("data-dest", destCode)
            .datum(lineFeature)
            .attr("d", pathGen)
            .attr("fill", "none")
            .attr("stroke", "#ef4444")
            .attr("stroke-width", SPIDER_STROKE_WIDTH)
            .attr("stroke-dasharray", "6 6")
            .attr("stroke-opacity", 0)
            .attr("stroke-linecap", "round")
            .attr("cursor", "pointer");

          spiderPath
            .on("mouseenter", (event: MouseEvent) => {
              const [tx, ty] = d3.pointer(event, svgRef.current!);
              const tt = d3.select(svgRef.current!).select<SVGGElement>(".spider-tooltip");
              tt.attr("display", null).attr("transform", `translate(${tx},${ty - 22})`);
              tt.select(".tooltip-text").text(destCode);
              const textNode = tt.select<SVGTextElement>(".tooltip-text").node();
              if (textNode) {
                tt.select(".tooltip-bg").attr("width", textNode.getBBox().width + 10);
              }
              onSpiderHover?.(destCode);
              applyHighlight(destCode);
            })
            .on("mousemove", (event: MouseEvent) => {
              const [tx, ty] = d3.pointer(event, svgRef.current!);
              d3.select(svgRef.current!).select(".spider-tooltip")
                .attr("transform", `translate(${tx},${ty - 22})`);
            })
            .on("mouseleave", () => {
              d3.select(svgRef.current!).select(".spider-tooltip").attr("display", "none");
              onSpiderHover?.(null);
              applyHighlight(null);
            });

          spiderPath.transition("spider-opacity")
            .delay(spiderDelay)
            .duration(300)
            .attr("stroke-opacity", 1);
        }
      }

      // Great-circle arc per leg — classed so the zoom handler can select them
      if (journey.length >= 2) {
        for (let i = 0; i < journey.length - 1; i++) {
          const from = airportLookup.get(journey[i]);
          const to = airportLookup.get(journey[i + 1]);
          if (!from || !to) continue;

          const lineFeature = {
            type: "LineString" as const,
            coordinates: [
              [from.lng, from.lat],
              [to.lng, to.lat],
            ],
          };

          const pathEl = g
            .append("path")
            .attr("class", "flight-path")
            .datum(lineFeature)
            .attr("d", pathGen)
            .attr("fill", "none")
            .attr("stroke", `url(#${gradientId})`)
            .attr("stroke-width", FLIGHT_PATH_STROKE_WIDTH)
            .attr("stroke-linecap", "round");

          const totalLength = (pathEl.node() as SVGPathElement).getTotalLength();
          pathEl
            .attr("stroke-dasharray", totalLength)
            // Only hide legs that are about to animate in; already-drawn legs start visible
            .attr("stroke-dashoffset", shouldAnimate && i >= firstNewLeg ? totalLength : 0);

          if (shouldAnimate && i >= firstNewLeg) {
            pathEl
              .transition()
              .duration(900)
              .delay((i - firstNewLeg) * 240)
              .ease(d3.easeCubicOut)
              .attr("stroke-dashoffset", 0);
          }

          // Numbered midpoint badge for each leg
          const mid = (pathEl.node() as SVGPathElement).getPointAtLength(totalLength / 2);
          const badge = g.append("g")
            .attr("class", "arc-badge-group")
            .attr("data-mid", `${mid.x},${mid.y}`)
            .attr("transform", `translate(${mid.x}, ${mid.y})`);
          badge.append("circle")
            .attr("r", 8)
            .attr("fill", "#3b82f6")
            .attr("stroke", "white")
            .attr("stroke-width", 1.5);
          badge.append("text")
            .attr("text-anchor", "middle")
            .attr("dominant-baseline", "central")
            .attr("font-size", 7)
            .attr("font-weight", "700")
            .attr("font-family", "system-ui, sans-serif")
            .attr("fill", "white")
            .text(String(i + 1));
        }
      }

      // Build deduplicated airport positions for markers
      type MarkerDatum = { code: string; x: number; y: number; ox: number; oy: number };
      const markerData: MarkerDatum[] = [];
      const seen = new Set<string>();
      journey.forEach((code) => {
        if (seen.has(code)) return;
        seen.add(code);
        const airport = airportLookup.get(code);
        if (!airport) return;
        const projected = projection([airport.lng, airport.lat]);
        if (!projected) return;
        markerData.push({ code, x: projected[0], y: projected[1], ox: 10, oy: -7 });
      });

      // Markers use data binding so the zoom handler can update positions
      const markerGroups = g
        .selectAll<SVGGElement, MarkerDatum>(".airport-marker-group")
        .data(markerData)
        .join("g")
        .attr("class", "airport-marker-group");

      markerGroups.append("circle")
        .attr("class", "airport-marker")
        .attr("cx", (d) => d.x)
        .attr("cy", (d) => d.y)
        .attr("r", MARKER_RADIUS)
        .attr("fill", "#3b82f6")
        .attr("stroke", "white")
        .attr("stroke-width", MARKER_STROKE_WIDTH);

      if (interactive) {
        const homeCode = journey[0];

        const isDark = document.documentElement.classList.contains("dark");
        const tileBg = isDark ? "hsl(224 68% 14%)" : "#ffffff";
        const tileFg = isDark ? "hsl(210 20% 90%)" : "#1e293b";
        const tileBorder = isDark ? "hsl(220 50% 30%)" : "#cbd5e1";

        // Each label tile is a group (rect + text) that gets scale(1/k) on zoom
        // so the tile stays visually constant size regardless of zoom level
        const labelTiles = markerGroups.append("g")
          .attr("class", "airport-label-group")
          .attr("transform", (d) => `translate(${d.x + d.ox}, ${d.y + d.oy})`);

        labelTiles.append("rect")
          .attr("class", "airport-label-bg")
          .attr("rx", TILE_CORNER)
          .attr("fill", tileBg)
          .attr("stroke", tileBorder)
          .attr("stroke-width", 0.8);

        let stopNum = 1;
        labelTiles.append("text")
          .attr("class", "airport-label")
          .attr("x", TILE_PAD_X)
          .attr("y", FONT_SIZE + TILE_PAD_Y - 1)
          .attr("font-size", FONT_SIZE)
          .attr("font-weight", "600")
          .attr("font-family", "system-ui, sans-serif")
          .attr("fill", tileFg)
          .text((d) => {
            const stopLabel = d.code === homeCode ? "Home" : String(stopNum++);
            return `${stopLabel} · ${d.code}`;
          });

        // Size rects and pick the candidate offset with least overlap for each label (greedy)
        const labelH = FONT_SIZE + TILE_PAD_Y * 2;
        type Rect = { x: number; y: number; w: number; h: number };
        const placedRects: Rect[] = [];

        const overlapArea = (a: Rect, b: Rect) => {
          const dx = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
          const dy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
          return dx * dy;
        };

        markerGroups.each(function(d) {
          const grp = d3.select(this);
          const textEl = grp.select<SVGTextElement>(".airport-label").node()!;
          const labelW = textEl.getBBox().width + TILE_PAD_X * 2;

          grp.select(".airport-label-bg").attr("width", labelW).attr("height", labelH);

          // Six candidate positions: right-above, right-below, left-above, left-below, right-mid, left-mid
          const candidates = [
            { ox: TILE_OFFSET_X, oy: TILE_OFFSET_Y },
            { ox: TILE_OFFSET_X, oy: 8 },
            { ox: -labelW - TILE_OFFSET_X, oy: TILE_OFFSET_Y },
            { ox: -labelW - TILE_OFFSET_X, oy: 8 },
            { ox: TILE_OFFSET_X, oy: -labelH / 2 },
            { ox: -labelW - TILE_OFFSET_X, oy: -labelH / 2 },
          ];

          let bestOx = TILE_OFFSET_X;
          let bestOy = TILE_OFFSET_Y;
          let minOverlap = Infinity;

          for (const c of candidates) {
            const rect: Rect = { x: d.x + c.ox, y: d.y + c.oy, w: labelW, h: labelH };
            const total = placedRects.reduce((sum, p) => sum + overlapArea(rect, p), 0);
            if (total < minOverlap) {
              minOverlap = total;
              bestOx = c.ox;
              bestOy = c.oy;
            }
          }

          d.ox = bestOx;
          d.oy = bestOy;
          placedRects.push({ x: d.x + bestOx, y: d.y + bestOy, w: labelW, h: labelH });

          grp.select<SVGGElement>(".airport-label-group")
            .attr("transform", `translate(${d.x + bestOx}, ${d.y + bestOy})`);
        });
      }

      // Compute initial transform to fit the route's bounding box with padding
      const uniqueCodes = [...new Set(journey)];
      const projectedCoords = uniqueCodes
        .map((code) => airportLookup.get(code))
        .filter(Boolean)
        .map((a) => projection([a!.lng, a!.lat]))
        .filter(Boolean) as [number, number][];

      let initialTransform = d3.zoomIdentity;

      if (projectedCoords.length >= 2) {
        const xs = projectedCoords.map((c) => c[0]);
        const ys = projectedCoords.map((c) => c[1]);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);
        const routeW = maxX - minX;
        const routeH = maxY - minY;

        const padding = Math.min(80, width * 0.12);
        const scale = Math.min(
          routeW > 0 ? (width - 2 * padding) / routeW : 8,
          routeH > 0 ? (height - 2 * padding) / routeH : 8,
          10 // cap so very short routes don't zoom in absurdly
        );

        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        initialTransform = d3.zoomIdentity
          .translate(width / 2 - scale * cx, height / 2 - scale * cy)
          .scale(scale);
      } else if (projectedCoords.length === 1) {
        // Single airport (home selected, no hops yet): pan to it with a moderate zoom
        const [px, py] = projectedCoords[0];
        const scale = 2.5;
        initialTransform = d3.zoomIdentity
          .translate(width / 2 - scale * px, height / 2 - scale * py)
          .scale(scale);
      }

      if (interactive) {
        // Zoom behaviour — transforms the content group and inverse-scales
        // strokes/markers/labels so they stay visually constant size
        const zoom = d3.zoom<SVGSVGElement, unknown>()
          .scaleExtent([Math.min(0.1, initialTransform.k * 0.8), 15])
          .on("zoom", (event) => {
            const { transform } = event;
            g.attr("transform", transform);
            const k = transform.k;

            g.selectAll<SVGPathElement, unknown>(".flight-path")
              .attr("stroke-width", FLIGHT_PATH_STROKE_WIDTH / k);

            g.selectAll<SVGPathElement, unknown>(".spider-path")
              .attr("stroke-width", SPIDER_STROKE_WIDTH / k);

            g.selectAll<SVGCircleElement, MarkerDatum>(".airport-marker")
              .attr("r", MARKER_RADIUS / k)
              .attr("stroke-width", MARKER_STROKE_WIDTH / k);

            g.selectAll<SVGGElement, MarkerDatum>(".airport-label-group")
              .attr("transform", (d) =>
                `translate(${d.x + d.ox / k}, ${d.y + d.oy / k}) scale(${1 / k})`
              );

            g.selectAll<SVGGElement, unknown>(".arc-badge-group")
              .attr("transform", function() {
                const raw = (this as SVGGElement).getAttribute("data-mid") ?? "0,0";
                const [mx, my] = raw.split(",").map(Number);
                return `translate(${mx}, ${my}) scale(${1 / k})`;
              });
          });

        svg.call(zoom);

        // Animate pan/zoom when reframing an existing journey; jump on first draw
        if (initialTransformRef.current) {
          svg.transition().duration(600).ease(d3.easeCubicInOut)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .call(zoom.transform as any, initialTransform);
        } else {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          svg.call(zoom.transform as any, initialTransform);
        }

        zoomRef.current = zoom;
        initialTransformRef.current = initialTransform;

        // Tooltip group — appended last so it renders above all map content
        const isDark = document.documentElement.classList.contains("dark");
        const tooltipGrp = svg.append("g")
          .attr("class", "spider-tooltip")
          .attr("display", "none")
          .attr("pointer-events", "none");
        tooltipGrp.append("rect")
          .attr("class", "tooltip-bg")
          .attr("rx", 4)
          .attr("fill", isDark ? "#0f172a" : "white")
          .attr("stroke", "#ef4444")
          .attr("stroke-width", 0.8)
          .attr("x", -5).attr("y", -15)
          .attr("height", 19).attr("width", 40);
        tooltipGrp.append("text")
          .attr("class", "tooltip-text")
          .attr("y", -2)
          .attr("font-size", 11)
          .attr("font-weight", "700")
          .attr("font-family", "system-ui, sans-serif")
          .attr("fill", isDark ? "#fca5a5" : "#ef4444");

        // Re-apply hover highlight if something was hovered before this redraw
        if (hoveredDestRef.current) {
          applyHighlight(hoveredDestRef.current);
        }
      } else {
        const k = initialTransform.k;
        g.attr("transform", initialTransform.toString());
        g.selectAll<SVGPathElement, unknown>(".country-border").attr("stroke-width", COUNTRY_BORDER_STROKE_WIDTH / k);
        g.selectAll<SVGPathElement, unknown>(".flight-path").attr("stroke-width", FLIGHT_PATH_STROKE_WIDTH / k);
        g.selectAll<SVGPathElement, unknown>(".spider-path").attr("stroke-width", SPIDER_STROKE_WIDTH / k);
        g.selectAll<SVGCircleElement, unknown>(".airport-marker")
          .attr("r", MARKER_RADIUS / k)
          .attr("stroke-width", MARKER_STROKE_WIDTH / k);

        g.selectAll<SVGGElement, unknown>(".arc-badge-group")
          .attr("transform", function() {
            const raw = (this as SVGGElement).getAttribute("data-mid") ?? "0,0";
            const [mx, my] = raw.split(",").map(Number);
            return `translate(${mx}, ${my}) scale(${1 / k})`;
          });
      }
    }

    draw();
    return () => {
      cancelled = true;
    };
  }, [journey, airports, spiderDestinations, containerWidth, uid, mapHeight, interactive, onSpiderHover, applyHighlight]);

  const handleReset = useCallback(() => {
    if (!svgRef.current || !zoomRef.current || !initialTransformRef.current || !d3Ref.current) return;
    const d3 = d3Ref.current;
    d3.select(svgRef.current)
      .transition()
      .duration(400)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .call(zoomRef.current.transform as any, initialTransformRef.current);
  }, []);

  return (
    <div>
      <div className="relative flex items-center justify-center mb-3">
        {showHeading && (
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            The CityHopper Way
          </span>
        )}
        {interactive && (
          <button
            type="button"
            onClick={handleReset}
            className="absolute right-0 flex items-center gap-1 text-xs text-muted hover:text-foreground transition-colors"
            aria-label="Reset map view"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>
      <div
        ref={containerRef}
        className={`rounded-2xl border border-border/40 bg-background/30 overflow-hidden ${interactive ? "cursor-grab active:cursor-grabbing" : ""}`}
        style={{ transform: "translateZ(0)" }}
      >
        <svg ref={svgRef} />
      </div>
    </div>
  );
}
