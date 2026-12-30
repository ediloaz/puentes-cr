import {
  addDays,
  getWeekday,
  isMonthNumber,
  parseIsoDate,
  yearRange,
  type IsoDate,
  type MonthNumber,
  type Weekday,
} from "./dates";
import {
  classifyRange,
  isDayOff,
  type ClassifiedDay,
  type WorkWeek,
} from "./days";
import {
  AVAILABLE_YEARS,
  getHolidayYear,
  isAvailableYear,
  type Holiday,
  type HolidayPay,
  type HolidayYear,
} from "./holidays";
import {
  MAX_RECOMMENDATIONS,
  recommendVacations,
  type Recommendation,
} from "./planner";

/** The yearly content pages, one search intent each. */
export type ContentPageKind = "holidays" | "holy-week" | "bridges";

export const CONTENT_PAGE_KINDS: readonly ContentPageKind[] = [
  "holidays",
  "holy-week",
  "bridges",
];

const SLUG_PREFIXES: Record<ContentPageKind, string> = {
  holidays: "feriados-costa-rica",
  "holy-week": "semana-santa",
  bridges: "puentes",
};

export interface ContentPage {
  readonly kind: ContentPageKind;
  readonly year: number;
}

/** `feriados-costa-rica-2027` */
export function contentPageSlug({ kind, year }: ContentPage): string {
  return `${SLUG_PREFIXES[kind]}-${year}`;
}

/** `/feriados-costa-rica-2027` */
export function contentPagePath(page: ContentPage): string {
  return `/${contentPageSlug(page)}`;
}

/** The page behind a slug, or `null` when the kind is unknown or the year has no data. */
export function parseContentSlug(slug: string): ContentPage | null {
  const match = /^([a-z-]+)-(\d{4})$/.exec(slug);
  if (!match) return null;
  const [, prefix, yearText] = match;
  const kind = CONTENT_PAGE_KINDS.find(
    (candidate) => SLUG_PREFIXES[candidate] === prefix,
  );
  const year = Number(yearText);
  return kind && isAvailableYear(year) ? { kind, year } : null;
}

/** Every content page of every year with data, oldest year first. */
export function contentPages(): ContentPage[] {
  return AVAILABLE_YEARS.flatMap((year) =>
    CONTENT_PAGE_KINDS.map((kind) => ({ kind, year })),
  );
}

function holidayYearOf(year: number): HolidayYear {
  const data = getHolidayYear(year);
  if (!data) throw new RangeError(`No official holiday data for ${year}`);
  return data;
}

/** One row of the yearly holiday table. */
export interface HolidayRow {
  readonly holiday: Holiday;
  readonly weekday: Weekday;
  /** Falls on a Saturday or a Sunday. */
  readonly onWeekend: boolean;
  readonly pay: HolidayPay;
}

/** The holidays of a year with their weekday and pay. Throws a `RangeError` without data. */
export function holidayCalendar(year: number): HolidayRow[] {
  const data = holidayYearOf(year);
  return data.holidays.map((holiday) => {
    const weekday = getWeekday(holiday.date);
    const pay = data.pay[holiday.id];
    if (!pay) throw new RangeError(`No pay data for ${holiday.id}`);
    return { holiday, weekday, onWeekend: weekday === 0 || weekday === 6, pay };
  });
}

/** The days of Holy Week. Only Thursday and Friday are public holidays. */
export interface HolyWeek {
  readonly palmSunday: IsoDate;
  readonly holyThursday: Holiday;
  readonly goodFriday: Holiday;
  readonly easterSunday: IsoDate;
  /** Month of Holy Thursday: the one the calculator plans within. */
  readonly month: MonthNumber;
}

/** Holy Week of a year, from its official holidays; `null` when they are missing. */
export function holyWeekOf(year: number): HolyWeek | null {
  const holidays = holidayYearOf(year).holidays;
  const holyThursday = holidays.find(({ id }) => id === "jueves-santo");
  const goodFriday = holidays.find(({ id }) => id === "viernes-santo");
  const month = holyThursday && parseIsoDate(holyThursday.date).month;
  if (!holyThursday || !goodFriday || !month || !isMonthNumber(month)) {
    return null;
  }
  return {
    palmSunday: addDays(holyThursday.date, -4),
    holyThursday,
    goodFriday,
    easterSunday: addDays(holyThursday.date, 3),
    month,
  };
}

/** How to stretch Holy Week with a number of vacation days and a work week. */
export interface HolyWeekPlan {
  readonly workWeek: WorkWeek;
  readonly vacationDays: number;
  /** Best stretch of the month that includes the holidays, or `null` if none. */
  readonly recommendation: Recommendation | null;
}

/**
 * Plans Holy Week the way the calculator does for its month, with every
 * holiday off. The stretch must contain Holy Thursday or Good Friday.
 */
export function holyWeekPlans(
  year: number,
  workWeeks: readonly WorkWeek[],
  vacationDayOptions: readonly number[],
): HolyWeekPlan[] {
  const holyWeek = holyWeekOf(year);
  if (!holyWeek) return [];
  const { holyThursday, goodFriday, month } = holyWeek;
  return workWeeks.flatMap((workWeek) =>
    vacationDayOptions.map((vacationDays) => {
      // Every non-overlapping stretch of the month, so a better one elsewhere
      // in the month cannot hide the Holy Week one.
      const stretches = recommendVacations(
        { year, month, workWeek, vacationDays },
        31,
      );
      const recommendation =
        stretches.find(
          ({ start, end }) =>
            start <= goodFriday.date && end >= holyThursday.date,
        ) ?? null;
      return { workWeek, vacationDays, recommendation };
    }),
  );
}

/** The best stretches of a whole year for one amount of vacation days. */
export interface BudgetBreaks {
  readonly vacationDays: number;
  readonly recommendations: readonly Recommendation[];
}

/** The calculator's whole-year result, every holiday off, for each amount of days. */
export function breaksByBudget(
  year: number,
  workWeek: WorkWeek,
  vacationDayOptions: readonly number[],
  limit: number = MAX_RECOMMENDATIONS,
): BudgetBreaks[] {
  return vacationDayOptions.map((vacationDays) => ({
    vacationDays,
    recommendations: recommendVacations(
      { year, workWeek, vacationDays },
      limit,
    ),
  }));
}

/** Days off in a row around a holiday, with no vacation days at all. */
export interface LongWeekend {
  readonly start: IsoDate;
  readonly end: IsoDate;
  readonly totalDays: number;
  readonly holidays: readonly Holiday[];
}

/** Stretches of three or more days off that include a holiday, every holiday off. */
export function longWeekends(year: number, workWeek: WorkWeek): LongWeekend[] {
  const { holidays } = holidayYearOf(year);
  const days = classifyRange(yearRange(year), {
    workWeek,
    holidays,
    freeHolidayIds: new Set(holidays.map(({ id }) => id)),
  });

  const runs: ClassifiedDay[][] = [];
  let run: ClassifiedDay[] = [];
  for (const day of [...days, null]) {
    if (day && isDayOff(day)) {
      run.push(day);
      continue;
    }
    if (run.length > 0) runs.push(run);
    run = [];
  }

  return runs.flatMap((stretch) => {
    const found = stretch.flatMap((day) =>
      day.kind === "holiday" && day.holiday ? [day.holiday] : [],
    );
    const first = stretch[0];
    const last = stretch[stretch.length - 1];
    return stretch.length >= 3 && found.length > 0 && first && last
      ? [
          {
            start: first.date,
            end: last.date,
            totalDays: stretch.length,
            holidays: found,
          },
        ]
      : [];
  });
}
