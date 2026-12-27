/**
 * Shapes shared by the travel-poster scenes.
 *
 * Scenes are drawn in a 300x400 box with the ground at y=330. Ground and
 * horizon shapes run far past both sides, so a panel of any width is filled
 * without stretching the landmark.
 */

import type { ReactNode } from "react";

export const LEFT = -900;
export const SPAN = 2100;

export interface Scene {
  sky: [top: string, horizon: string];
  sun: { x: number; y: number; r: number; fill: string };
  art: ReactNode;
}

export function Ground({ y = 330, fill }: { y?: number; fill: string }) {
  return <rect x={LEFT} y={y} width={SPAN} height={400} fill={fill} />;
}

/** Repeating soft hills along the horizon. */
export function Hills({ y, height, width, fill }: { y: number; height: number; width: number; fill: string }) {
  const count = Math.ceil(SPAN / width);
  const humps = Array.from({ length: count }, () => `q${width / 2} ${-height * 2} ${width} 0`).join("");
  return <path d={`M${LEFT} ${y}${humps}V420H${LEFT}Z`} fill={fill} />;
}

/** Row of flat-roofed blocks; heights repeat across the full width. */
export function Blocks({ heights, width, base = 332, fill }: { heights: number[]; width: number; base?: number; fill: string }) {
  const count = Math.ceil(SPAN / width);
  return (
    <g fill={fill}>
      {Array.from({ length: count }, (_, i) => {
        const height = heights[i % heights.length];
        return <rect key={i} x={LEFT + i * width} y={base - height} width={width - 3} height={height} />;
      })}
    </g>
  );
}

export function Windows({ x, y, cols, rows, fill }: { x: number; y: number; cols: number; rows: number; fill: string }) {
  return (
    <g fill={fill}>
      {Array.from({ length: cols * rows }, (_, i) => (
        <rect key={i} x={x + (i % cols) * 11} y={y + Math.floor(i / cols) * 16} width={5} height={8} />
      ))}
    </g>
  );
}

