// @vitest-environment node
import { describe, expect, test } from "vitest";
import { holidays2027 } from "@/data/holidays/2027";
import {
  addDays,
  countDays,
  getWeekday,
  monthRange,
  yearRange,
  type MonthNumber,
} from "./dates";
import { classifyRange, type WorkWeek } from "./days";
import {
  findBestStretches,
  MAX_VACATION_DAYS,
  recommendVacations,
  type PlanInput,
  type Recommendation,
} from "./planner";

const allIds = holidays2027.holidays.map(({ id }) => id);

/** `[start, end]` of each recommendation, to compare whole rankings at once. */
const spans = (recommendations: readonly Recommendation[]) =>
  recommendations.map(({ start, end }) => [start, end]);

describe("acceptance cases", () => {
  test("March, Monday to Friday, 3 days: Holy Week gives 9 days off", () => {
    const result = recommendVacations({
      year: 2027,
      month: 3,
      workWeek: "mon-fri",
      vacationDays: 3,
    });

    expect(result[0]).toEqual({
      start: "2027-03-20",
      end: "2027-03-28",
      totalDays: 9,
      vacationDates: ["2027-03-22", "2027-03-23", "2027-03-24"],
      vacationDaysUsed: 3,
      extraDays: 6,
      holidays: [
        { id: "jueves-santo", date: "2027-03-25", name: "Jueves Santo" },
        { id: "viernes-santo", date: "2027-03-26", name: "Viernes Santo" },
      ],
    });
    expect(spans(result)).toEqual([
      ["2027-03-20", "2027-03-28"],
      ["2027-03-03", "2027-03-07"],
      ["2027-03-10", "2027-03-14"],
    ]);
  });

  test("March, Monday to Saturday, 3 days: the earliest of the tied 6-day stretches wins", () => {
    const result = recommendVacations({
      year: 2027,
      month: 3,
      workWeek: "mon-sat",
      vacationDays: 3,
    });

    expect(result[0]).toMatchObject({
      start: "2027-03-21",
      end: "2027-03-26",
      totalDays: 6,
      vacationDates: ["2027-03-22", "2027-03-23", "2027-03-24"],
    });
    // 25–30 March (requesting 27, 29 and 30) ties at 6 days but starts later
    // and overlaps the winner, so it is not offered.
    expect(spans(result)).toEqual([
      ["2027-03-21", "2027-03-26"],
      ["2027-03-04", "2027-03-07"],
      ["2027-03-11", "2027-03-14"],
    ]);
  });

  test("August, Monday to Friday, 1 day: the stretch is clipped to the month", () => {
    const result = recommendVacations({
      year: 2027,
      month: 8,
      workWeek: "mon-fri",
      vacationDays: 1,
    });

    expect(result[0]).toMatchObject({
      start: "2027-08-28",
      end: "2027-08-31",
      totalDays: 4,
      vacationDates: ["2027-08-30"],
    });
    // 31 July – 3 August would also give 4 days, but it starts in July.
    expect(spans(result)).toEqual([
      ["2027-08-28", "2027-08-31"],
      ["2027-08-01", "2027-08-03"],
      ["2027-08-06", "2027-08-08"],
    ]);
  });

  test("whole year, Monday to Friday, 1 day", () => {
    const input: PlanInput = {
      year: 2027,
      workWeek: "mon-fri",
      vacationDays: 1,
    };

    expect(recommendVacations(input)).toMatchObject([
      {
        start: "2027-03-24",
        end: "2027-03-28",
        totalDays: 5,
        vacationDates: ["2027-03-24"],
      },
      {
        start: "2027-01-01",
        end: "2027-01-04",
        totalDays: 4,
        vacationDates: ["2027-01-04"],
      },
      {
        // Ties with 31 July – 3 August (requesting 3 August) and starts earlier.
        start: "2027-07-30",
        end: "2027-08-02",
        totalDays: 4,
        vacationDates: ["2027-07-30"],
      },
    ]);
    expect(spans(recommendVacations(input, 4))[3]).toEqual([
      "2027-08-28",
      "2027-08-31",
    ]);
  });
});

