/** Month layout and keyboard movement for the date picker. Dates are ISO days, and weeks start on Monday. */

import { shiftIsoDate } from "./sampleRouting";

const DAYS_IN_WEEK = 7;
const SEARCH_WINDOW_MONTHS = 11;

/** Days since Monday. */
function weekdayOf(date: string): number {
  return (new Date(`${date}T00:00:00Z`).getUTCDay() + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** The weeks of the month a date falls in, with null for days of the months either side. */
export function weeksOf(date: string): (string | null)[][] {
  const [year, month] = date.split("-").map(Number);
  const first = `${date.slice(0, 7)}-01`;
  const lead = weekdayOf(first);
  const count = daysInMonth(year, month);
  return Array.from({ length: Math.ceil((lead + count) / DAYS_IN_WEEK) }, (_, week) =>
    Array.from({ length: DAYS_IN_WEEK }, (_, weekday) => {
      const day = week * DAYS_IN_WEEK + weekday - lead;
      return day >= 0 && day < count ? shiftIsoDate(first, day) : null;
    })
  );
}

/** The same day in another month, or that month's last day if it is shorter. */
export function shiftMonth(date: string, months: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = daysInMonth(first.getUTCFullYear(), first.getUTCMonth() + 1);
  return shiftIsoDate(first.toISOString().slice(0, 10), Math.min(day, lastDay) - 1);
}

/** The last day a trip can be searched for. */
export function latestDeparture(today: string): string {
  return shiftMonth(today, SEARCH_WINDOW_MONTHS);
}

/** Every month with a day that can be searched, as in "2027-02". */
export function bookableMonths(today: string): string[] {
  return Array.from({ length: SEARCH_WINDOW_MONTHS + 1 }, (_, i) => shiftMonth(today, i).slice(0, 7));
}

export function clampDate(date: string, earliest: string, latest: string): string {
  if (date < earliest) return earliest;
  return date > latest ? latest : date;
}

/** Where a key press moves to, kept between `earliest` and `latest`. Null when the key doesn't move. */
export function moveByKey(date: string, key: string, earliest: string, latest: string): string | null {
  const moves: Record<string, () => string> = {
    ArrowLeft: () => shiftIsoDate(date, -1),
    ArrowRight: () => shiftIsoDate(date, 1),
    ArrowUp: () => shiftIsoDate(date, -DAYS_IN_WEEK),
    ArrowDown: () => shiftIsoDate(date, DAYS_IN_WEEK),
    Home: () => shiftIsoDate(date, -weekdayOf(date)),
    End: () => shiftIsoDate(date, DAYS_IN_WEEK - 1 - weekdayOf(date)),
    PageUp: () => shiftMonth(date, -1),
    PageDown: () => shiftMonth(date, 1),
  };
  return moves[key] ? clampDate(moves[key](), earliest, latest) : null;
}
