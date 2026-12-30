import { rangePhrase } from "@/components/results/copy";
import { recommendVacations } from "@/domain";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Calculator } from "./calculator";
import { DEFAULT_CONFIG, toPlanInput } from "./config";

type User = ReturnType<typeof userEvent.setup>;

const bestResult = () =>
  screen
    .getByRole("heading", { level: 2, name: /^¡Disfrutá/ })
    .closest("section") as HTMLElement;

const calendar = () =>
  screen
    .getByRole("heading", { name: "Calendario del período" })
    .closest("section") as HTMLElement;

/** Accessible names of the suggested vacation days on the calendar. */
const vacationDays = () =>
  within(calendar())
    .queryAllByRole("button", { name: /: vacación sugerida/ })
    .map((button) => button.getAttribute("aria-label"));

/** Plans within one month: "Un mes", then the month in its select. */
async function chooseMonth(user: User, month: string) {
  await user.click(screen.getByRole("radio", { name: "Un mes" }));
  await user.selectOptions(screen.getByLabelText("Mes"), month);
}

function expectBest(headline: string, range: string, requested: string) {
  const best = within(bestResult());
  expect(best.getByRole("heading", { level: 2 }).textContent).toBe(headline);
  expect(best.getByText(range)).toBeDefined();
  expect(bestResult().textContent).toContain(
    `Días que debés solicitar: ${requested}.`,
  );
}

describe("first paint", () => {
  test("shows 9 days off with 3 vacation days, 22 to 24 March", () => {
    render(<Calculator />);

    expectBest(
      "¡Disfrutá 9 días libres usando solamente 3 días de vacaciones!",
      "Del sábado 20 al domingo 28 de marzo de 2027.",
      "22, 23 y 24 de marzo",
    );
    expect(vacationDays()).toEqual([
      "lunes 22 de marzo de 2027: vacación sugerida",
      "martes 23 de marzo de 2027: vacación sugerida",
      "miércoles 24 de marzo de 2027: vacación sugerida",
    ]);
    expect(
      within(calendar()).getByRole("button", {
        name: "jueves 25 de marzo de 2027: feriado libre, Jueves Santo, dentro del período",
      }),
    ).toBeDefined();
  });

  test("the server markup already carries the recommendation", () => {
    const html = renderToString(<Calculator />);
    expect(html).toContain(
      "¡Disfrutá 9 días libres usando solamente 3 días de vacaciones!",
    );
    expect(html).toContain("martes 23 de marzo de 2027: vacación sugerida");
  });

  test("offers two alternatives that do not overlap the best one", () => {
    render(<Calculator />);
    const alternatives = screen
      .getByRole("heading", { name: /Otras opciones/ })
      .closest("section") as HTMLElement;
    expect(within(alternatives).getAllByRole("listitem")).toHaveLength(2);
  });
});

describe("acceptance cases from the interface", () => {
  test("March, Monday to Friday, 3 days: request 22 to 24 for 9 days", async () => {
    const user = userEvent.setup();
    render(<Calculator />);
    await chooseMonth(user, "3");

    expectBest(
      "¡Disfrutá 9 días libres usando solamente 3 días de vacaciones!",
      "Del sábado 20 al domingo 28 de marzo de 2027.",
      "22, 23 y 24 de marzo",
    );
  });

  test("March, Monday to Saturday: 21 to 26 March, 6 days", async () => {
    const user = userEvent.setup();
    render(<Calculator />);
    await chooseMonth(user, "3");
    await user.click(screen.getByRole("radio", { name: "Lunes a sábado" }));

    expectBest(
      "¡Disfrutá 6 días libres usando solamente 3 días de vacaciones!",
      "Del domingo 21 al viernes 26 de marzo de 2027.",
      "22, 23 y 24 de marzo",
    );
    // The tie 25 to 30 March overlaps the best one, so it is not offered.
    expect(screen.queryByText(/al martes 30 de marzo/)).toBeNull();
  });

  test("August, Monday to Friday, 1 day: request 30 for 4 days", async () => {
    const user = userEvent.setup();
    render(<Calculator />);
    await chooseMonth(user, "8");
    await user.click(screen.getByRole("button", { name: "Un día menos" }));
    await user.click(screen.getByRole("button", { name: "Un día menos" }));

    expectBest(
      "¡Disfrutá 4 días libres usando solamente 1 día de vacaciones!",
      "Del sábado 28 al martes 31 de agosto de 2027.",
      "30 de agosto",
    );
    expect(vacationDays()).toEqual([
      "lunes 30 de agosto de 2027: vacación sugerida",
    ]);
  });
});

