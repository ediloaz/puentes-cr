/**
 * Calendar dates with no time of day.
 *
 * Dates travel as `YYYY-MM-DD` strings. Arithmetic goes through UTC day
 * numbers, so results never depend on the time zone of the device.
 */

/** A calendar date as `YYYY-MM-DD`. */
export type IsoDate = string;

/** Day of the week, `0` = Sunday … `6` = Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Month number, `1` = January … `12` = December. */
export type MonthNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface CalendarDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

/** Inclusive range of calendar dates. */
export interface DateRange {
  readonly start: IsoDate;
  readonly end: IsoDate;
}

export const WEEKDAY_NAMES = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
] as const;

/** Month names as written in Costa Rica ("setiembre"). */
export const MONTH_NAMES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "setiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

const MS_PER_DAY = 86_400_000;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MIN_YEAR = 1000;
const MAX_YEAR = 9999;

export function isMonthNumber(value: number): value is MonthNumber {
  return Number.isInteger(value) && value >= 1 && value <= 12;
}

export function daysInMonth(year: number, month: MonthNumber): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function isValidCalendarDate({ year, month, day }: CalendarDate): boolean {
  return (
    Number.isInteger(year) &&
    year >= MIN_YEAR &&
    year <= MAX_YEAR &&
    isMonthNumber(month) &&
    Number.isInteger(day) &&
    day >= 1 &&
    day <= daysInMonth(year, month)
  );
}

/** Parses `YYYY-MM-DD`; throws a `RangeError` for anything else, such as `2027-02-30`. */
export function parseIsoDate(value: string): CalendarDate {
  const match = ISO_DATE_PATTERN.exec(value);
  const date = match
    ? { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
    : null;
  if (!date || !isValidCalendarDate(date)) {
    throw new RangeError(`Invalid calendar date: "${value}"`);
  }
  return date;
}

export function isIsoDate(value: string): boolean {
  const match = ISO_DATE_PATTERN.exec(value);
  return (
    match !== null &&
    isValidCalendarDate({
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
    })
  );
}

export function formatIsoDate(date: CalendarDate): IsoDate {
  if (!isValidCalendarDate(date)) {
    throw new RangeError(
      `Invalid calendar date: ${date.year}-${date.month}-${date.day}`,
    );
  }
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.year}-${pad(date.month)}-${pad(date.day)}`;
}

/** Days since 1970-01-01. */
export function toDayNumber(value: IsoDate): number {
  const { year, month, day } = parseIsoDate(value);
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

export function fromDayNumber(dayNumber: number): IsoDate {
  const date = new Date(dayNumber * MS_PER_DAY);
  return formatIsoDate({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  });
}

export function getWeekday(value: IsoDate): Weekday {
  // 1970-01-01 was a Thursday.
  return ((((toDayNumber(value) + 4) % 7) + 7) % 7) as Weekday;
}

export function addDays(value: IsoDate, days: number): IsoDate {
  return fromDayNumber(toDayNumber(value) + days);
}

/** Inclusive count of days in the range; `0` when `end` is before `start`. */
export function countDays({ start, end }: DateRange): number {
  return Math.max(0, toDayNumber(end) - toDayNumber(start) + 1);
}

/** Every date of the range, in order, both ends included. */
export function eachDayOfRange(range: DateRange): IsoDate[] {
  const first = toDayNumber(range.start);
  return Array.from({ length: countDays(range) }, (_, offset) =>
    fromDayNumber(first + offset),
  );
}

export function rangesOverlap(a: DateRange, b: DateRange): boolean {
  return a.start <= b.end && b.start <= a.end;
}

export function yearRange(year: number): DateRange {
  return {
    start: formatIsoDate({ year, month: 1, day: 1 }),
    end: formatIsoDate({ year, month: 12, day: 31 }),
  };
}

export function monthRange(year: number, month: MonthNumber): DateRange {
  return {
    start: formatIsoDate({ year, month, day: 1 }),
    end: formatIsoDate({ year, month, day: daysInMonth(year, month) }),
  };
}
