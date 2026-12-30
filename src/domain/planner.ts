import {
  monthRange,
  yearRange,
  isMonthNumber,
  type IsoDate,
  type MonthNumber,
} from "./dates";
import {
  classifyRange,
  isDayOff,
  WORK_WEEKS,
  type ClassifiedDay,
  type WorkWeek,
} from "./days";
import { getHolidayYear, type Holiday } from "./holidays";

export const MIN_VACATION_DAYS = 1;
export const MAX_VACATION_DAYS = 10;
export const DEFAULT_VACATION_DAYS = 3;
export const MAX_RECOMMENDATIONS = 3;

export interface PlanInput {
  /** A year with official data (see `AVAILABLE_YEARS`). */
  readonly year: number;
  /** Month to plan within; omit it to plan the whole year. */
  readonly month?: MonthNumber;
  readonly workWeek: WorkWeek;
  /** Vacation days available, from `MIN_VACATION_DAYS` to `MAX_VACATION_DAYS`. */
  readonly vacationDays: number;
  /** Ids of the holidays taken off; omit it to take every holiday off. */
  readonly freeHolidayIds?: Iterable<string>;
}

/** A stretch of consecutive days off. */
export interface Recommendation {
  readonly start: IsoDate;
  readonly end: IsoDate;
  /** Days off in a row, both ends included. */
  readonly totalDays: number;
  /** Vacation days to request: the workdays of the stretch. */
  readonly vacationDates: readonly IsoDate[];
  readonly vacationDaysUsed: number;
  /** `totalDays - vacationDaysUsed`. */
  readonly extraDays: number;
  /** Enabled holidays inside the stretch, weekends included. */
  readonly holidays: readonly Holiday[];
}

interface Candidate {
  readonly first: number;
  readonly last: number;
  readonly used: number;
}

const workCost = (day: ClassifiedDay): number => (isDayOff(day) ? 0 : 1);

/**
 * Best stretches of days off within `days`, a run of consecutive dates.
 *
 * A stretch covers each of its workdays with a vacation day, uses between one
 * and `vacationDays` of them, and is maximal: it cannot grow on either side
 * without needing one more. Stretches are ranked by most days, then fewest
 * vacation days, then earliest start, and picked in that order skipping any
 * that overlaps an earlier pick.
 *
 * Runs in O(D) to find the stretches plus O(D log D) to rank them.
 */
export function findBestStretches(
  days: readonly ClassifiedDay[],
  vacationDays: number,
  limit: number = MAX_RECOMMENDATIONS,
): Recommendation[] {
  const candidates: Candidate[] = [];
  let last = -1;
  let used = 0;

  // Two pointers: for each first day, extend as far as the budget allows.
  days.forEach((_, first) => {
    const previous = days[first - 1];
    if (previous) used -= workCost(previous);
    while (last + 1 < days.length) {
      const next = workCost(days[last + 1] as ClassifiedDay);
      if (used + next > vacationDays) break;
      last += 1;
      used += next;
    }
    // Growing to the left must need a vacation day the budget no longer has.
    const leftMaximal =
      !previous || (workCost(previous) === 1 && used === vacationDays);
    if (leftMaximal && used > 0) candidates.push({ first, last, used });
  });

  candidates.sort(
    (a, b) =>
      b.last - b.first - (a.last - a.first) ||
      a.used - b.used ||
      a.first - b.first,
  );

  const picked: Candidate[] = [];
  for (const candidate of candidates) {
    if (picked.length >= limit) break;
    const overlaps = picked.some(
      (other) => candidate.first <= other.last && other.first <= candidate.last,
    );
    if (!overlaps) picked.push(candidate);
  }

  return picked.map(({ first, last, used }) =>
    toRecommendation(days.slice(first, last + 1), used),
  );
}

function toRecommendation(
  stretch: readonly ClassifiedDay[],
  used: number,
): Recommendation {
  return {
    start: (stretch[0] as ClassifiedDay).date,
    end: (stretch[stretch.length - 1] as ClassifiedDay).date,
    totalDays: stretch.length,
    vacationDates: stretch
      .filter((day) => day.kind === "workday")
      .map((day) => day.date),
    vacationDaysUsed: used,
    extraDays: stretch.length - used,
    holidays: stretch.flatMap((day) =>
      day.kind === "holiday" && day.holiday ? [day.holiday] : [],
    ),
  };
}

/**
 * Up to `limit` recommendations for the configuration, best first.
 * Returns an empty list when nothing fits. Throws a `RangeError` for invalid input.
 */
export function recommendVacations(
  input: PlanInput,
  limit: number = MAX_RECOMMENDATIONS,
): Recommendation[] {
  const { year, month, workWeek, vacationDays, freeHolidayIds } = input;
  const holidayYear = getHolidayYear(year);
  if (!holidayYear) {
    throw new RangeError(`No official holiday data for ${year}`);
  }
  if (month !== undefined && !isMonthNumber(month)) {
    throw new RangeError(`Invalid month: ${month}`);
  }
  if (!WORK_WEEKS.includes(workWeek)) {
    throw new RangeError(`Invalid work week: ${workWeek}`);
  }
  if (
    !Number.isInteger(vacationDays) ||
    vacationDays < MIN_VACATION_DAYS ||
    vacationDays > MAX_VACATION_DAYS
  ) {
    throw new RangeError(`Invalid number of vacation days: ${vacationDays}`);
  }

  const range = month === undefined ? yearRange(year) : monthRange(year, month);
  const days = classifyRange(range, {
    workWeek,
    holidays: holidayYear.holidays,
    freeHolidayIds: new Set(
      freeHolidayIds ?? holidayYear.holidays.map(({ id }) => id),
    ),
  });
  return findBestStretches(days, vacationDays, limit);
}
