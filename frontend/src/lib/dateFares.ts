/**
 * Turns the quiet-day fare in the database into the fare for one date, by adding a surcharge for the season, the day
 * of the week and holidays. The same flight on the same date always costs the same.
 */

import { hashUnit } from "./utils";

export interface FarePlace {
  lat: number;
  country: string;
}

type Season = "northern" | "southern" | "tropical";

interface DayRates {
  season: Record<Season, number>;
  weekday: number;
  isChristmas: boolean;
  isThanksgiving: boolean;
  isLunarNewYear: boolean;
  isEaster: boolean;
}

const HIGHEST_SURCHARGE = 1.9;
const TROPICS_LATITUDE = 23.5;

// One value per month, for the middle of it. Days in between are blended so that no month starts with a jump.
const SEASONS: Record<Season, number[]> = {
  northern: [1.0, 1.0, 1.05, 1.1, 1.14, 1.27, 1.38, 1.36, 1.14, 1.08, 1.0, 1.08],
  southern: [1.34, 1.18, 1.08, 1.08, 1.0, 1.03, 1.08, 1.02, 1.08, 1.08, 1.1, 1.3],
  tropical: [1.2, 1.18, 1.14, 1.06, 1.0, 1.04, 1.12, 1.1, 1.0, 1.0, 1.06, 1.2],
};
// Sunday to Saturday
const WEEKDAYS = [1.15, 1.06, 1.0, 1.0, 1.05, 1.15, 1.07];

const CHRISTMAS = 1.35;
const THANKSGIVING = 1.35;
const LUNAR_NEW_YEAR = 1.35;
const EASTER = 1.2;
const LUNAR_NEW_YEAR_DAYS_EITHER_SIDE = 7;
// Later years go without this surcharge until they are listed
const LUNAR_NEW_YEARS = ["2026-02-17", "2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03", "2031-01-23"];
const LUNAR_NEW_YEAR_COUNTRIES = new Set([
  "China", "Hong Kong", "Macau", "Malaysia", "Singapore", "South Korea", "Taiwan", "Vietnam",
]);
const THANKSGIVING_COUNTRY = "United States";

const LARGEST_DAILY_VARIATION = 0.06;
const DAY_MS = 24 * 60 * 60 * 1000;
const THURSDAY = 4;

const ratesByDate = new Map<string, DayRates>();

/** The fare in whole dollars for the date. */
export function fareOn(quietDayFare: number, flightNumber: string, origin: FarePlace, destination: FarePlace, date: string): number {
  const rates = ratesOn(date);
  // Both ends count, because a flight home from Rome in August is as busy as the flight there
  const season = (rates.season[seasonAt(origin)] + rates.season[seasonAt(destination)]) / 2;
  const variation = 1 + LARGEST_DAILY_VARIATION * hashUnit(`${flightNumber}${date}`);
  const surcharge = season * rates.weekday * holiday(rates, origin.country, destination.country) * variation;
  // Rounding down keeps the most expensive day within the limit
  return Math.floor(quietDayFare * Math.min(surcharge, HIGHEST_SURCHARGE));
}

function seasonAt({ lat }: FarePlace): Season {
  if (Math.abs(lat) < TROPICS_LATITUDE) return "tropical";
  return lat > 0 ? "northern" : "southern";
}

function holiday(rates: DayRates, ...countries: string[]): number {
  if (rates.isChristmas) return CHRISTMAS;
  if (rates.isThanksgiving && countries.includes(THANKSGIVING_COUNTRY)) return THANKSGIVING;
  if (rates.isLunarNewYear && countries.some((country) => LUNAR_NEW_YEAR_COUNTRIES.has(country))) return LUNAR_NEW_YEAR;
  return rates.isEaster ? EASTER : 1;
}

/** Everything about a date that doesn't depend on the flight, worked out once because a search asks for it thousands of times. */
function ratesOn(date: string): DayRates {
  const known = ratesByDate.get(date);
  if (known) return known;
  const [year, month, day] = date.split("-").map(Number);
  const time = Date.UTC(year, month - 1, day);
  const daysAfter = (other: number) => (time - other) / DAY_MS;
  const isWithin = (other: number, first: number, last: number) => daysAfter(other) >= first && daysAfter(other) <= last;
  const rates: DayRates = {
    season: {
      northern: seasonOn(SEASONS.northern, year, month, day),
      southern: seasonOn(SEASONS.southern, year, month, day),
      tropical: seasonOn(SEASONS.tropical, year, month, day),
    },
    weekday: WEEKDAYS[new Date(time).getUTCDay()],
    isChristmas: (month === 12 && day >= 18) || (month === 1 && day <= 4),
    // From the Tuesday before to the Monday after
    isThanksgiving: isWithin(thanksgiving(year), -2, 4),
    isLunarNewYear: LUNAR_NEW_YEARS.some((newYear) =>
      isWithin(Date.parse(newYear), -LUNAR_NEW_YEAR_DAYS_EITHER_SIDE, LUNAR_NEW_YEAR_DAYS_EITHER_SIDE)
    ),
    // From the Thursday before to the Tuesday after
    isEaster: isWithin(easterSunday(year), -3, 2),
  };
  ratesByDate.set(date, rates);
  return rates;
}

function seasonOn(months: number[], year: number, month: number, day: number): number {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const fromMiddle = (day - (daysInMonth + 1) / 2) / daysInMonth;
  const current = months[month - 1];
  const neighbor = months[(month - 1 + (fromMiddle < 0 ? 11 : 1)) % 12];
  return current + (neighbor - current) * Math.abs(fromMiddle);
}

/** The fourth Thursday in November. */
function thanksgiving(year: number): number {
  const firstWeekday = new Date(Date.UTC(year, 10, 1)).getUTCDay();
  return Date.UTC(year, 10, 1 + ((THURSDAY - firstWeekday + 7) % 7) + 21);
}

/** The "anonymous Gregorian" method, whose steps have no everyday meaning. */
function easterSunday(year: number): number {
  const div = (a: number, b: number) => Math.floor(a / b);
  const a = year % 19;
  const b = div(year, 100);
  const c = year % 100;
  const d = (19 * a + b - div(b, 4) - div(b - div(b + 8, 25) + 1, 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * div(c, 4) - d - (c % 4)) % 7;
  const f = d + e - 7 * div(a + 11 * d + 22 * e, 451) + 114;
  return Date.UTC(year, div(f, 31) - 1, (f % 31) + 1);
}
