import { DAY_STATES, type DayState } from "@/components/ui/day-state";
import {
  addDays,
  classifyRange,
  formatLongDate,
  getWeekday,
  isMonthNumber,
  MONTH_NAMES,
  monthRange,
  parseIsoDate,
  type DayRules,
  type Holiday,
  type IsoDate,
  type MonthNumber,
  type Weekday,
} from "@/domain";

/** State drawn in a day cell; being part of the period is a separate band. */
export type CalendarDayState = Exclude<DayState, "period">;

export interface CalendarDay {
  readonly date: IsoDate;
  readonly day: number;
  readonly state: CalendarDayState;
  readonly inPeriod: boolean;
  /** Holiday on this date, also when the person works it. */
  readonly holiday: Holiday | null;
}

/** Monday-first weeks; `null` pads the days of other months. */
export type CalendarWeek = readonly (CalendarDay | null)[];

export interface CalendarMonth {
  /** `2027-03` */
  readonly key: string;
  /** `marzo 2027` */
  readonly title: string;
  readonly weeks: readonly CalendarWeek[];
}

export interface MonthRef {
  readonly year: number;
  readonly month: MonthNumber;
}

/** The period drawn on the calendar. */
export interface CalendarPeriod {
  readonly start: IsoDate;
  readonly end: IsoDate;
  readonly vacationDates: readonly IsoDate[];
}

const DAYS_PER_WEEK = 7;

/** Column of the weekday in a Monday-first week. */
export const mondayIndex = (weekday: Weekday): number => (weekday + 6) % 7;

/** Every month touched by the dates, in order. */
export function monthsBetween(start: IsoDate, end: IsoDate): MonthRef[] {
  const to = parseIsoDate(end);
  const months: MonthRef[] = [];
  let { year, month } = parseIsoDate(start);
  while (year < to.year || (year === to.year && month <= to.month)) {
    if (isMonthNumber(month)) months.push({ year, month });
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return months;
}

export function buildMonth(
  { year, month }: MonthRef,
  rules: DayRules,
  period: CalendarPeriod | null,
): CalendarMonth {
  const vacation = new Set(period?.vacationDates);
  const days = classifyRange(monthRange(year, month), rules);
  const first = days[0];
  const cells: (CalendarDay | null)[] = Array.from(
    { length: first ? mondayIndex(first.weekday) : 0 },
    () => null,
  );

  for (const { date, kind, holiday } of days) {
    cells.push({
      date,
      day: parseIsoDate(date).day,
      state: vacation.has(date) ? "vacation" : kind,
      inPeriod: period !== null && date >= period.start && date <= period.end,
      holiday,
    });
  }
  while (cells.length % DAYS_PER_WEEK !== 0) cells.push(null);

  const weeks: CalendarWeek[] = [];
  for (let index = 0; index < cells.length; index += DAYS_PER_WEEK) {
    weeks.push(cells.slice(index, index + DAYS_PER_WEEK));
  }

  return {
    key: `${year}-${String(month).padStart(2, "0")}`,
    title: `${MONTH_NAMES[month - 1]} ${year}`,
    weeks,
  };
}

/** The facts about a day, in reading order. */
function dayFacts(day: CalendarDay, style: "spoken" | "label"): string[] {
  const facts = [DAY_STATES[day.state][style]];
  if (day.holiday) {
    facts.push(
      day.state === "holiday"
        ? day.holiday.name
        : `${day.holiday.name} (feriado que trabajás)`,
    );
  }
  if (day.inPeriod && day.state !== "vacation") {
    facts.push(DAY_STATES.period[style]);
  }
  return facts;
}

/** Accessible name of a day: `martes 23 de marzo de 2027: vacación sugerida`. */
export function dayLabel(day: CalendarDay): string {
  return `${formatLongDate(day.date)}: ${dayFacts(day, "spoken").join(", ")}`;
}

/** Visible detail of a day: `Feriado libre · Jueves Santo · Período completo`. */
export function dayDetail(day: CalendarDay): string {
  return dayFacts(day, "label").join(" · ");
}

const NAVIGATION: Record<string, (date: IsoDate) => IsoDate> = {
  ArrowLeft: (date) => addDays(date, -1),
  ArrowRight: (date) => addDays(date, 1),
  ArrowUp: (date) => addDays(date, -DAYS_PER_WEEK),
  ArrowDown: (date) => addDays(date, DAYS_PER_WEEK),
  Home: (date) => addDays(date, -mondayIndex(getWeekday(date))),
  End: (date) => addDays(date, 6 - mondayIndex(getWeekday(date))),
};

/** Date reached from `date` with a navigation key, or `null` for other keys. */
export function moveDate(date: IsoDate, key: string): IsoDate | null {
  return NAVIGATION[key]?.(date) ?? null;
}