describe("range", () => {
  test("the month select shows only for a single month", async () => {
    const user = userEvent.setup();
    render(<Calculator />);
    expect(screen.getByRole("group", { name: "Rango" })).toBeDefined();
    expect(
      (screen.getByRole("radio", { name: "Todo el año" }) as HTMLInputElement)
        .checked,
    ).toBe(true);
    expect(screen.queryByLabelText("Mes")).toBeNull();

    await chooseMonth(user, "8");
    expect(bestResult().textContent).toContain("de agosto de 2027.");

    await user.click(screen.getByRole("radio", { name: "Todo el año" }));
    expect(screen.queryByLabelText("Mes")).toBeNull();
    expectBest(
      "¡Disfrutá 9 días libres usando solamente 3 días de vacaciones!",
      "Del sábado 20 al domingo 28 de marzo de 2027.",
      "22, 23 y 24 de marzo",
    );

    // Back to a single month, the last month chosen is restored.
    await user.click(screen.getByRole("radio", { name: "Un mes" }));
    expect((screen.getByLabelText("Mes") as HTMLSelectElement).value).toBe("8");
  });
});

describe("results and calendar", () => {
  test("choosing an alternative draws it on the calendar", async () => {
    const user = userEvent.setup();
    const [, second] = recommendVacations(toPlanInput(DEFAULT_CONFIG));
    if (!second) throw new Error("Expected an alternative");
    render(<Calculator />);

    await user.click(
      screen.getByRole("radio", {
        name: `Ver en el calendario: ${rangePhrase(second)}`,
      }),
    );

    expect(within(calendar()).getByText("Opción 2")).toBeDefined();
    expect(vacationDays()).toHaveLength(second.vacationDates.length);
    expect(
      within(calendar())
        .getAllByRole("button", { name: /: vacación sugerida/ })
        .map((button) => button.dataset.date),
    ).toEqual(second.vacationDates);
  });

  test("working every holiday changes the result and the calendar", async () => {
    const user = userEvent.setup();
    render(<Calculator />);
    await user.click(screen.getByRole("button", { name: /Feriados libres/ }));
    await user.click(screen.getByRole("button", { name: "Desactivar todos" }));

    expect(screen.getByText("0 de 12 activos")).toBeDefined();
    expect(
      within(calendar()).queryAllByRole("button", { name: /feriado libre/ }),
    ).toHaveLength(0);
    expect(
      within(bestResult()).getByRole("heading", { level: 2 }).textContent,
    ).toBe("¡Disfrutá 5 días libres usando solamente 3 días de vacaciones!");
  });

  test("the day detail shows on touch, not only on hover", async () => {
    const user = userEvent.setup();
    render(<Calculator />);
    await user.click(
      within(calendar()).getByRole("button", { name: /^viernes 26 de marzo/ }),
    );
    expect(within(calendar()).getByText("viernes 26 de marzo de 2027"));
    expect(
      within(calendar()).getByText(
        "Feriado libre · Viernes Santo · Período completo",
      ),
    ).toBeDefined();
  });
});

