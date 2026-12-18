"use client";

/**
 * Visualises a multi-city flight journey as animated great-circle arcs on a world map.
 * Uses D3 geo projections and TopoJSON world topology data from CDN.
 * Supports scroll-to-zoom, drag-to-pan, and three projection styles.
 */

import { useEffect, useRef, useState, useId, useCallback } from "react";
import { RotateCcw, Globe } from "lucide-react";
import { formatDuration } from "@/lib/utils";
import type { ZoomBehavior, ZoomTransform } from "d3";

interface AirportCoord {
  code: string;
  lat: number;
  lng: number;
  city?: string;
}

interface RouteMapProps {
  /** Ordered airport codes for the journey, e.g. ["LHR", "DXB", "JFK", "LHR"] */
  journey: string[];
  /** Coordinates for each airport code referenced in journey or spiderDestinations */
  airports: AirportCoord[];
  /** Override the auto-calculated SVG height (default: containerWidth × 0.46) */
  mapHeight?: number;
  /** Fill the parent element entirely instead of using a fixed aspect-ratio height */
  fullPage?: boolean;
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
  /** Called when the user hovers or un-hovers a spider arc/dot/label on the map */
  onSpiderHover?: (code: string | null) => void;
  /** Called when the user clicks a spider destination dot or label */
  onSpiderClick?: (code: string) => void;
  /**
   * Per-leg metadata for the arc midpoint cards (parallel to the gaps in the
   * journey array, i.e. index 0 = journey[0]→journey[1]).
   */
  legMeta?: { price: number; durationMinutes?: number }[];
}

// Map drawing constants — centralised so zoom handler and draw path stay in sync
const FLIGHT_PATH_STROKE_WIDTH = 2.5;
const SPIDER_STROKE_WIDTH = FLIGHT_PATH_STROKE_WIDTH;
const COUNTRY_BORDER_STROKE_WIDTH = 0.4;
const MARKER_RADIUS = 5;
const MARKER_STROKE_WIDTH = 1.5;
const SPIDER_DEST_DOT_RADIUS = 4;
const SPIDER_HIT_RADIUS = 14;

// Airport label tile layout
const FONT_SIZE = 12;
const TILE_PAD_X = 6;
const TILE_PAD_Y = 3;
const TILE_CORNER = 5;
const TILE_OFFSET_X = 10;
const TILE_OFFSET_Y = -8;

// Projection styles
const PROJ_CYCLE = ["naturalEarth", "equalEarth"] as const;
type ProjStyle = typeof PROJ_CYCLE[number];
const PROJ_LABEL: Record<ProjStyle, string> = {
  naturalEarth: "Natural",
  equalEarth: "Equal Earth",
};

// Module-level cache so world data is fetched only once per page session
let worldDataCache: unknown = null;

async function getWorldData(): Promise<unknown> {
  if (worldDataCache) return worldDataCache;
  const res = await fetch(
    "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json"
  );
  worldDataCache = await res.json();
  return worldDataCache;
}

