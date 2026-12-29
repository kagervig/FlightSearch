/** Three days slide along the week to the weekend, then the cheapest return fares arrive. */

import { memo } from "react";
import { cityOf } from "@/lib/airports";
import { formatMoney } from "@/lib/currency";
import { formatDay, shiftIsoDate } from "@/lib/dates";
import { WEEKEND_NIGHTS } from "@/lib/homeExamples";
import type { WeekendOption } from "@/lib/routePlan";
import { cn } from "@/lib/utils";

const FRIDAY_INDEX = 4;
const SLIDE_MS = 300;
const FARES_START_MS = 1500;
const FARE_MS = 320;
const FARES_ON_PHONE = 3;

export const WEEKEND_LENGTH = 5000;

export const weekdayOf = (date: string) => formatDay(date, { weekday: "short", day: undefined, month: undefined });

interface WeekendPictureProps {
  friday: string;
  options: WeekendOption[];
  clock: number;
}

export const WeekendPicture = memo(function WeekendPicture({ friday, options, clock }: WeekendPictureProps) {
  const firstDay = Math.min(FRIDAY_INDEX, Math.floor(clock / SLIDE_MS));
  const week = Array.from({ length: 7 }, (_, i) => shiftIsoDate(friday, i - FRIDAY_INDEX));
  return (
    <div className="px-6 pt-6">
      <ol className="grid grid-cols-7 gap-1.5 text-center font-semibold">
        {week.map((date, i) => (
          <li
            key={date}
            className={cn(
              "rounded-xl py-2 transition-colors",
              i >= firstDay && i <= firstDay + WEEKEND_NIGHTS ? "bg-(--d-ink) text-(--d-panel)" : "bg-(--d-line)/40"
            )}
          >
            <span className="block text-sm">{weekdayOf(date)}</span>
            <span className="display-type block text-[1.4rem] leading-tight font-bold">{formatDay(date, { month: undefined })}</span>
          </li>
        ))}
      </ol>
      <ul className="mt-3">
        {options.map(({ out, back, price }, i) => (
          <li
            key={out.to}
            className={cn(
              "flex justify-between gap-3 border-b border-(--d-line) py-2 transition duration-200 sm:py-2.5",
              // A phone has room for the tool buttons underneath only if the list is short
              i >= FARES_ON_PHONE && "max-sm:hidden",
              clock < FARES_START_MS + i * FARE_MS && "-translate-x-3 opacity-0"
            )}
          >
            <span className="min-w-0">
              <b>{cityOf(out.to)}</b>, {weekdayOf(out.date)} {out.departureTime} to {weekdayOf(back.arrivalDate)} {back.arriveTime}
            </span>
            <b>{formatMoney(price)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
});
