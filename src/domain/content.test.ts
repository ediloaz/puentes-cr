// @vitest-environment node
import { describe, expect, test } from "vitest";
import {
  breaksByBudget,
  contentPagePath,
  contentPages,
  contentPageSlug,
  holidayCalendar,
  holyWeekOf,
  holyWeekPlans,
  longWeekends,
  parseContentSlug,
} from "./content";
import { recommendVacations } from "./planner";

describe("content page slugs", () => {
  test("build one readable path per kind and year", () => {
    expect(contentPagePath({ kind: "holidays", year: 2027 })).toBe(
      "/feriados-costa-rica-2027",
    );
    expect(contentPageSlug({ kind: "holy-week", year: 2027 })).toBe(
      "semana-santa-2027",
    );
    expect(contentPageSlug({ kind: "bridges", year: 2027 })).toBe(
      "puentes-2027",
    );
  });

  test("parse back every page they build", () => {
    for (const page of contentPages()) {
      expect(parseContentSlug(contentPageSlug(page))).toEqual(page);
    }
  });

  test.each([
    "feriados-costa-rica-2028",
    "feriados-costa-rica-1990",
    "feriados-2027",
    "semana-santa",
    "puentes-27",
    "puentes-2027-extra",
    "PUENTES-2027",
    "",
  ])("reject %j", (slug) => {
    expect(parseContentSlug(slug)).toBeNull();
  });

  test("list the three pages of each year with data", () => {
    expect(contentPages()).toEqual([
      { kind: "holidays", year: 2027 },
      { kind: "holy-week", year: 2027 },
      { kind: "bridges", year: 2027 },
    ]);
  });
});

describe("holiday calendar", () => {
  test("adds the weekday, the weekend flag and the pay of each holiday", () => {
    const rows = holidayCalendar(2027);
    expect(rows).toHaveLength(12);
    expect(rows[0]).toEqual({
      holiday: { id: "ano-nuevo", date: "2027-01-01", name: "Año Nuevo" },
      weekday: 5,
      onWeekend: false,
      pay: "mandatory",
    });
    expect(
      rows
        .filter(({ onWeekend }) => onWeekend)
        .map(({ holiday }) => holiday.date),
    ).toEqual([
      "2027-04-11",
      "2027-05-01",
      "2027-07-25",
      "2027-08-15",
      "2027-12-25",
    ]);
    expect(rows.filter(({ pay }) => pay === "mandatory")).toHaveLength(9);
  });

  test("throws for a year without data", () => {
    expect(() => holidayCalendar(2028)).toThrow(RangeError);
  });
});

describe("Holy Week", () => {
  test("derives the Sundays from the two official holidays", () => {
    const holyWeek = holyWeekOf(2027);
    expect(holyWeek).toMatchObject({
      palmSunday: "2027-03-21",
      holyThursday: { date: "2027-03-25" },
      goodFriday: { date: "2027-03-26" },
      easterSunday: "2027-03-28",
      month: 3,
    });
  });

  test("plans match the calculator for March", () => {
    const plans = holyWeekPlans(2027, ["mon-fri", "mon-sat"], [1, 2, 3, 4, 5]);
    expect(plans).toHaveLength(10);
    for (const { workWeek, vacationDays, recommendation } of plans) {
      const [best] = recommendVacations({
        year: 2027,
        month: 3,
        workWeek,
        vacationDays,
      });
      expect(recommendation).toEqual(best);
    }
  });

  test("three days Monday to Friday give the nine days of the example", () => {
    const [plan] = holyWeekPlans(2027, ["mon-fri"], [3]);
    expect(plan?.recommendation).toMatchObject({
      start: "2027-03-20",
      end: "2027-03-28",
      totalDays: 9,
      vacationDates: ["2027-03-22", "2027-03-23", "2027-03-24"],
    });
  });

  test("Monday to Saturday keeps the earliest of the tied stretches", () => {
    const [plan] = holyWeekPlans(2027, ["mon-sat"], [3]);
    expect(plan?.recommendation).toMatchObject({
      start: "2027-03-21",
      end: "2027-03-26",
      totalDays: 6,
    });
  });
});

describe("breaks by budget", () => {
  test("is the whole-year result of the calculator for each amount", () => {
    const [one, three] = breaksByBudget(2027, "mon-fri", [1, 3]);
    expect(one?.vacationDays).toBe(1);
    expect(one?.recommendations.map(({ start, end }) => [start, end])).toEqual([
      ["2027-03-24", "2027-03-28"],
      ["2027-01-01", "2027-01-04"],
      ["2027-07-30", "2027-08-02"],
    ]);
    expect(three?.recommendations).toEqual(
      recommendVacations({ year: 2027, workWeek: "mon-fri", vacationDays: 3 }),
    );
  });
});

describe("long weekends", () => {
  test("2027 has three without vacation days, Monday to Friday", () => {
    expect(
      longWeekends(2027, "mon-fri").map(({ start, end, totalDays }) => [
        start,
        end,
        totalDays,
      ]),
    ).toEqual([
      ["2027-01-01", "2027-01-03", 3],
      ["2027-03-25", "2027-03-28", 4],
      ["2027-07-31", "2027-08-02", 3],
    ]);
  });

  test("names the holidays inside each one", () => {
    const [, holyWeek] = longWeekends(2027, "mon-fri");
    expect(holyWeek?.holidays.map(({ id }) => id)).toEqual([
      "jueves-santo",
      "viernes-santo",
    ]);
  });

  test("Monday to Saturday has none: Holy Saturday is a workday", () => {
    expect(longWeekends(2027, "mon-sat")).toEqual([]);
  });
});