export function Palm({ x, y, h, trunk, leaf }: { x: number; y: number; h: number; trunk: string; leaf: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-4 0Q4 ${-h / 2} -2 ${-h}L3 ${-h}Q10 ${-h / 2} 5 0Z`} fill={trunk} />
      <g transform={`translate(0 ${-h})`} fill={leaf}>
        <path d="M0 0Q-26 -26 -50 4Q-24 -10 0 4Z" />
        <path d="M0 0Q26 -26 50 4Q24 -10 0 4Z" />
        <path d="M0 0Q-34 -2 -38 34Q-20 8 0 4Z" />
        <path d="M0 0Q34 -2 38 34Q20 8 0 4Z" />
        <path d="M0 2Q-14 -34 -30 -30Q-8 -20 0 2Q8 -28 28 -32Q14 -36 0 2Z" />
      </g>
    </g>
  );
}

export function Boat({ x, y, hull, sail }: { x: number; y: number; hull: string; sail: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-26 0H26L16 13H-18Z" fill={hull} />
      <path d="M0 -4V-52L24 -6Z" fill={sail} />
      <path d="M-4 -4V-40L-20 -6Z" fill={sail} opacity={0.75} />
    </g>
  );
}

/** Mountain range across the full width; heights repeat. */
export function Peaks({ y = 332, heights, width, fill, snow }: { y?: number; heights: number[]; width: number; fill: string; snow?: string }) {
  const count = Math.ceil(SPAN / width);
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const x = LEFT + i * width;
        const top = y - heights[i % heights.length];
        return (
          <g key={i}>
            <path d={`M${x - width * 0.35} ${y}L${x + width / 2} ${top}L${x + width * 1.35} ${y}Z`} fill={fill} />
            {snow && <path d={`M${x + width / 2} ${top}l${width * 0.17} ${(y - top) * 0.2}l${-width * 0.09} ${-(y - top) * 0.03}l${-width * 0.08} ${(y - top) * 0.07}l${-width * 0.09} ${-(y - top) * 0.07}l${-width * 0.08} ${(y - top) * 0.03}Z`} fill={snow} />}
          </g>
        );
      })}
      <rect x={LEFT} y={y - 1} width={SPAN} height={400} fill={fill} />
    </g>
  );
}

/** Sea, lake or river with a few light ripples. */
export function Water({ y = 318, fill, ripple }: { y?: number; fill: string; ripple: string }) {
  return (
    <g>
      <Ground y={y} fill={fill} />
      <path d={`M-260 ${y + 22}h90M30 ${y + 18}h84M168 ${y + 32}h96M86 ${y + 48}h70M380 ${y + 24}h110`} stroke={ripple} strokeWidth={4} />
    </g>
  );
}

/** Gently curved strip of sand or grass along the bottom edge. */
export function Shore({ y = 366, fill }: { y?: number; fill: string }) {
  return <path d={`M${LEFT} ${y}Q-300 ${y - 18} 60 ${y + 2}T640 ${y - 6}T1200 ${y}V800H${LEFT}Z`} fill={fill} />;
}

type CapShape = "spire" | "dome" | "onion" | "flat" | "none";

/** Two-toned tower, lit from the left, with a choice of roof. */
export function Tower({ x, w, top, base = 332, fill, shade, cap = "none", capFill = shade, capHeight = w }: {
  x: number; w: number; top: number; base?: number; fill: string; shade: string; cap?: CapShape; capFill?: string; capHeight?: number;
}) {
  const mid = x + w / 2;
  const caps: Record<CapShape, string> = {
    spire: `M${x - 2} ${top}L${mid} ${top - capHeight}L${x + w + 2} ${top}Z`,
    dome: `M${x - 1} ${top}Q${x - 1} ${top - capHeight} ${mid} ${top - capHeight}Q${x + w + 1} ${top - capHeight} ${x + w + 1} ${top}Z`,
    onion: `M${x + w * 0.15} ${top}C${x - w * 0.45} ${top - capHeight * 0.5} ${mid - w * 0.1} ${top - capHeight * 0.62} ${mid} ${top - capHeight}C${mid + w * 0.1} ${top - capHeight * 0.62} ${x + w * 1.45} ${top - capHeight * 0.5} ${x + w * 0.85} ${top}Z`,
    flat: `M${x - 4} ${top}V${top - capHeight}H${x + w + 4}V${top}Z`,
    none: "",
  };
  return (
    <g>
      <rect x={x} y={top} width={w} height={base - top} fill={fill} />
      <rect x={mid} y={top} width={w / 2} height={base - top} fill={shade} />
      {cap !== "none" && <path d={caps[cap]} fill={capFill} />}
    </g>
  );
}

/** Half dome with a shaded right side and a small finial. */
export function Dome({ x, y, r, h = r, fill, shade, finial = 14 }: { x: number; y: number; r: number; h?: number; fill: string; shade: string; finial?: number }) {
  return (
    <g>
      <path d={`M${x - r} ${y}C${x - r} ${y - h * 0.75} ${x - r * 0.45} ${y - h} ${x} ${y - h}C${x + r * 0.45} ${y - h} ${x + r} ${y - h * 0.75} ${x + r} ${y}Z`} fill={fill} />
      <path d={`M${x} ${y - h}C${x + r * 0.45} ${y - h} ${x + r} ${y - h * 0.75} ${x + r} ${y}H${x + r * 0.3}Q${x + r * 0.4} ${y - h * 0.7} ${x} ${y - h}Z`} fill={shade} />
      {finial > 0 && <path d={`M${x - 2} ${y - h + 2}L${x} ${y - h - finial}L${x + 2} ${y - h + 2}Z`} fill={shade} />}
    </g>
  );
}

/** Row of round-topped openings. */
export function Arches({ x, y, w, h, count, gap, fill }: { x: number; y: number; w: number; h: number; count: number; gap: number; fill: string }) {
  const d = Array.from({ length: count }, (_, i) => `M${x + i * (w + gap)} ${y}v${-(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}Z`).join("");
  return <path d={d} fill={fill} />;
}

/** Evenly spaced columns. */
export function Columns({ x, y, w, h, count, step, fill }: { x: number; y: number; w: number; h: number; count: number; step: number; fill: string }) {
  return <path d={Array.from({ length: count }, (_, i) => `M${x + i * step} ${y}h${w}v${h}h${-w}Z`).join("")} fill={fill} />;
}

/** Gabled houses side by side; colors and heights repeat. Runs the full width unless given a start and count. */
export function Houses({ from = LEFT, count, width, heights, base = 332, colors, roof, window = "#fff3da" }: {
  from?: number; count?: number; width: number; heights: number[]; base?: number; colors: string[]; roof: string; window?: string;
}) {
  const total = count ?? Math.ceil(SPAN / width);
  return (
    <g>
      {Array.from({ length: total }, (_, i) => {
        const x = from + i * width;
        const top = base - heights[i % heights.length];
        const inner = width - 2;
        return (
          <g key={i}>
            <rect x={x} y={top} width={inner} height={base - top} fill={colors[i % colors.length]} />
            <path d={`M${x - 1} ${top}L${x + inner / 2} ${top - width * 0.5}L${x + inner + 1} ${top}Z`} fill={roof} />
            <path d={`M${x + inner * 0.2} ${top + 10}h${inner * 0.2}v12h${-inner * 0.2}ZM${x + inner * 0.6} ${top + 10}h${inner * 0.2}v12h${-inner * 0.2}Z`} fill={window} />
            {base - top > 58 && <path d={`M${x + inner * 0.2} ${top + 34}h${inner * 0.2}v12h${-inner * 0.2}ZM${x + inner * 0.6} ${top + 34}h${inner * 0.2}v12h${-inner * 0.2}Z`} fill={window} />}
          </g>
        );
      })}
    </g>
  );
}

/** Conifers; runs the full width unless given a start and count. */
export function Pines({ from = LEFT, count, y = 336, step, heights, fill }: { from?: number; count?: number; y?: number; step: number; heights: number[]; fill: string }) {
  const total = count ?? Math.ceil(SPAN / step);
  const d = Array.from({ length: total }, (_, i) => {
    const x = from + i * step;
    const h = heights[i % heights.length];
    return `M${x} ${y - h}L${x + h * 0.17} ${y - h * 0.6}H${x + h * 0.09}L${x + h * 0.24} ${y - h * 0.3}H${x + h * 0.12}L${x + h * 0.3} ${y}H${x - h * 0.3}L${x - h * 0.12} ${y - h * 0.3}H${x - h * 0.24}L${x - h * 0.09} ${y - h * 0.6}H${x - h * 0.17}Z`;
  }).join("");
  return <path d={d} fill={fill} />;
}

/** Round-headed trees; runs the full width unless given a start and count. */
export function Trees({ from = LEFT, count, y = 336, step, r, fill, trunk }: { from?: number; count?: number; y?: number; step: number; r: number; fill: string; trunk: string }) {
  const total = count ?? Math.ceil(SPAN / step);
  return (
    <g>
      {Array.from({ length: total }, (_, i) => {
        const x = from + i * step;
        const size = r * (i % 3 === 1 ? 0.8 : 1);
        return (
          <g key={i}>
            <rect x={x - 2} y={y - size * 1.2} width={4} height={size * 1.2} fill={trunk} />
            <circle cx={x} cy={y - size * 1.9} r={size} fill={fill} />
          </g>
        );
      })}
    </g>
  );
}

/** Tall, narrow cypress. */
export function Cypress({ x, y, h, fill }: { x: number; y: number; h: number; fill: string }) {
  return <path d={`M${x} ${y - h}C${x + h * 0.16} ${y - h * 0.5} ${x + h * 0.12} ${y - 6} ${x} ${y}C${x - h * 0.12} ${y - 6} ${x - h * 0.16} ${y - h * 0.5} ${x} ${y - h}Z`} fill={fill} />;
}

/** Flat-topped savannah tree. */
export function Acacia({ x, y, h, trunk, leaf }: { x: number; y: number; h: number; trunk: string; leaf: string }) {
  return (
    <g>
      <path d={`M${x - 4} ${y}L${x - 2} ${y - h * 0.5}L${x - h * 0.34} ${y - h * 0.85}H${x - h * 0.28}L${x} ${y - h * 0.6}L${x + h * 0.28} ${y - h * 0.85}H${x + h * 0.34}L${x + 3} ${y - h * 0.5}L${x + 5} ${y}Z`} fill={trunk} />
      <path d={`M${x - h * 0.7} ${y - h * 0.8}Q${x - h * 0.4} ${y - h * 1.12} ${x} ${y - h * 1.08}Q${x + h * 0.45} ${y - h * 1.12} ${x + h * 0.7} ${y - h * 0.8}Q${x} ${y - h * 0.9} ${x - h * 0.7} ${y - h * 0.8}Z`} fill={leaf} />
    </g>
  );
}

/** Two-armed cactus. */
export function Cactus({ x, y, h, fill }: { x: number; y: number; h: number; fill: string }) {
  return <path d={`M${x} ${y}V${y - h}M${x} ${y - h * 0.35}H${x - h * 0.24}V${y - h * 0.68}M${x} ${y - h * 0.45}H${x + h * 0.24}V${y - h * 0.8}`} stroke={fill} strokeWidth={h * 0.13} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
}

/** Tiered tower with upturned eaves; each tier is a little narrower. */
export function Pagoda({ x, base = 332, tiers, w, tier, wall, roof, spire = 26 }: { x: number; base?: number; tiers: number; w: number; tier: number; wall: string; roof: string; spire?: number }) {
  const rows = Array.from({ length: tiers }, (_, i) => ({ half: (w / 2) * (1 - i * (0.5 / tiers)), y: base - i * tier }));
  const top = base - tiers * tier;
  return (
    <g>
      {rows.map(({ half, y }, i) => (
        <g key={i}>
          <rect x={x - half * 0.68} y={y - tier} width={half * 1.36} height={tier} fill={wall} />
          <path d={`M${x - half - 6} ${y - tier + 3}Q${x - half * 0.7} ${y - tier} ${x - half * 0.55} ${y - tier - tier * 0.36}H${x + half * 0.55}Q${x + half * 0.7} ${y - tier} ${x + half + 6} ${y - tier + 3}Q${x} ${y - tier + 9} ${x - half - 6} ${y - tier + 3}Z`} fill={roof} />
        </g>
      ))}
      {spire > 0 && <path d={`M${x - 3} ${top - tier * 0.3}L${x} ${top - tier * 0.3 - spire}L${x + 3} ${top - tier * 0.3}Z`} fill={roof} />}
    </g>
  );
}

/** Striped lighthouse. */
export function Lighthouse({ x, y, h, fill, band }: { x: number; y: number; h: number; fill: string; band: string }) {
  const at = (t: number) => h * (0.13 - t * 0.05);
  const stripe = (a: number, b: number) => `M${x - at(a)} ${y - h * a}H${x + at(a)}L${x + at(b)} ${y - h * b}H${x - at(b)}Z`;
  return (
    <g>
      <path d={stripe(0, 0.8)} fill={fill} />
      <path d={stripe(0.16, 0.32) + stripe(0.48, 0.64)} fill={band} />
      <path d={`M${x - h * 0.12} ${y - h * 0.8}h${h * 0.24}v${-h * 0.04}h${-h * 0.24}Z`} fill={band} />
      <rect x={x - h * 0.06} y={y - h * 0.94} width={h * 0.12} height={h * 0.1} fill="#ffe59a" />
      <path d={`M${x - h * 0.09} ${y - h * 0.93}L${x} ${y - h * 1.05}L${x + h * 0.09} ${y - h * 0.93}Z`} fill={band} />
    </g>
  );
}

/** Windmill with four sails. */
export function Windmill({ x, y, h, body, cap, sail }: { x: number; y: number; h: number; body: string; cap: string; sail: string }) {
  const hub = y - h * 0.92;
  const reach = h * 0.55;
  return (
    <g>
      <path d={`M${x - h * 0.24} ${y}L${x - h * 0.13} ${y - h * 0.85}H${x + h * 0.13}L${x + h * 0.24} ${y}Z`} fill={body} />
      <path d={`M${x - h * 0.16} ${y - h * 0.84}Q${x} ${y - h * 1.15} ${x + h * 0.16} ${y - h * 0.84}Z`} fill={cap} />
      {[20, 110, 200, 290].map((turn) => (
        <path key={turn} d={`M${x - 1.5} ${hub}V${hub - reach}H${x + h * 0.12}V${hub - reach * 0.25}H${x + 1.5}V${hub}Z`} fill={sail} transform={`rotate(${turn} ${x} ${hub})`} />
      ))}
    </g>
  );
}

/** Suspension bridge across the full width, with towers at the given positions. */
export function Suspension({ deck, towers, top, base, fill, w = 10 }: { deck: number; towers: [number, number]; top: number; base: number; fill: string; w?: number }) {
  const [a, b] = towers;
  const mid = (a + b) / 2;
  const sag = deck * 2 - top - 10;
  const side = b - a;
  return (
    <g stroke={fill} fill="none">
      <path d={`M${LEFT} ${deck}H1200`} strokeWidth={7} />
      <path d={`M${a} ${base}V${top}M${b} ${base}V${top}`} strokeWidth={w} />
      <path d={`M${a - side} ${deck}Q${a - side * 0.3} ${deck - 14} ${a} ${top}Q${mid} ${sag} ${b} ${top}Q${b + side * 0.3} ${deck - 14} ${b + side} ${deck}`} strokeWidth={4} />
      <path d={[0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88].map((t) => `M${a + side * t} ${deck}V${(1 - t) ** 2 * top + 2 * t * (1 - t) * sag + t ** 2 * top}`).join("")} strokeWidth={2} />
    </g>
  );
}

/** Full-width bridge on round arches; what's behind shows through the openings. */
export function ArchBridge({ top, base, arch, pier, fill, rise = arch / 2 }: { top: number; base: number; arch: number; pier: number; fill: string; rise?: number }) {
  const step = arch + pier;
  const count = Math.ceil(SPAN / step);
  const holes = Array.from({ length: count }, (_, i) => `M${LEFT + i * step} ${base}a${arch / 2} ${rise} 0 0 1 ${arch} 0Z`).join("");
  return <path d={`M${LEFT} ${top}H1200V${base}H${LEFT}Z${holes}`} fillRule="evenodd" fill={fill} />;
}