describe("holidays", () => {
  test("a holiday on a Sunday adds no extra day", () => {
    const result = recommendVacations({
      year: 2027,
      month: 4,
      workWeek: "mon-fri",
      vacationDays: 1,
    });

    expect(spans(result)).toEqual([
      ["2027-04-02", "2027-04-04"],
      ["2027-04-09", "2027-04-11"],
      ["2027-04-16", "2027-04-18"],
    ]);
    expect(result[1]).toMatchObject({
      totalDays: 3,
      extraDays: 2,
      holidays: [{ id: "juan-santamaria" }],
    });
  });

  test("a Saturday holiday helps only when Saturday is a workday", () => {
    const result = recommendVacations({
      year: 2027,
      month: 5,
      workWeek: "mon-sat",
      vacationDays: 1,
    });

    expect(result).toMatchObject([
      { start: "2027-05-01", end: "2027-05-03", vacationDates: ["2027-05-03"] },
      { start: "2027-05-08", end: "2027-05-09", vacationDates: ["2027-05-08"] },
      { start: "2027-05-15", end: "2027-05-16", vacationDates: ["2027-05-15"] },
    ]);
  });

  test("a disabled Saturday holiday becomes a workday in Monday to Saturday", () => {
    const result = recommendVacations({
      year: 2027,
      month: 5,
      workWeek: "mon-sat",
      vacationDays: 1,
      freeHolidayIds: allIds.filter((id) => id !== "dia-del-trabajo"),
    });

    expect(result).toMatchObject([
      { start: "2027-05-01", end: "2027-05-02", vacationDates: ["2027-05-01"] },
      { start: "2027-05-08", end: "2027-05-09" },
      { start: "2027-05-15", end: "2027-05-16" },
    ]);
    expect(result[0]?.holidays).toEqual([]);
  });

  test("disabling Holy Week leaves plain weeks", () => {
    const result = recommendVacations({
      year: 2027,
      month: 3,
      workWeek: "mon-fri",
      vacationDays: 3,
      freeHolidayIds: allIds.filter(
        (id) => id !== "jueves-santo" && id !== "viernes-santo",
      ),
    });

    expect(result).toMatchObject([
      {
        start: "2027-03-03",
        end: "2027-03-07",
        vacationDates: ["2027-03-03", "2027-03-04", "2027-03-05"],
      },
      { start: "2027-03-10", end: "2027-03-14" },
      { start: "2027-03-17", end: "2027-03-21" },
    ]);
  });

  test("disabling only Good Friday shortens the Holy Week stretch", () => {
    const result = recommendVacations({
      year: 2027,
      month: 3,
      workWeek: "mon-fri",
      vacationDays: 3,
      freeHolidayIds: allIds.filter((id) => id !== "viernes-santo"),
    });

    expect(result).toMatchObject([
      {
        start: "2027-03-20",
        end: "2027-03-25",
        totalDays: 6,
        vacationDates: ["2027-03-22", "2027-03-23", "2027-03-24"],
        holidays: [{ id: "jueves-santo" }],
      },
      { start: "2027-03-03", end: "2027-03-07" },
      { start: "2027-03-10", end: "2027-03-14" },
    ]);
  });

  test("an empty list disables every holiday; omitting it enables them all", () => {
    const base = {
      year: 2027,
      month: 3,
      workWeek: "mon-fri",
      vacationDays: 3,
    } as const;

    expect(spans(recommendVacations({ ...base, freeHolidayIds: [] }))).toEqual([
      ["2027-03-03", "2027-03-07"],
      ["2027-03-10", "2027-03-14"],
      ["2027-03-17", "2027-03-21"],
    ]);
    expect(recommendVacations(base)).toEqual(
      recommendVacations({ ...base, freeHolidayIds: new Set(allIds) }),
    );
  });
});

describe("month and year limits", () => {
  test("July stops on the 31st, so the long weekend of 2 August is not offered", () => {
    const result = recommendVacations({
      year: 2027,
      month: 7,
      workWeek: "mon-fri",
      vacationDays: 1,
    });

    expect(spans(result)).toEqual([
      ["2027-07-02", "2027-07-04"],
      ["2027-07-09", "2027-07-11"],
      ["2027-07-16", "2027-07-18"],
    ]);
  });

  test("January starts on New Year's Day, without the last day of the previous year", () => {
    const result = recommendVacations({
      year: 2027,
      month: 1,
      workWeek: "mon-fri",
      vacationDays: 1,
    });

    expect(result[0]).toEqual({
      start: "2027-01-01",
      end: "2027-01-04",
      totalDays: 4,
      vacationDates: ["2027-01-04"],
      vacationDaysUsed: 1,
      extraDays: 3,
      holidays: [{ id: "ano-nuevo", date: "2027-01-01", name: "Año Nuevo" }],
    });
    expect(spans(result).slice(1)).toEqual([
      ["2027-01-08", "2027-01-10"],
      ["2027-01-15", "2027-01-17"],
    ]);
  });

  test("December, Monday to Friday, 3 days", () => {
    const result = recommendVacations({
      year: 2027,
      month: 12,
      workWeek: "mon-fri",
      vacationDays: 3,
    });

    expect(result).toMatchObject([
      {
        start: "2027-12-01",
        end: "2027-12-06",
        totalDays: 6,
        vacationDates: ["2027-12-02", "2027-12-03", "2027-12-06"],
      },
      { start: "2027-12-08", end: "2027-12-12" },
      { start: "2027-12-15", end: "2027-12-19" },
    ]);
  });
});

