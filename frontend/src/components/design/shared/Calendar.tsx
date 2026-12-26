"use client";

/**
 * One month to pick a departure day from, or every month on sale after pressing the month's name.
 * Arrow keys move by day and week, Page Up and Page Down by month.
 */

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { bookableMonths, clampDate, latestDeparture, moveByKey, shiftMonth, weeksOf } from "@/lib/calendar";
import { formatDay, shiftIsoDate, todayIso } from "@/lib/sampleRouting";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const ARROW = "flex h-11 w-11 items-center justify-center rounded-full hover:bg-(--d-panel) disabled:opacity-30 disabled:hover:bg-transparent";

/** The month grid, laid out to fill the same space as the days. */
function MonthList({ today, current, onPick }: { today: string; current: string; onPick: (month: string) => void }) {
  return (
    <ul aria-label="Months" className="grid min-h-[17.75rem] grid-cols-3 gap-2 p-4">
      {bookableMonths(today).map((month) => (
        <li key={month} className="flex">
          <button
            type="button"
            data-month={month}
            aria-current={month === current ? "true" : undefined}
            onClick={() => onPick(month)}
            className={cn(
              "w-full rounded-xl leading-tight",
              month === current ? "bg-(--d-ink) text-(--d-panel)" : "hover:bg-(--d-ground)"
            )}
          >
            <span className="block text-lg font-bold">{formatDay(`${month}-01`, { day: undefined })}</span>{" "}
            <span className="text-sm">{month.slice(0, 4)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

interface CalendarProps {
  value: string;
  onPick: (date: string) => void;
  /** Marks the days away after the chosen date, for trips of a known length. */
  nights?: number;
}

export function Calendar({ value, onPick, nights = 0 }: CalendarProps) {
  const [today] = useState(todayIso);
  const latest = latestDeparture(today);
  // The day the keyboard is on, which also decides the month shown
  const [cursor, setCursor] = useState(() => clampDate(value, today, latest));
  const [isChoosingMonth, setIsChoosingMonth] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const month = cursor.slice(0, 7);
  const lastDay = shiftIsoDate(value, nights);

  /** Draws the change first, because the target may be in a month or view that isn't on screen yet. */
  function moveFocus(change: () => void, selector: string) {
    flushSync(change);
    ref.current?.querySelector<HTMLElement>(selector)?.focus();
  }

  function goToMonth(next: string) {
    const day = clampDate(`${next}-01`, today, latest);
    moveFocus(() => {
      setCursor(day);
      setIsChoosingMonth(false);
    }, `[data-date="${day}"]`);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    const next = moveByKey(cursor, e.key, today, latest);
    if (!next) return;
    e.preventDefault();
    moveFocus(() => setCursor(next), `[data-date="${next}"]`);
  }

  return (
    <div ref={ref} className="sm:w-[21.5rem]">
      <div className="flex items-center justify-between bg-(--d-ground) px-3 py-3">
        <button
          type="button"
          aria-label="Previous month"
          disabled={month <= today.slice(0, 7)}
          onClick={() => setCursor(clampDate(shiftMonth(cursor, -1), today, latest))}
          className={cn(ARROW, isChoosingMonth && "invisible")}
        >
          <ChevronLeft aria-hidden="true" className="h-6 w-6" />
        </button>
        <button
          type="button"
          aria-expanded={isChoosingMonth}
          onClick={() =>
            isChoosingMonth
              ? setIsChoosingMonth(false)
              : moveFocus(() => setIsChoosingMonth(true), `[data-month="${month}"]`)
          }
          className="rounded-xl px-4 py-1 text-center leading-tight hover:bg-(--d-panel)"
        >
          <span aria-live="polite">
            <span className="design-display flex items-center gap-1 text-2xl font-bold">
              {formatDay(cursor, { day: undefined, month: "long" })}
              <ChevronDown aria-hidden="true" className={cn("h-5 w-5", isChoosingMonth && "rotate-180")} />
            </span>{" "}
            <span className="font-semibold">{cursor.slice(0, 4)}</span>
          </span>
          <span className="sr-only">, choose a month</span>
        </button>
        <button
          type="button"
          aria-label="Next month"
          disabled={month >= latest.slice(0, 7)}
          onClick={() => setCursor(clampDate(shiftMonth(cursor, 1), today, latest))}
          className={cn(ARROW, isChoosingMonth && "invisible")}
        >
          <ChevronRight aria-hidden="true" className="h-6 w-6" />
        </button>
      </div>
      {isChoosingMonth ? (
        <MonthList today={today} current={month} onPick={goToMonth} />
      ) : (
        // Tall enough for five weeks, so the panel rarely changes size from month to month
        <div className="min-h-[17.75rem] px-4 pt-3 pb-2">
          <table role="grid" onKeyDown={handleKeyDown} className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-0.5">
            <thead>
              <tr>
                {WEEKDAYS.map((day) => (
                  <th key={day} scope="col" abbr={day} className="h-8 text-center text-sm font-semibold text-(--d-soft)">{day.slice(0, 2)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeksOf(cursor).map((week, i) => (
                <tr key={i}>
                  {week.map((date, weekday) => {
                    if (!date) return <td key={weekday} />;
                    const isPicked = date === value;
                    const isAway = nights > 0 && date >= value && date <= lastDay;
                    return (
                      <td
                        key={weekday}
                        aria-selected={isPicked}
                        className={cn("p-0", isAway && "bg-(--d-mark)", isAway && isPicked && "rounded-l-xl", isAway && date === lastDay && "rounded-r-xl")}
                      >
                        <button
                          type="button"
                          data-date={date}
                          data-autofocus={date === cursor || undefined}
                          tabIndex={date === cursor ? 0 : -1}
                          disabled={date < today || date > latest}
                          aria-label={formatDay(date, { weekday: "long", month: "long", year: "numeric" })}
                          aria-current={date === today ? "date" : undefined}
                          onClick={() => onPick(date)}
                          className={cn(
                            "relative flex h-11 w-full items-center justify-center rounded-xl font-semibold tabular-nums focus-visible:-outline-offset-3",
                            "disabled:font-normal disabled:text-(--d-soft) disabled:opacity-50",
                            isPicked ? "bg-(--d-ink) text-(--d-panel) focus-visible:outline-offset-2" : "enabled:hover:bg-(--d-ground)"
                          )}
                        >
                          {Number(date.slice(8))}
                          {date === today && <span aria-hidden="true" className="absolute bottom-1.5 h-1 w-4 rounded-full bg-(--d-action)" />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {nights > 0 && (
        <p className="border-t border-(--d-line) px-5 py-3">
          <strong>{nights} nights away</strong>, home {formatDay(lastDay, { weekday: "short" })}
        </p>
      )}
    </div>
  );
}