describe("keyboard", () => {
  test("every setting is reached with Tab and operated with keys", async () => {
    const user = userEvent.setup();
    render(<Calculator />);

    await user.tab();
    const stepper = screen.getByRole("spinbutton", {
      name: "Días de vacaciones disponibles",
    });
    expect(document.activeElement).toBe(stepper);
    await user.keyboard("{ArrowDown}");
    expect(stepper.getAttribute("aria-valuetext")).toBe("2 días");
    expect(
      within(bestResult()).getByRole("heading", { level: 2 }).textContent,
    ).toMatch(/usando solamente 2 días de vacaciones/);

    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText("Año"));
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("radio", { name: "Todo el año" }),
    );
    await user.keyboard("{ArrowRight}");
    expect(
      (screen.getByRole("radio", { name: "Un mes" }) as HTMLInputElement)
        .checked,
    ).toBe(true);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText("Mes"));

    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("radio", { name: "Lunes a viernes" }),
    );
    await user.keyboard("{ArrowRight}");
    expect(
      (
        screen.getByRole("radio", {
          name: "Lunes a sábado",
        }) as HTMLInputElement
      ).checked,
    ).toBe(true);

    await user.tab();
    const disclosure = screen.getByRole("button", { name: /Feriados libres/ });
    expect(document.activeElement).toBe(disclosure);
    await user.keyboard("{Enter}");
    expect(disclosure.getAttribute("aria-expanded")).toBe("true");

    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Desactivar todos" }),
    );
    await user.keyboard("{Enter}");
    expect(screen.getByText("0 de 12 activos")).toBeDefined();

    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("switch", { name: "Año Nuevo" }),
    );
    await user.keyboard(" ");
    expect(screen.getByText("1 de 12 activos")).toBeDefined();
  });

  test("the alternatives and the calendar days work with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Calculator />);

    const picks = screen.getAllByRole("radio", {
      name: /Ver en el calendario/,
    });
    picks[0]?.focus();
    await user.keyboard("{ArrowDown}");
    expect((picks[1] as HTMLInputElement).checked).toBe(true);
    expect(within(calendar()).getByText("Opción 2")).toBeDefined();

    await user.keyboard("{ArrowUp}");
    expect(within(calendar()).getByText("Tu mejor puente")).toBeDefined();

    // Tab leaves the group for the share actions of the best result...
    for (const name of [/WhatsApp/, /Copiar resumen/, /Copiar enlace/]) {
      await user.tab();
      expect(document.activeElement?.textContent).toMatch(name);
    }
    // ...and the calendar is a single tab stop: the first day of the period.
    await user.tab();
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      "sábado 20 de marzo de 2027: fin de semana, dentro del período",
    );
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      "martes 23 de marzo de 2027: vacación sugerida",
    );
    expect(within(calendar()).getByText("martes 23 de marzo de 2027"));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.getAttribute("data-date")).toBe(
      "2027-03-30",
    );
    await user.keyboard("{Home}");
    expect(document.activeElement?.getAttribute("data-date")).toBe(
      "2027-03-29",
    );
  });
});

describe("bringing the calendar into view", () => {
  /** Puts the calendar below the fold of an 800 px viewport. */
  function calendarOutOfView() {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 1400, width: 360, height: 700 }),
    );
    vi.stubGlobal("innerHeight", 800);
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({ matches: reducedMotion, media: query })),
    );
    return scrollIntoView;
  }

  let reducedMotion = false;

  afterEach(() => {
    reducedMotion = false;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  });

  const alternativePicks = () =>
    screen.getAllByRole("radio", { name: /Ver en el calendario/ });

  test("a tap on an alternative scrolls to the hidden calendar", async () => {
    const scrollIntoView = calendarOutOfView();
    const user = userEvent.setup();
    render(<Calculator />);

    await user.click(alternativePicks()[1] as HTMLElement);
    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "start",
    });
  });

  test("without animation when reduced motion is preferred", async () => {
    reducedMotion = true;
    const scrollIntoView = calendarOutOfView();
    const user = userEvent.setup();
    render(<Calculator />);

    await user.click(alternativePicks()[1] as HTMLElement);
    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: "auto",
      block: "start",
    });
  });

  test("the arrow keys never move the page", async () => {
    const scrollIntoView = calendarOutOfView();
    const user = userEvent.setup();
    render(<Calculator />);

    alternativePicks()[0]?.focus();
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowUp}");
    expect((alternativePicks()[1] as HTMLInputElement).checked).toBe(true);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
