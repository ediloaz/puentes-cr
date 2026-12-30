// @vitest-environment node
import { describe, expect, test } from "vitest";
import { holidays2027 } from "@/data/holidays/2027";
import { classifyRange, isDayOff, isWeekendDay, type WorkWeek } from "./days";

const allHolidays = holidays2027.holidays;
const allIds = new Set(allHolidays.map(({ id }) => id));

function kindsOf(
  start: string,
  end: string,
  workWeek: WorkWeek,
  freeHolidayIds: ReadonlySet<string> = allIds,
) {
  return classifyRange(
    { start, end },
    { workWeek, holidays: allHolidays, freeHolidayIds },
  ).map(({ date, kind }) => [date, kind]);
}

describe("classifyRange", () => {
  test("Monday to Friday: Saturday and Sunday are days off", () => {
    expect(kindsOf("2027-03-19", "2027-03-22", "mon-fri")).toEqual([
      ["2027-03-19", "workday"],
      ["2027-03-20", "weekend"],
      ["2027-03-21", "weekend"],
      ["2027-03-22", "workday"],
    ]);
  });

  test("Monday to Saturday: only Sunday is off", () => {
    expect(kindsOf("2027-03-19", "2027-03-22", "mon-sat")).toEqual([
      ["2027-03-19", "workday"],
      ["2027-03-20", "workday"],
      ["2027-03-21", "weekend"],
      ["2027-03-22", "workday"],
    ]);
  });

  test("enabled holidays are days off", () => {
    expect(kindsOf("2027-03-24", "2027-03-27", "mon-fri")).toEqual([
      ["2027-03-24", "workday"],
      ["2027-03-25", "holiday"],
      ["2027-03-26", "holiday"],
      ["2027-03-27", "weekend"],
    ]);
  });

  test("a holiday on a weekend is one day off, not two", () => {
    const days = classifyRange(
      { start: "2027-04-10", end: "2027-04-12" },
      { workWeek: "mon-fri", holidays: allHolidays, freeHolidayIds: allIds },
    );
    expect(days).toEqual([
      { date: "2027-04-10", weekday: 6, kind: "weekend", holiday: null },
      {
        date: "2027-04-11",
        weekday: 0,
        kind: "holiday",
        holiday: {
          id: "juan-santamaria",
          date: "2027-04-11",
          name: "Día de Juan Santamaría",
        },
      },
      { date: "2027-04-12", weekday: 1, kind: "workday", holiday: null },
    ]);
    expect(days.filter(isDayOff)).toHaveLength(2);
  });

  test("a disabled holiday follows the work week but keeps its name", () => {
    const none = new Set<string>();
    const [thursday] = classifyRange(
      { start: "2027-03-25", end: "2027-03-25" },
      { workWeek: "mon-fri", holidays: allHolidays, freeHolidayIds: none },
    );
    expect(thursday).toMatchObject({
      kind: "workday",
      holiday: { id: "jueves-santo" },
    });

    expect(kindsOf("2027-05-01", "2027-05-01", "mon-sat", none)).toEqual([
      ["2027-05-01", "workday"],
    ]);
    expect(kindsOf("2027-05-01", "2027-05-01", "mon-fri", none)).toEqual([
      ["2027-05-01", "weekend"],
    ]);
    expect(kindsOf("2027-04-11", "2027-04-11", "mon-sat", none)).toEqual([
      ["2027-04-11", "weekend"],
    ]);
  });

  test("an enabled Saturday holiday is off even when Saturday is a workday", () => {
    expect(kindsOf("2027-05-01", "2027-05-01", "mon-sat")).toEqual([
      ["2027-05-01", "holiday"],
    ]);
  });

  test("ignores unknown holiday ids", () => {
    expect(
      kindsOf("2027-03-25", "2027-03-25", "mon-fri", new Set(["no-such-day"])),
    ).toEqual([["2027-03-25", "workday"]]);
  });
});

test("isWeekendDay depends on the work week", () => {
  expect(isWeekendDay(0, "mon-sat")).toBe(true);
  expect(isWeekendDay(6, "mon-sat")).toBe(false);
  expect(isWeekendDay(6, "mon-fri")).toBe(true);
  expect(isWeekendDay(5, "mon-fri")).toBe(false);
});