export function RouteMap({
  journey,
  airports,
  mapHeight,
  fullPage = false,
  showHeading = false,
  interactive = true,
  spiderDestinations,
  hoveredDestination,
  onSpiderHover,
  onSpiderClick,
  legMeta,
}: RouteMapProps) {
  const uid = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const [projStyle, setProjStyle] = useState<ProjStyle>("naturalEarth");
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
  // Set to true when the user manually pans/zooms so spider updates don't re-frame
  const userHasZoomedRef = useRef(false);

  // Sets spider arc opacity: show only the hovered arc (opacity 1), hide all others (opacity 0).
  // When hovered is null (mouse leaves), all arcs return to 0 — hidden by default.
  const applyHighlight = useCallback((hovered: string | null) => {
    if (!svgRef.current || !d3Ref.current) return;
    const d3 = d3Ref.current;
    d3.select(svgRef.current)
      .selectAll<SVGPathElement, unknown>(".spider-path")
      .transition("spider-opacity")
      .duration(180)
      .attr("stroke-opacity", function() {
        const dest = (this as SVGPathElement).getAttribute("data-dest");
        return dest === hovered ? 1 : 0;
      });
  }, []);

  // Sync external hover state (list → map) without triggering a draw effect re-run
  useEffect(() => {
    hoveredDestRef.current = hoveredDestination ?? null;
    applyHighlight(hoveredDestination ?? null);
  }, [hoveredDestination, applyHighlight]);

  // Keep containerWidth (and containerHeight for fullPage) in sync with the parent container.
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
      const rect = entries[0]?.contentRect;
      if (rect?.width) setContainerWidth(Math.floor(rect.width));
      if (rect?.height && fullPage) setContainerHeight(Math.floor(rect.height));
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [interactive, fullPage]);

  useEffect(() => {
    if (!svgRef.current || containerWidth === 0) return;
    if (fullPage && containerHeight === 0) return;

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
      const height = fullPage ? containerHeight : (mapHeight ?? Math.round(width * 0.46));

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

      const baseProj =
        projStyle === "equalEarth"
          ? d3.geoEqualEarth()
          : d3.geoNaturalEarth1();

      const projection = baseProj
        .rotate([-meanLon, 0])
        .scale(width / 6.28)
        .translate([width / 2, height / 2]);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pathGen = d3.geoPath().projection(projection) as any;

      // Country polygons — colours adapt to theme so borders are visible in both modes
      const isDarkMode = document.documentElement.classList.contains("dark");
      const oceanFill = isDarkMode ? "#0c1a2e" : "#b8d4f0";
      const countryFill = isDarkMode ? "#1e293b" : "#dde3ea";
      const countryStroke = isDarkMode ? "#334155" : "#94a3b8";

      // Ocean background — fill the full sphere before rendering land masses
      g.append("path")
        .datum({ type: "Sphere" })
        .attr("d", pathGen)
        .attr("fill", oceanFill)
        .attr("stroke", "none");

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

      // Spider arcs — yellow lines from the current airport to each available next hop.
      // Drawn under the journey arcs so they don't obscure confirmed legs.
      // Arcs start at opacity 0 and only appear when hovered (via applyHighlight).
      const currentAirport = airportLookup.get(journey[journey.length - 1]);

      if (spiderDestinations && spiderDestinations.length > 0 && currentAirport) {
        // Destination dot + label data, collected for zoom handling
        const spiderDestData: { code: string; x: number; y: number; ox: number; oy: number; city?: string }[] = [];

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
            .attr("class", "spider-path")
            .attr("data-dest", destCode)
            .datum(lineFeature)
            .attr("d", pathGen)
            .attr("fill", "none")
            .attr("stroke", "#eab308")
            .attr("stroke-width", SPIDER_STROKE_WIDTH)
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
            })
            .on("click", () => { onSpiderClick?.(destCode); });

          // Collect destination position for labels
          const projected = projection([dest.lng, dest.lat]);
          if (projected) {
            spiderDestData.push({ code: destCode, x: projected[0], y: projected[1], ox: TILE_OFFSET_X, oy: TILE_OFFSET_Y, city: dest.city });
          }
        }

        // Spider destination dot groups — visual dot + transparent hit area
        for (const sd of spiderDestData) {
          const dotGrp = g.append("g")
            .attr("class", "spider-dest-dot-group")
            .attr("data-dest", sd.code)
            .attr("cursor", "pointer")
            .attr("opacity", 0);

          // Invisible hit area — larger than the visual dot for easier clicking
          dotGrp.append("circle")
            .attr("class", "spider-dest-hit")
            .attr("cx", sd.x)
            .attr("cy", sd.y)
            .attr("r", SPIDER_HIT_RADIUS)
            .attr("fill", "transparent")
            .attr("stroke", "none");

          // Visual dot
          dotGrp.append("circle")
            .attr("class", "spider-dest-dot")
            .attr("cx", sd.x)
            .attr("cy", sd.y)
            .attr("r", SPIDER_DEST_DOT_RADIUS)
            .attr("fill", "#eab308")
            .attr("stroke", "none")
            .attr("pointer-events", "none");

          dotGrp
            .on("mouseenter", () => { onSpiderHover?.(sd.code); applyHighlight(sd.code); })
            .on("mouseleave", () => { onSpiderHover?.(null); applyHighlight(null); })
            .on("click", () => { onSpiderClick?.(sd.code); });

          // Fade in
          dotGrp.transition().duration(300).delay(spiderDestData.indexOf(sd) * 15).attr("opacity", 1);
        }

        // Spider destination labels — always-on tiles showing airport code + city
        if (interactive) {
          const tileSpiderBg = isDarkMode ? "#1a1a0a" : "#fefce8";
          const tileSpiderFg = isDarkMode ? "#fde68a" : "#78350f";
          const tileSpiderBorder = "#eab308";
          const spiderLabelFontSize = 10;
          const spiderLabelPadX = 5;
          const spiderLabelPadY = 2;
          const spiderLabelH = spiderLabelFontSize + spiderLabelPadY * 2;

          for (const sd of spiderDestData) {
            const labelText = sd.city ? `${sd.code} · ${sd.city}` : sd.code;

            const grp = g.append("g")
              .attr("class", "spider-dest-label-group")
              .attr("data-x", sd.x)
              .attr("data-y", sd.y)
              .attr("data-ox", sd.ox)
              .attr("data-oy", sd.oy)
              .attr("transform", `translate(${sd.x + sd.ox}, ${sd.y + sd.oy})`)
              .attr("cursor", "pointer")
              .attr("opacity", 0);

            const textEl = grp.append("text")
              .attr("x", spiderLabelPadX)
              .attr("y", spiderLabelFontSize + spiderLabelPadY - 1)
              .attr("font-size", spiderLabelFontSize)
              .attr("font-weight", "600")
              .attr("font-family", "system-ui, sans-serif")
              .attr("fill", tileSpiderFg)
              .text(labelText);

            const textW = (textEl.node() as SVGTextElement).getBBox().width + spiderLabelPadX * 2;
            grp.insert("rect", "text")
              .attr("width", textW)
              .attr("height", spiderLabelH)
              .attr("rx", 3)
              .attr("fill", tileSpiderBg)
              .attr("stroke", tileSpiderBorder)
              .attr("stroke-width", 0.8);

            grp
              .on("mouseenter", () => { onSpiderHover?.(sd.code); applyHighlight(sd.code); })
              .on("mouseleave", () => { onSpiderHover?.(null); applyHighlight(null); })
              .on("click", () => { onSpiderClick?.(sd.code); });

            // Fade in with slight delay per label
            grp.transition().duration(300).delay(spiderDestData.indexOf(sd) * 15).attr("opacity", 1);
          }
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

          // Midpoint card for each leg — shows price + duration when available, otherwise leg number
          const mid = (pathEl.node() as SVGPathElement).getPointAtLength(totalLength / 2);
          const badge = g.append("g")
            .attr("class", "arc-badge-group")
            .attr("data-mid", `${mid.x},${mid.y}`)
            .attr("transform", `translate(${mid.x}, ${mid.y})`);
          const meta = legMeta?.[i];
          if (meta && meta.price > 0) {
            const priceStr = `£${meta.price.toLocaleString()}`;
            const label = meta.durationMinutes
              ? `${priceStr} · ${formatDuration(meta.durationMinutes)}`
              : priceStr;
            const textEl = badge.append("text")
              .attr("text-anchor", "middle")
              .attr("dominant-baseline", "central")
              .attr("font-size", 10)
              .attr("font-weight", "600")
              .attr("font-family", "system-ui, sans-serif")
              .attr("fill", "white")
              .text(label);
            const textW = (textEl.node() as SVGTextElement).getBBox().width;
            const padX = 8;
            const cardH = 20;
            badge.insert("rect", "text")
              .attr("x", -(textW / 2 + padX))
              .attr("y", -cardH / 2)
              .attr("width", textW + padX * 2)
              .attr("height", cardH)
              .attr("rx", 5)
              .attr("fill", "#3b82f6")
              .attr("stroke", "rgba(255,255,255,0.3)")
              .attr("stroke-width", 1);
          } else {
            badge.append("circle")
              .attr("r", 9)
              .attr("fill", "#3b82f6")
              .attr("stroke", "white")
              .attr("stroke-width", 1.5);
            badge.append("text")
              .attr("text-anchor", "middle")
              .attr("dominant-baseline", "central")
              .attr("font-size", 8)
              .attr("font-weight", "700")
              .attr("font-family", "system-ui, sans-serif")
              .attr("fill", "white")
              .text(String(i + 1));
          }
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
        markerData.push({ code, x: projected[0], y: projected[1], ox: 10, oy: -8 });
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

      // Compute initial transform to fit the route + available spider destinations.
      // Including spider destinations keeps all options in view, not just confirmed legs.
      const uniqueCodes = [...new Set([
        ...journey,
        ...(spiderDestinations ?? []),
      ])];
      const projectedCoords = uniqueCodes
        .map((code) => airportLookup.get(code))
        .filter(Boolean)
        .map((a) => projection([a!.lng, a!.lat]))
        .filter(Boolean) as [number, number][];

      let initialTransform = d3.zoomIdentity;

      // Clamp a y-translation so the map always covers the full viewport height at scale k.
      // The map (drawn at width × height) must satisfy: height*(1−k) ≤ ty ≤ 0.
      const clampTy = (ty: number, k: number) =>
        Math.min(0, Math.max(height * (1 - k), ty));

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
        // Floor at 1 so the map never starts smaller than "full world" scale
        const scale = Math.max(1, Math.min(
          routeW > 0 ? (width - 2 * padding) / routeW : 8,
          routeH > 0 ? (height - 2 * padding) / routeH : 8,
          10 // cap so very short routes don't zoom in absurdly
        ));

        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        const tx = width / 2 - scale * cx;
        const ty = clampTy(height / 2 - scale * cy, scale);
        initialTransform = d3.zoomIdentity.translate(tx, ty).scale(scale);
      } else if (projectedCoords.length === 1) {
        // Single airport (home selected, no hops yet): pan to it with a moderate zoom
        const [px, py] = projectedCoords[0];
        const scale = 2.5;
        const tx = width / 2 - scale * px;
        const ty = clampTy(height / 2 - scale * py, scale);
        initialTransform = d3.zoomIdentity.translate(tx, ty).scale(scale);
      }

      // When a new leg is added, pan to centre the new destination at the current zoom level
      // rather than reframing the entire route.
      if (isExtension && journey.length >= 2 && initialTransformRef.current) {
        const newDest = airportLookup.get(journey[journey.length - 1]);
        if (newDest) {
          const proj = projection([newDest.lng, newDest.lat]);
          if (proj) {
            const prevK = initialTransformRef.current.k;
            const tx = width / 2 - prevK * proj[0];
            const ty = clampTy(height / 2 - prevK * proj[1], prevK);
            initialTransform = d3.zoomIdentity.translate(tx, ty).scale(prevK);
          }
        }
      }

      if (interactive) {
        // Zoom behaviour — transforms the content group and inverse-scales
        // strokes/markers/labels so they stay visually constant size.
        // Min scale = 1 so the map never shrinks below the full-world view.
        // A clamping flag prevents the y-correction from triggering a recursive zoom event.
        let clamping = false;
        const zoom = d3.zoom<SVGSVGElement, unknown>()
          .scaleExtent([1, 15])
          .on("zoom", (event) => {
            // Track user-initiated pan/zoom so spider updates don't auto-reframe
            if (event.sourceEvent) userHasZoomedRef.current = true;
            const { transform } = event;
            const k = transform.k;

            // Clamp y so the map always covers the full viewport height
            if (!clamping) {
              const ty = clampTy(transform.y, k);
              if (ty !== transform.y) {
                const clamped = d3.zoomIdentity.translate(transform.x, ty).scale(k);
                clamping = true;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                svg.call(zoom.transform as any, clamped);
                clamping = false;
                return;
              }
            }

            g.attr("transform", transform);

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

            g.selectAll<SVGCircleElement, unknown>(".spider-dest-dot")
              .attr("r", SPIDER_DEST_DOT_RADIUS / k);

            g.selectAll<SVGCircleElement, unknown>(".spider-dest-hit")
              .attr("r", SPIDER_HIT_RADIUS / k);

            g.selectAll<SVGGElement, unknown>(".spider-dest-label-group")
              .attr("transform", function() {
                const x = parseFloat((this as SVGGElement).getAttribute("data-x") ?? "0");
                const y = parseFloat((this as SVGGElement).getAttribute("data-y") ?? "0");
                const ox = parseFloat((this as SVGGElement).getAttribute("data-ox") ?? "0");
                const oy = parseFloat((this as SVGGElement).getAttribute("data-oy") ?? "0");
                return `translate(${x + ox / k}, ${y + oy / k}) scale(${1 / k})`;
              });
          });

        svg.call(zoom);

        // Jump to the previous position first so the redraw never flashes to world-view,
        // then smoothly animate to the new target position when the view genuinely changed.
        const startTransform = initialTransformRef.current ?? initialTransform;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        svg.call(zoom.transform as any, startTransform);

        const transformDiffers = !initialTransformRef.current || (
          Math.abs(initialTransform.k - startTransform.k) > 0.05 ||
          Math.abs(initialTransform.x - startTransform.x) > 10 ||
          Math.abs(initialTransform.y - startTransform.y) > 10
        );
        // Re-frame on journey change, or when spider dests change the bounding box
        // (but not if the user has manually panned/zoomed).
        const shouldReframe = changed || (!userHasZoomedRef.current && transformDiffers);
        if (initialTransformRef.current && shouldReframe) {
          svg.transition().duration(600).ease(d3.easeCubicInOut)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .call(zoom.transform as any, initialTransform);
        }
        // Reset user-zoom flag when journey actually changes so new hops re-frame correctly
        if (changed) userHasZoomedRef.current = false;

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
          .attr("stroke", "#eab308")
          .attr("stroke-width", 0.8)
          .attr("x", -5).attr("y", -16)
          .attr("height", 21).attr("width", 40);
        tooltipGrp.append("text")
          .attr("class", "tooltip-text")
          .attr("y", -2)
          .attr("font-size", 13)
          .attr("font-weight", "700")
          .attr("font-family", "system-ui, sans-serif")
          .attr("fill", isDark ? "#fde047" : "#a16207");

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

        g.selectAll<SVGCircleElement, unknown>(".spider-dest-dot")
          .attr("r", SPIDER_DEST_DOT_RADIUS / k);
      }
    }

    draw();
    return () => {
      cancelled = true;
    };
  }, [journey, airports, spiderDestinations, legMeta, containerWidth, containerHeight, fullPage, uid, mapHeight, interactive, projStyle, onSpiderHover, onSpiderClick, applyHighlight]);

  const handleReset = useCallback(() => {
    if (!svgRef.current || !zoomRef.current || !initialTransformRef.current || !d3Ref.current) return;
    const d3 = d3Ref.current;
    d3.select(svgRef.current)
      .transition()
      .duration(400)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .call(zoomRef.current.transform as any, initialTransformRef.current);
  }, []);

  const cycleProjStyle = useCallback(() => {
    setProjStyle((prev) => {
      const idx = PROJ_CYCLE.indexOf(prev);
      return PROJ_CYCLE[(idx + 1) % PROJ_CYCLE.length];
    });
  }, []);

  if (fullPage) {
    return (
      <div
        ref={containerRef}
        className="relative w-full h-full overflow-hidden"
        style={{ transform: "translateZ(0)" }}
      >
        <svg ref={svgRef} style={{ display: "block", width: "100%", height: "100%" }} />
        {interactive && (
          <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
            <button
              type="button"
              onClick={cycleProjStyle}
              className="flex items-center gap-1.5 text-xs text-muted hover:text-foreground transition-colors"
              style={{
                background: "color-mix(in srgb, var(--background) 85%, transparent)",
                backdropFilter: "blur(4px)",
                padding: "4px 10px",
                borderRadius: "8px",
                border: "1px solid var(--border)",
              }}
              title="Cycle map projection"
            >
              <Globe className="w-3 h-3" />
              {PROJ_LABEL[projStyle]}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 text-xs text-muted hover:text-foreground transition-colors"
              style={{
                background: "color-mix(in srgb, var(--background) 85%, transparent)",
                backdropFilter: "blur(4px)",
                padding: "4px 8px",
                borderRadius: "8px",
                border: "1px solid var(--border)",
              }}
              aria-label="Reset map view"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
        )}
      </div>
    );
  }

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
        className={`rounded-2xl border-2 border-border/60 bg-background/30 overflow-hidden shadow-sm ${interactive ? "cursor-grab active:cursor-grabbing" : ""}`}
        style={{ transform: "translateZ(0)" }}
      >
        <svg ref={svgRef} />
      </div>
    </div>
  );
}
