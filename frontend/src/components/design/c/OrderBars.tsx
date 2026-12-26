/** One bar per order in the sequence checked. The bars are also the scrubber for the replay. */

import { formatFare, type Trip } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

interface OrderBarsProps {
  orders: Trip[];
  step: number;
  bestIndex: number;
  onScrub: (step: number) => void;
  measure?: (order: Trip) => number;
  formatValue?: (value: number) => string;
  /** What the design calls one order, for screen readers. */
  noun?: string;
  /** Bars to point out by name, in the order their labels stack. */
  marks?: BarMark[];
}

export interface BarMark {
  index: number;
  label: string;
}

const MARK_HEIGHT = 24;

const fareOf = (order: Trip) => order.price;

export function OrderBars({ orders, step, bestIndex, onScrub, measure = fareOf, formatValue = formatFare, noun = "Order", marks = [] }: OrderBarsProps) {
  const highest = Math.max(...orders.map(measure));
  return (
    <div
      className="relative h-24 focus-within:outline-3 focus-within:outline-offset-4 sm:h-28"
      style={{ marginTop: marks.length * MARK_HEIGHT }}
    >
      {marks.map(({ index, label }, row) => {
        const position = ((index + 0.5) / orders.length) * 100;
        const top = (row - marks.length) * MARK_HEIGHT;
        const barTop = 100 - (measure(orders[index]) / highest) * 100;
        const color = index === bestIndex ? "var(--d-best)" : "var(--d-second)";
        return (
          <span key={label} aria-hidden="true">
            <span
              className="absolute w-0.5 -translate-x-1/2"
              style={{ left: `${position}%`, top: top + MARK_HEIGHT - 4, bottom: `${100 - barTop}%`, background: color }}
            />
            {/* Shifted by its own position, so the text stays on the chart at either end */}
            <span
              className="absolute z-10 bg-(--d-panel) px-1 text-sm leading-5 font-bold whitespace-nowrap"
              style={{ left: `${position}%`, top, transform: `translateX(-${position}%)` }}
            >
              {label}
            </span>
          </span>
        );
      })}
      <div aria-hidden="true" className={cn("flex h-full items-end", orders.length > 24 ? "gap-px" : "gap-1")}>
        {orders.map((order, i) => (
          <div
            key={order.id}
            className={cn(
              "flex-1",
              i === bestIndex ? "bg-(--d-best)" : marks.some((m) => m.index === i) ? "bg-(--d-second)" : i <= step ? "bg-(--d-ink)" : "bg-(--d-line)"
            )}
            style={{ height: `${(measure(order) / highest) * 100}%` }}
          />
        ))}
      </div>
      <input
        type="range"
        min={0}
        max={orders.length - 1}
        value={step}
        onChange={(e) => onScrub(Number(e.target.value))}
        aria-label={`${noun} being shown`}
        aria-valuetext={`${noun} ${step + 1}, ${formatValue(measure(orders[step]))}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
