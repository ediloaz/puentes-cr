import { HOLIDAY_YEARS, type HolidayYear } from "@/data/holidays";

export type { Holiday, HolidayPay, HolidayYear } from "@/data/holidays";

/** Years with official holiday data, oldest first. */
export const AVAILABLE_YEARS: readonly number[] = HOLIDAY_YEARS.map(
  ({ year }) => year,
);

export function isAvailableYear(year: number): boolean {
  return AVAILABLE_YEARS.includes(year);
}

/** Official data for the year, or `undefined` when there is none. */
export function getHolidayYear(year: number): HolidayYear | undefined {
  return HOLIDAY_YEARS.find((entry) => entry.year === year);
}
