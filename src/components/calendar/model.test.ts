import { holidays2027 } from "@/data/holidays/2027";
import type { DayRules } from "@/domain";
import { describe, expect, test } from "vitest";
import {
  buildMonth,
  dayDetail,
  dayLabel,
  monthsBetween,
  moveDate,
  type CalendarDay,
} from "./model";

const rules = (overrides: Partial<DayRules> = {}): DayRules => ({
  workWeek: "mon-fri",
  holidays: holidays2027.holidays,
  freeHolidayIds: new Set(holidays2027.holidays.map(({ id }) => id)),
  ...overrides,
});

const easter = {
  start: "2027-03-20",
  end: "2027-03-28",
  vacationDates: ["2027-03-22", "2027-03-23", "2027-03-24"],
};

const findDay = (days: readonly (CalendarDay | null)[][], date: string) =>
  days.flat().find((day) => day?.date === date) as CalendarDay;

describe("monthsBetween", () => {
  test("lists every month touched, across years", () => {
    expect(monthsBetween("2027-03-20", "2027-03-28")).toEqual([
      { year: 2027, month: 3 },
    ]);
    expect(monthsBetween("2027-07-30", "2027-08-02")).toEqual([
      { year: 2027, month: 7 },
      { year: 2027, month: 8 },
    ]);
    expect(monthsBetween("2027-12-31", "2028-01-01")).toEqual([
      { year: 2027, month: 12 },
      { year: 2028, month: 1 },
    ]);
  });
});

describe("buildMonth", () => {
  test("pads Monday-first weeks with empty cells", () => {
    // 1 August 2027 is a Sunday: six empty cells before it.
    const august = buildMonth({ year: 2027, month: 8 }, rules(), null);
    expect(august.key).toBe("2027-08");
    expect(august.title).toBe("agosto 2027");
    expect(august.weeks[0]?.slice(0, 6)).toEqual(Array(6).fill(null));
    expect(august.weeks[0]?.[6]?.date).toBe("2027-08-01");
    expect(august.weeks.every((week) => week.length === 7)).toBe(true);
    expect(august.weeks.flat().filter(Boolean)).toHaveLength(31);
  });

  test("marks the period and its vacation days", () => {
    const march = buildMonth({ year: 2027, month: 3 }, rules(), easter);
    const days = march.weeks as (CalendarDay | null)[][];

    expect(findDay(days, "2027-03-19")).toMatchObject({
      state: "workday",
      inPeriod: false,
    });
    expect(findDay(days, "2027-03-20")).toMatchObject({
      state: "weekend",
      inPeriod: true,
    });
    expect(findDay(days, "2027-03-23")).toMatchObject({
      state: "vacation",
      inPeriod: true,
    });
    expect(findDay(days, "2027-03-25")).toMatchObject({
      state: "holiday",
      inPeriod: true,
    });
  });

  test("a worked holiday follows the work week but keeps its name", () => {
    const march = buildMonth(
      { year: 2027, month: 3 },
      rules({ freeHolidayIds: new Set() }),
      null,
    );
    const day = findDay(march.weeks as (CalendarDay | null)[][], "2027-03-25");
    expect(day.state).toBe("workday");
    expect(dayLabel(day)).toBe(
      "jueves 25 de marzo de 2027: laborable, Jueves Santo (feriado que trabajás)",
    );
  });
});

describe("labels", () => {
  const march = buildMonth({ year: 2027, month: 3 }, rules(), easter);
  const days = march.weeks as (CalendarDay | null)[][];

  test("a vacation day reads as in the one-shot", () => {
    expect(dayLabel(findDay(days, "2027-03-23"))).toBe(
      "martes 23 de marzo de 2027: vacación sugerida",
    );
  });

  test("other days say whether they are in the period", () => {
    expect(dayLabel(findDay(days, "2027-03-21"))).toBe(
      "domingo 21 de marzo de 2027: fin de semana, dentro del período",
    );
    expect(dayLabel(findDay(days, "2027-03-29"))).toBe(
      "lunes 29 de marzo de 2027: laborable",
    );
    expect(dayDetail(findDay(days, "2027-03-26"))).toBe(
      "Feriado libre · Viernes Santo · Período completo",
    );
  });
});

describe("moveDate", () => {
  test("arrows move by day and week, Home and End to the week edges", () => {
    // 2027-03-24 is a Wednesday.
    expect(moveDate("2027-03-24", "ArrowLeft")).toBe("2027-03-23");
    expect(moveDate("2027-03-31", "ArrowRight")).toBe("2027-04-01");
    expect(moveDate("2027-03-24", "ArrowUp")).toBe("2027-03-17");
    expect(moveDate("2027-03-24", "ArrowDown")).toBe("2027-03-31");
    expect(moveDate("2027-03-24", "Home")).toBe("2027-03-22");
    expect(moveDate("2027-03-24", "End")).toBe("2027-03-28");
    expect(moveDate("2027-03-24", "Enter")).toBeNull();
  });
});
