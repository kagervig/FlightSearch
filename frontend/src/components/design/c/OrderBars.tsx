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
}

const fareOf = (order: Trip) => order.price;

export function OrderBars({ orders, step, bestIndex, onScrub, measure = fareOf, formatValue = formatFare }: OrderBarsProps) {
  const highest = Math.max(...orders.map(measure));
  return (
    <div className="relative h-24 focus-within:outline-3 focus-within:outline-offset-4 sm:h-28">
      <div aria-hidden="true" className={cn("flex h-full items-end", orders.length > 24 ? "gap-px" : "gap-1")}>
        {orders.map((order, i) => (
          <div
            key={order.id}
            className={cn(
              "flex-1",
              i === bestIndex ? "bg-(--d-best)" : i <= step ? "bg-(--d-ink)" : "bg-(--d-line)"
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
        aria-label="Order being checked"
        aria-valuetext={`Order ${step + 1}, ${formatValue(measure(orders[step]))}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
