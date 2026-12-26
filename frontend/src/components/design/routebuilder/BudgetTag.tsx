/** Says whether a fare fits what's left of the budget, in words as well as green or red. */

import { formatFare } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

interface BudgetTagProps {
  /** Negative when over budget. */
  left: number;
  className?: string;
}

export function BudgetTag({ left, className }: BudgetTagProps) {
  const isOver = left < 0;
  return (
    <span
      className={cn(
        "inline-block rounded-full px-3 py-0.5 text-sm font-bold whitespace-nowrap",
        isOver ? "bg-(--d-bad) text-(--d-on-bad)" : "bg-(--d-good) text-(--d-on-good)",
        className
      )}
    >
      {isOver ? `${formatFare(-left)} over budget` : "Within budget"}
    </span>
  );
}