describe("findBestStretches", () => {
  const classify = (start: string, end: string, workWeek: WorkWeek) =>
    classifyRange(
      { start, end },
      {
        workWeek,
        holidays: holidays2027.holidays,
        freeHolidayIds: new Set(allIds),
      },
    );

  test("returns nothing when there is no workday to cover", () => {
    expect(
      findBestStretches(classify("2027-03-20", "2027-03-21", "mon-fri"), 3),
    ).toEqual([]);
    expect(findBestStretches([], 3)).toEqual([]);
  });

  test("uses fewer days than available only when the stretch fills the range", () => {
    expect(
      findBestStretches(classify("2027-03-20", "2027-03-22", "mon-fri"), 3),
    ).toEqual([
      {
        start: "2027-03-20",
        end: "2027-03-22",
        totalDays: 3,
        vacationDates: ["2027-03-22"],
        vacationDaysUsed: 1,
        extraDays: 2,
        holidays: [],
      },
    ]);
  });

  test("honours the limit", () => {
    const days = classify("2027-03-01", "2027-03-31", "mon-fri");
    expect(findBestStretches(days, 3, 0)).toEqual([]);
    expect(spans(findBestStretches(days, 3, 1))).toEqual([
      ["2027-03-20", "2027-03-28"],
    ]);
  });

  test("a single vacation day between two workdays is a stretch of one", () => {
    expect(
      spans(
        findBestStretches(classify("2027-04-06", "2027-04-08", "mon-sat"), 1),
      ),
    ).toEqual([
      ["2027-04-06", "2027-04-06"],
      ["2027-04-07", "2027-04-07"],
      ["2027-04-08", "2027-04-08"],
    ]);
  });
});

describe("input validation", () => {
  const valid: PlanInput = {
    year: 2027,
    workWeek: "mon-fri",
    vacationDays: 3,
  };

  test.each([
    ["a year without official data", { year: 2026 }],
    ["zero vacation days", { vacationDays: 0 }],
    ["more vacation days than allowed", { vacationDays: 11 }],
    ["a fractional number of days", { vacationDays: 2.5 }],
    ["NaN days", { vacationDays: Number.NaN }],
    ["month 13", { month: Number("13") as MonthNumber }],
    ["month 0", { month: Number("0") as MonthNumber }],
    ["an unknown work week", { workWeek: String("weekly") as WorkWeek }],
  ])("rejects %s", (_, override) => {
    expect(() => recommendVacations({ ...valid, ...override })).toThrow(
      RangeError,
    );
  });
});

describe("invariants over every configuration", () => {
  const months: (MonthNumber | undefined)[] = [
    undefined,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12,
  ];
  const holidaySets = [allIds, []];
  const workWeeks: WorkWeek[] = ["mon-fri", "mon-sat"];
  const budgets = Array.from({ length: MAX_VACATION_DAYS }, (_, i) => i + 1);

  test("results are ranked, disjoint, maximal and inside the range", () => {
    for (const month of months) {
      const range = month ? monthRange(2027, month) : yearRange(2027);
      for (const workWeek of workWeeks) {
        for (const freeHolidayIds of holidaySets) {
          const freeDates = new Set(
            holidays2027.holidays
              .filter(({ id }) => freeHolidayIds.includes(id))
              .map(({ date }) => date),
          );
          const isOff = (date: string) => {
            const weekday = getWeekday(date);
            return (
              freeDates.has(date) ||
              weekday === 0 ||
              (weekday === 6 && workWeek === "mon-fri")
            );
          };

          for (const vacationDays of budgets) {
            const result = recommendVacations({
              year: 2027,
              month,
              workWeek,
              vacationDays,
              freeHolidayIds,
            });
            const context = JSON.stringify({ month, workWeek, vacationDays });

            expect(result.length, context).toBeGreaterThan(0);
            expect(result.length, context).toBeLessThanOrEqual(3);

            result.forEach((item, index) => {
              expect(item.start >= range.start, context).toBe(true);
              expect(item.end <= range.end, context).toBe(true);
              expect(item.totalDays).toBe(countDays(item));
              expect(item.vacationDaysUsed).toBe(item.vacationDates.length);
              expect(item.vacationDaysUsed).toBeGreaterThanOrEqual(1);
              expect(item.vacationDaysUsed).toBeLessThanOrEqual(vacationDays);
              expect(item.extraDays).toBe(
                item.totalDays - item.vacationDaysUsed,
              );
              expect(item.vacationDates.some(isOff), context).toBe(false);

              // Cannot grow: the neighbours inside the range are workdays and the budget is spent.
              const before = addDays(item.start, -1);
              const after = addDays(item.end, 1);
              for (const neighbour of [before, after]) {
                if (neighbour >= range.start && neighbour <= range.end) {
                  expect(isOff(neighbour), context).toBe(false);
                  expect(item.vacationDaysUsed, context).toBe(vacationDays);
                }
              }

              const previous = result[index - 1];
              if (previous) {
                const ranked =
                  previous.totalDays > item.totalDays ||
                  (previous.totalDays === item.totalDays &&
                    (previous.vacationDaysUsed < item.vacationDaysUsed ||
                      (previous.vacationDaysUsed === item.vacationDaysUsed &&
                        previous.start < item.start)));
                expect(ranked, context).toBe(true);
              }
              for (const other of result.slice(0, index)) {
                const disjoint =
                  item.end < other.start || other.end < item.start;
                expect(disjoint, context).toBe(true);
              }
            });
          }
        }
      }
    }
  });
});
