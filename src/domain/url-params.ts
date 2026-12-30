import { isMonthNumber, type MonthNumber } from "./dates";
import { AVAILABLE_YEARS, getHolidayYear, isAvailableYear } from "./holidays";
import {
  DEFAULT_VACATION_DAYS,
  MAX_VACATION_DAYS,
  MIN_VACATION_DAYS,
} from "./planner";
import type { WorkWeek } from "./days";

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

/** The configuration of the first paint, identical in the static HTML and the client. */
export const DEFAULT_CONFIG: CalculatorConfig = {
  vacationDays: DEFAULT_VACATION_DAYS,
  year: Math.max(...AVAILABLE_YEARS),
  month: null,
  workWeek: "mon-fri",
  workedHolidayIds: new Set(),
};

/**
 * Query parameters of a configured calculator, short and readable:
 * `?dias=5&anio=2027&mes=8&jornada=ls&sin=dia-de-la-madre,navidad`.
 */
export const CONFIG_PARAMS = {
  vacationDays: "dias",
  year: "anio",
  month: "mes",
  workWeek: "jornada",
  workedHolidayIds: "sin",
} as const;

const WORK_WEEK_PARAMS: Record<WorkWeek, string> = {
  "mon-fri": "lv",
  "mon-sat": "ls",
};

/** What `parseConfigParams` needs: `URLSearchParams` and Next's read-only version fit. */
export interface ParamSource {
  get(name: string): string | null;
}

const integerOf = (value: string | null): number | null =>
  value !== null && /^\d{1,4}$/.test(value.trim()) ? Number(value) : null;

const holidayIdsOf = (year: number): string[] =>
  getHolidayYear(year)?.holidays.map(({ id }) => id) ?? [];

/**
 * Reads a configuration from the query string. It never throws: every missing
 * or invalid value falls back to its default, and unknown holiday ids are ignored.
 * No source at all (`null`, as `useSearchParams` outside the router) is the default.
 */
export function parseConfigParams(
  source: ParamSource | null,
): CalculatorConfig {
  const params: ParamSource = { get: (name) => source?.get(name) ?? null };
  const days = integerOf(params.get(CONFIG_PARAMS.vacationDays));
  const vacationDays =
    days !== null && days >= MIN_VACATION_DAYS && days <= MAX_VACATION_DAYS
      ? days
      : DEFAULT_CONFIG.vacationDays;

  const yearValue = integerOf(params.get(CONFIG_PARAMS.year));
  const year =
    yearValue !== null && isAvailableYear(yearValue)
      ? yearValue
      : DEFAULT_CONFIG.year;

  const monthValue = integerOf(params.get(CONFIG_PARAMS.month));
  const month =
    monthValue !== null && isMonthNumber(monthValue)
      ? monthValue
      : DEFAULT_CONFIG.month;

  const workWeekValue = params.get(CONFIG_PARAMS.workWeek)?.trim();
  const workWeek =
    (Object.keys(WORK_WEEK_PARAMS) as WorkWeek[]).find(
      (key) => WORK_WEEK_PARAMS[key] === workWeekValue,
    ) ?? DEFAULT_CONFIG.workWeek;

  const requested = new Set(
    (params.get(CONFIG_PARAMS.workedHolidayIds) ?? "")
      .split(",")
      .map((id) => id.trim()),
  );
  const workedHolidayIds = new Set(
    holidayIdsOf(year).filter((id) => requested.has(id)),
  );

  return { vacationDays, year, month, workWeek, workedHolidayIds };
}

export interface SerializeOptions {
  /**
   * Writes `anio` also when it is the default year. The default moves to the
   * latest year with data, so a link meant to outlive it must pin its year.
   */
  readonly pinYear?: boolean;
}

/**
 * The query string of a configuration, without `?`. Defaults are left out,
 * so the default configuration is the empty string and its URL stays clean.
 * Holiday ids follow the calendar order of their year.
 */
export function serializeConfigParams(
  config: CalculatorConfig,
  { pinYear = false }: SerializeOptions = {},
): string {
  const entries: [string, string][] = [];
  if (config.vacationDays !== DEFAULT_CONFIG.vacationDays) {
    entries.push([CONFIG_PARAMS.vacationDays, String(config.vacationDays)]);
  }
  if (pinYear || config.year !== DEFAULT_CONFIG.year) {
    entries.push([CONFIG_PARAMS.year, String(config.year)]);
  }
  if (config.month !== DEFAULT_CONFIG.month) {
    entries.push([CONFIG_PARAMS.month, String(config.month)]);
  }
  if (config.workWeek !== DEFAULT_CONFIG.workWeek) {
    entries.push([CONFIG_PARAMS.workWeek, WORK_WEEK_PARAMS[config.workWeek]]);
  }
  const worked = holidayIdsOf(config.year).filter((id) =>
    config.workedHolidayIds.has(id),
  );
  if (worked.length > 0) {
    entries.push([CONFIG_PARAMS.workedHolidayIds, worked.join(",")]);
  }
  return (
    entries
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join("&")
      // Commas only separate holiday ids, which are slugs: keep them readable.
      .replaceAll("%2C", ",")
  );
}

/**
 * Link to a page with the calculator already configured:
 * `configHref({ ...DEFAULT_CONFIG, month: 3 })` → `/?mes=3`.
 */
export function configHref(config: CalculatorConfig, path = "/"): string {
  const query = serializeConfigParams(config);
  return query ? `${path}?${query}` : path;
}

/**
 * Link to share a configuration: like `configHref`, but it always carries
 * `anio`, so a link from 2027 keeps opening 2027 once a later year exists.
 * `sharedConfigHref(DEFAULT_CONFIG)` → `/?anio=2027`.
 */
export function sharedConfigHref(config: CalculatorConfig, path = "/"): string {
  return `${path}?${serializeConfigParams(config, { pinYear: true })}`;
}
