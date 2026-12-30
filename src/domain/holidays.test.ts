// @vitest-environment node
import { expect, test } from "vitest";
import { HOLIDAY_YEARS } from "@/data/holidays";
import { AVAILABLE_YEARS, getHolidayYear, isAvailableYear } from "./holidays";

test("lists the years with official data", () => {
  expect(AVAILABLE_YEARS).toEqual([2027]);
  expect(isAvailableYear(2027)).toBe(true);
  expect(isAvailableYear(2026)).toBe(false);
  expect(isAvailableYear(2028)).toBe(false);
});

test("looks up a year", () => {
  expect(getHolidayYear(2027)?.holidays).toHaveLength(12);
  expect(getHolidayYear(2028)).toBeUndefined();
});

test.each(HOLIDAY_YEARS)("data for $year is consistent", (entry) => {
  const ids = entry.holidays.map(({ id }) => id);
  const dates = entry.holidays.map(({ date }) => date);

  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.every((id) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))).toBe(true);
  expect(dates).toEqual([...dates].sort());
  expect(new Set(dates).size).toBe(dates.length);
  expect(dates.every((date) => date.startsWith(`${entry.year}-`))).toBe(true);
  expect(entry.source.url).toMatch(/^https:\/\//);
});
