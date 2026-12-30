import {
  eachDayOfRange,
  getWeekday,
  type DateRange,
  type IsoDate,
  type Weekday,
} from "./dates";
import type { Holiday } from "./holidays";

/** Working week: Monday to Friday, or Monday to Saturday. */
export type WorkWeek = "mon-fri" | "mon-sat";

export const WORK_WEEKS: readonly WorkWeek[] = ["mon-fri", "mon-sat"];

/**
 * - `workday`: a working day under the chosen work week.
 * - `weekend`: a day off because of the work week (Sunday, and Saturday in `mon-fri`).
 * - `holiday`: an enabled holiday. It wins over `weekend`, so a holiday that
 *   falls on a weekend is still a single day off.
 */
export type DayKind = "workday" | "weekend" | "holiday";

export interface ClassifiedDay {
  readonly date: IsoDate;
  readonly weekday: Weekday;
  readonly kind: DayKind;
  /** Holiday on this date, enabled or not (`kind` says whether it is a day off). */
  readonly holiday: Holiday | null;
}

export interface DayRules {
  readonly workWeek: WorkWeek;
  /** Every holiday of the year. */
  readonly holidays: readonly Holiday[];
  /** Ids of the holidays that are actually taken off. Unknown ids are ignored. */
  readonly freeHolidayIds: ReadonlySet<string>;
}

export function isWeekendDay(weekday: Weekday, workWeek: WorkWeek): boolean {
  return weekday === 0 || (weekday === 6 && workWeek === "mon-fri");
}

export function isDayOff(day: ClassifiedDay): boolean {
  return day.kind !== "workday";
}

/** Classifies every date of the range under the given rules. */
export function classifyRange(
  range: DateRange,
  rules: DayRules,
): ClassifiedDay[] {
  const holidaysByDate = new Map(
    rules.holidays.map((holiday) => [holiday.date, holiday]),
  );

  return eachDayOfRange(range).map((date) => {
    const weekday = getWeekday(date);
    const holiday = holidaysByDate.get(date) ?? null;
    let kind: DayKind = "workday";
    if (holiday && rules.freeHolidayIds.has(holiday.id)) {
      kind = "holiday";
    } else if (isWeekendDay(weekday, rules.workWeek)) {
      kind = "weekend";
    }
    return { date, weekday, kind, holiday };
  });
}
