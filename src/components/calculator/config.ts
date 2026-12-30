import {
  AVAILABLE_YEARS,
  DEFAULT_VACATION_DAYS,
  getHolidayYear,
  type Holiday,
  type MonthNumber,
  type PlanInput,
  type WorkWeek,
} from "@/domain";

/** Everything the person can configure. The planner result derives from it. */
export interface CalculatorConfig {
  /** Vacation days available, 1 to 10. */
  readonly vacationDays: number;
  /** A year with official data. */
  readonly year: number;
  /** Month to plan within; `null` plans the whole year. */
  readonly month: MonthNumber | null;
  readonly workWeek: WorkWeek;
  /**
   * Holidays the person works. Stored as the exceptions so that every
   * holiday is a day off by default, also those of a year added later.
   */
  readonly workedHolidayIds: ReadonlySet<string>;
}

export const LATEST_YEAR = Math.max(...AVAILABLE_YEARS);

/** The configuration of the first paint, identical in the static HTML and the client. */
export const DEFAULT_CONFIG: CalculatorConfig = {
  vacationDays: DEFAULT_VACATION_DAYS,
  year: LATEST_YEAR,
  month: null,
  workWeek: "mon-fri",
  workedHolidayIds: new Set(),
};

export function holidaysOf(year: number): readonly Holiday[] {
  return getHolidayYear(year)?.holidays ?? [];
}

export function freeHolidayIdsOf(config: CalculatorConfig): Set<string> {
  return new Set(
    holidaysOf(config.year)
      .map(({ id }) => id)
      .filter((id) => !config.workedHolidayIds.has(id)),
  );
}

export function toPlanInput(config: CalculatorConfig): PlanInput {
  const { year, month, workWeek, vacationDays } = config;
  const freeHolidayIds = freeHolidayIdsOf(config);
  return month === null
    ? { year, workWeek, vacationDays, freeHolidayIds }
    : { year, month, workWeek, vacationDays, freeHolidayIds };
}
