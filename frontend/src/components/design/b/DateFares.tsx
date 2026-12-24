"use client";

/** Cheapest total for two weeks of departure dates, from the Monday of the chosen week. */

import { useMemo } from "react";
import type { TripPlan } from "@/components/design/shared/useTripPlan";
import { cheapestByDepartureDate, formatDay, formatFare, shiftIsoDate } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

const DAYS_SHOWN = 14;

function mondayOf(isoDate: string): string {
  const weekday = new Date(`${isoDate}T00:00:00Z`).getUTCDay();
  return shiftIsoDate(isoDate, -((weekday + 6) % 7));
}

export function DateFares({ plan }: { plan: TripPlan }) {
  const { home, stops, date } = plan;
  const monday = mondayOf(date);
  const days = useMemo(() => cheapestByDepartureDate(home, stops, monday, DAYS_SHOWN), [home, stops, monday]);
  const prices = days.map((d) => d.price);
  const [min, max] = [Math.min(...prices), Math.max(...prices)];

  return (
    <div className="overflow-x-auto">
      <ol className="design-display flex min-w-[760px] items-end gap-1">
        {days.map(({ date: day, price }) => {
          const isChosen = day === date;
          return (
            <li key={day} className="flex-1">
              <button
                type="button"
                aria-pressed={isChosen}
                onClick={() => plan.setDate(day)}
                className="group flex w-full flex-col items-center justify-end text-lg"
              >
                <span className="font-bold tabular-nums">{formatFare(price)}</span>
                <span
                  className={cn("w-full border-2 border-(--d-ink)", price === min ? "bg-(--d-mark)" : isChosen ? "bg-(--d-ink)" : "group-hover:bg-(--d-line)")}
                  style={{ height: `${(price / max) * 130}px` }}
                />
                <span className={cn("mt-1 leading-tight", isChosen && "font-bold underline underline-offset-4")}>
                  {formatDay(day, { weekday: "short" })}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
