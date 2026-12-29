/** A plane hops from city to city and home again while the budget counts down. */

import { memo } from "react";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import type { Flight } from "@/lib/flights";
import { cn } from "@/lib/utils";

const FLY_MS = 1000;
const HOP_MS = 1350;
const REST_MS = 1500;
const WIDTH = 640;
const HEIGHT = 360;

const BELOW = "top-[13px] -translate-x-1/2";
/** Home first, then a place for each city. Not to scale: any city can take any of them. */
const PLACES = [
  { x: 206, y: 96, label: "-top-[37px] -translate-x-1/2" },
  { x: 172, y: 214, label: "right-4 -top-3" },
  { x: 286, y: 284, label: BELOW },
  { x: 398, y: 178, label: BELOW },
  { x: 548, y: 214, label: BELOW },
];
/** How far each hop's curve is pulled from the straight line, and the same for flying home from each city. */
const BENDS = [[-46, 0], [-30, 34], [-30, -70], [0, -86]];
const BENDS_HOME = [[60, 0], [50, -20], [0, -80], [0, -190]];

export const budgetLength = (flights: Flight[]) => flights.length * HOP_MS + REST_MS;

function curveOf(hop: number, hopCount: number) {
  const isHome = hop === hopCount - 1;
  const from = PLACES[hop];
  const to = PLACES[isHome ? 0 : hop + 1];
  const [bendX, bendY] = isHome ? BENDS_HOME[hop - 1] : BENDS[hop];
  return { from, to, bend: { x: (from.x + to.x) / 2 + bendX, y: (from.y + to.y) / 2 + bendY } };
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
const round = (n: number) => Math.round(n * 10) / 10;

interface BudgetPictureProps {
  flights: Flight[];
  budget: number;
  clock: number;
}

export const BudgetPicture = memo(function BudgetPicture({ flights, budget, clock }: BudgetPictureProps) {
  const hopCount = flights.length;
  const hop = Math.min(hopCount - 1, Math.floor(clock / HOP_MS));
  const flown = ease(Math.min(1, (clock - hop * HOP_MS) / FLY_MS));
  const hasLanded = flown === 1;
  const isHome = hop === hopCount - 1;

  const { from, to, bend } = curveOf(hop, hopCount);
  const between = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: a.x + (b.x - a.x) * flown, y: a.y + (b.y - a.y) * flown });
  // The two points a quadratic curve is drawn between; the plane is on the line joining them
  const back = between(from, bend);
  const front = between(bend, to);
  const plane = between(back, front);
  const angle = (Math.atan2(front.y - back.y, front.x - back.x) * 180) / Math.PI;

  const past = Array.from({ length: hop }, (_, i) => curveOf(i, hopCount))
    .map((c) => `M${c.from.x} ${c.from.y}Q${c.bend.x} ${c.bend.y} ${c.to.x} ${c.to.y}`)
    .join("");
  const trail = `${past}M${from.x} ${from.y}Q${round(back.x)} ${round(back.y)} ${round(plane.x)} ${round(plane.y)}`;

  const spent = flights.slice(0, hop).reduce((sum, f) => sum + f.price, 0) + flights[hop].price * flown;
  const names = [cityOf(flights[0].from), ...flights.slice(0, -1).map((f) => cityOf(f.to))];
  const destination = cityOf(flights[hop].to);
  const landedNote = isHome ? "left, and you’re home" : `left in ${destination}`;

  return (
    <>
      {/* The picture keeps its daylight colors at night, so its labels do too */}
      <div className="relative aspect-video overflow-hidden bg-[#ffc98b] text-[#0b2e36]">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="absolute inset-0 h-full w-full">
          <circle cx="480" cy="92" r="42" fill="#fff1cf" />
          <path d="M0 262C90 214 150 236 236 262S420 214 520 236 600 262 640 246V360H0Z" fill="#f3a66f" />
          <path d="M0 318C120 280 230 330 340 318S540 290 640 312V360H0Z" fill="#d97b45" />
          <path d={trail} fill="none" stroke="#0b2e36" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 11" />
          <path
            d="M24 0C24-3 20-5 15-5H6L-6-22H-12L-6-5H-15L-20-11H-24L-21 0L-24 11H-20L-15 5H-6L-12 22H-6L6 5H15C20 5 24 3 24 0Z"
            transform={`translate(${round(plane.x)} ${round(plane.y)}) rotate(${round(angle)}) scale(.92)`}
            fill="#c8321f"
          />
        </svg>
        {names.map((name, i) => {
          const isVisited = i <= hop || (i === hop + 1 && hasLanded);
          return (
            <div key={name} className="absolute h-0 w-0" style={{ left: `${(PLACES[i].x / WIDTH) * 100}%`, top: `${(PLACES[i].y / HEIGHT) * 100}%` }}>
              <span className={cn("absolute -top-[9px] -left-[9px] h-[18px] w-[18px] rounded-full border-3 border-current", isVisited ? "bg-[#c8321f]" : "bg-white")} />
              <span className={cn("absolute text-[clamp(13px,3.6cqw,21px)] leading-tight font-bold whitespace-nowrap", PLACES[i].label)}>{name}</span>
            </div>
          );
        })}
      </div>
      <div className="px-6 pt-4">
        <p className="flex items-baseline justify-between gap-3">
          <span className="display-type text-[clamp(30px,9cqw,52px)] leading-none font-bold tabular-nums">{formatMoney(budget - spent)}</span>
          <span className="text-right text-[clamp(14px,3.4cqw,19px)] font-semibold">
            {hasLanded ? landedNote : `${destination}, ${formatMoney(flights[hop].price)}`}
          </span>
        </p>
        <span className="mt-3 block h-3 overflow-hidden rounded-full bg-(--d-line)">
          <span className="block h-full rounded-full bg-(--d-ink)" style={{ width: `${round(((budget - spent) / budget) * 100)}%` }} />
        </span>
      </div>
    </>
  );
});
