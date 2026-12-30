import { holidays2027 } from "./2027";
import type { HolidayYear } from "./types";

export type { Holiday, HolidayPay, HolidayYear } from "./types";

/**
 * Every year with verified official data, oldest first.
 * Adding a year: create its file next to this one and list it here.
 */
export const HOLIDAY_YEARS: readonly HolidayYear[] = [holidays2027];
