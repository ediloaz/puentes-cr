// @vitest-environment node
import { describe, expect, test } from "vitest";
import { recommendVacations } from "./planner";
import { formatShareText } from "./share";

const SITE = "https://puentes.ediloaz.com";

const best = (...args: Parameters<typeof recommendVacations>) => {
  const [recommendation] = recommendVacations(...args);
  if (!recommendation) throw new Error("Expected a recommendation");
  return recommendation;
};

describe("formatShareText", () => {
  test("March, Monday to Friday, 3 days: the text as specified", () => {
    const recommendation = best({
      year: 2027,
      month: 3,
      workWeek: "mon-fri",
      vacationDays: 3,
    });
    expect(formatShareText(recommendation, SITE)).toBe(
      [
        "¡Encontré cómo disfrutar 9 días libres usando solo 3 días de vacaciones!",
        "",
        "Del 20 al 28 de marzo de 2027.",
        "Solicitá el 22, 23 y 24 de marzo.",
        "",
        "Calculá tus puentes en https://puentes.ediloaz.com",
      ].join("\n"),
    );
  });

  test("one vacation day reads in singular", () => {
    const recommendation = best({
      year: 2027,
      month: 8,
      workWeek: "mon-fri",
      vacationDays: 1,
    });
    expect(formatShareText(recommendation, SITE)).toBe(
      [
        "¡Encontré cómo disfrutar 4 días libres usando solo 1 día de vacaciones!",
        "",
        "Del 28 al 31 de agosto de 2027.",
        "Solicitá el 30 de agosto.",
        "",
        "Calculá tus puentes en https://puentes.ediloaz.com",
      ].join("\n"),
    );
  });

  test("a single day off reads in singular", () => {
    expect(
      formatShareText(
        {
          start: "2027-06-01",
          end: "2027-06-01",
          totalDays: 1,
          vacationDates: ["2027-06-01"],
          vacationDaysUsed: 1,
          extraDays: 0,
          holidays: [],
        },
        SITE,
      ).split("\n")[0],
    ).toBe(
      "¡Encontré cómo disfrutar 1 día libre usando solo 1 día de vacaciones!",
    );
  });

  test("the text names the year of every result, so it never depends on the default", () => {
    const months = [undefined, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
    for (const month of months) {
      for (const vacationDays of [1, 3, 10]) {
        const results = recommendVacations({
          year: 2027,
          vacationDays,
          workWeek: "mon-fri",
          ...(month ? { month } : {}),
        });
        for (const result of results) {
          const range = formatShareText(result, SITE).split("\n")[2];
          expect(range).toMatch(/ de 20(27|28)\.$/);
        }
      }
    }
  });
});
