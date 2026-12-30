// @vitest-environment node
import { describe, expect, test } from "vitest";
import {
  addDays,
  countDays,
  daysInMonth,
  eachDayOfRange,
  formatIsoDate,
  fromDayNumber,
  getWeekday,
  isIsoDate,
  isMonthNumber,
  monthRange,
  MONTH_NAMES,
  parseIsoDate,
  rangesOverlap,
  toDayNumber,
  WEEKDAY_NAMES,
  yearRange,
} from "./dates";

describe("parseIsoDate", () => {
  test("reads year, month and day", () => {
    expect(parseIsoDate("2027-03-25")).toEqual({
      year: 2027,
      month: 3,
      day: 25,
    });
  });

  test.each([
    "2027-02-29",
    "2027-13-01",
    "2027-00-10",
    "2027-04-31",
    "2027-3-5",
    "2027-03-25T00:00:00Z",
    "0999-01-01",
    "",
    "marzo",
  ])("rejects %j", (value) => {
    expect(() => parseIsoDate(value)).toThrow(RangeError);
    expect(isIsoDate(value)).toBe(false);
  });

  test("accepts leap days only in leap years", () => {
    expect(isIsoDate("2028-02-29")).toBe(true);
    expect(isIsoDate("2100-02-29")).toBe(false);
    expect(isIsoDate("2000-02-29")).toBe(true);
  });
});

describe("formatIsoDate", () => {
  test("pads month and day", () => {
    expect(formatIsoDate({ year: 2027, month: 8, day: 2 })).toBe("2027-08-02");
  });

  test("rejects impossible dates", () => {
    expect(() => formatIsoDate({ year: 2027, month: 2, day: 29 })).toThrow(
      RangeError,
    );
    expect(() => formatIsoDate({ year: 2027, month: 1, day: 1.5 })).toThrow(
      RangeError,
    );
  });
});

describe("day numbers", () => {
  test("count days from 1970-01-01", () => {
    expect(toDayNumber("1970-01-01")).toBe(0);
    expect(toDayNumber("2027-01-01")).toBe(20819);
    expect(fromDayNumber(20819)).toBe("2027-01-01");
    expect(fromDayNumber(-1)).toBe("1969-12-31");
  });
});

describe("getWeekday", () => {
  test.each([
    ["2027-01-01", 5],
    ["2027-03-20", 6],
    ["2027-03-21", 0],
    ["2027-03-22", 1],
    ["2027-07-31", 6],
    ["2027-12-31", 5],
    ["1969-12-31", 3],
  ] as const)("%s is weekday %i", (date, weekday) => {
    expect(getWeekday(date)).toBe(weekday);
  });
});

describe("addDays", () => {
  test("crosses months, years and leap days", () => {
    expect(addDays("2027-03-31", 1)).toBe("2027-04-01");
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-02-28", 1)).toBe("2027-03-01");
    expect(addDays("2027-03-20", 0)).toBe("2027-03-20");
  });
});

describe("ranges", () => {
  test("lists every day, both ends included", () => {
    expect(eachDayOfRange({ start: "2027-07-30", end: "2027-08-02" })).toEqual([
      "2027-07-30",
      "2027-07-31",
      "2027-08-01",
      "2027-08-02",
    ]);
    expect(eachDayOfRange({ start: "2027-03-20", end: "2027-03-20" })).toEqual([
      "2027-03-20",
    ]);
    expect(eachDayOfRange({ start: "2027-03-21", end: "2027-03-20" })).toEqual(
      [],
    );
  });

  test("counts days", () => {
    expect(countDays({ start: "2027-03-20", end: "2027-03-28" })).toBe(9);
    expect(countDays(yearRange(2027))).toBe(365);
    expect(countDays(yearRange(2028))).toBe(366);
  });

  test("builds year and month ranges", () => {
    expect(yearRange(2027)).toEqual({ start: "2027-01-01", end: "2027-12-31" });
    expect(monthRange(2027, 2)).toEqual({
      start: "2027-02-01",
      end: "2027-02-28",
    });
    expect(monthRange(2028, 2)).toEqual({
      start: "2028-02-01",
      end: "2028-02-29",
    });
    expect(monthRange(2027, 9)).toEqual({
      start: "2027-09-01",
      end: "2027-09-30",
    });
  });

  test("detects overlaps, touching ends included", () => {
    const march = { start: "2027-03-20", end: "2027-03-28" };
    expect(
      rangesOverlap(march, { start: "2027-03-28", end: "2027-03-30" }),
    ).toBe(true);
    expect(
      rangesOverlap(march, { start: "2027-03-29", end: "2027-03-30" }),
    ).toBe(false);
    expect(
      rangesOverlap(march, { start: "2027-03-01", end: "2027-03-19" }),
    ).toBe(false);
  });

  test("knows the length of each month", () => {
    expect(daysInMonth(2027, 4)).toBe(30);
    expect(daysInMonth(2027, 12)).toBe(31);
    expect(isMonthNumber(12)).toBe(true);
    expect(isMonthNumber(0)).toBe(false);
    expect(isMonthNumber(1.5)).toBe(false);
  });
});

test("names days and months in Costa Rican Spanish", () => {
  expect(WEEKDAY_NAMES).toEqual([
    "domingo",
    "lunes",
    "martes",
    "miércoles",
    "jueves",
    "viernes",
    "sábado",
  ]);
  expect(MONTH_NAMES[8]).toBe("setiembre");
  expect(MONTH_NAMES).toHaveLength(12);
});
