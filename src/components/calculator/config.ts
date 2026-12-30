import {
  DEFAULT_CONFIG,
  getHolidayYear,
  type CalculatorConfig,
  type Holiday,
  type PlanInput,
} from "@/domain";

export { DEFAULT_CONFIG, type CalculatorConfig } from "@/domain";

export const LATEST_YEAR = DEFAULT_CONFIG.year;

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
