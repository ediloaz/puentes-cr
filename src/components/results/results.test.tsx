import type { Recommendation } from "@/domain";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import {
  count,
  headline,
  holidayNames,
  rangePhrase,
  requestedDates,
  summary,
} from "./copy";
import { ResultsPanel } from "./results-panel";

// Vitest runs without globals, so Testing Library does not clean up by itself.
afterEach(cleanup);

const easter: Recommendation = {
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
};

const single: Recommendation = {
  start: "2027-08-30",
  end: "2027-08-30",
  totalDays: 1,
  vacationDates: ["2027-08-30"],
  vacationDaysUsed: 1,
  extraDays: 0,
  holidays: [],
};

describe("copy", () => {
  test("follows the one-shot of the result", () => {
    expect(headline(easter)).toBe(
      "¡Disfrutá 9 días libres usando solamente 3 días de vacaciones!",
    );
    expect(requestedDates(easter)).toBe("22, 23 y 24 de marzo");
    expect(holidayNames(easter)).toBe("Jueves Santo y Viernes Santo");
    expect(summary(easter)).toBe("9 días libres con 3 de vacaciones");
    expect(rangePhrase(easter)).toBe(
      "del sábado 20 al domingo 28 de marzo de 2027",
    );
  });

  test("handles the singular and the absence of holidays", () => {
    expect(headline(single)).toBe(
      "¡Disfrutá 1 día libre usando solamente 1 día de vacaciones!",
    );
    expect(count(0, "día extra", "días extra")).toBe("0 días extra");
    expect(holidayNames(single)).toBeNull();
    expect(rangePhrase(single)).toBe("el lunes 30 de agosto de 2027");
  });
});

describe("ResultsPanel", () => {
  test("shows a clear message when nothing fits", () => {
    render(
      <ResultsPanel recommendations={[]} shownIndex={0} onShow={() => {}} />,
    );
    expect(
      screen.getByRole("heading", { name: "No encontramos un puente" }),
    ).toBeDefined();
    expect(screen.getByText(/Probá con otro mes/)).toBeDefined();
  });

  test("a single result has no calendar choice", () => {
    render(
      <ResultsPanel
        recommendations={[easter]}
        shownIndex={0}
        onShow={() => {}}
      />,
    );
    expect(screen.getByText("+6 días extra")).toBeDefined();
    expect(
      screen.getByText("Aprovecha: Jueves Santo y Viernes Santo."),
    ).toBeDefined();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByText(/Otras opciones/)).toBeNull();
  });
});
