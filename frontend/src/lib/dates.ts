/** Dates as ISO days ("2027-02-12") and clock times, kept free of the viewer's time zone. */

/** Adds days to a YYYY-MM-DD date in UTC, so the result doesn't depend on the viewer's time zone. */
export function shiftIsoDate(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Today in the viewer's own time zone, as YYYY-MM-DD. */
export function todayIso(): string {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

const FRIDAY = 5;

/** The Friday after this day. On a Friday that is next week's, because the day's flights may have left. */
export function nextFriday(isoDate: string): string {
  const weekday = new Date(`${isoDate}T00:00:00Z`).getUTCDay();
  return shiftIsoDate(isoDate, ((FRIDAY - weekday + 6) % 7) + 1);
}

export function formatDay(isoDate: string, options: Intl.DateTimeFormatOptions = {}): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...options,
    timeZone: "UTC",
  });
}

export function formatClock(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}
