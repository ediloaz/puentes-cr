import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { UrlCalculator } from "./url-calculator";

const location = vi.hoisted(() => ({ search: "" }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(location.search),
}));

function open(search: string) {
  location.search = search;
  window.history.replaceState(null, "", `/${search}`);
  render(<UrlCalculator />);
}

const bestResult = () =>
  screen
    .getByRole("heading", { level: 2, name: /^¡Disfrutá/ })
    .closest("section") as HTMLElement;

const headline = () =>
  within(bestResult()).getByRole("heading", { level: 2 }).textContent;

beforeEach(() => {
  vi.spyOn(window.history, "replaceState");
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("configuration from the URL", () => {
  test("1 day in August shows 28 to 31 August, requesting the 30th", () => {
    open("?dias=1&mes=8");

    expect(headline()).toBe(
      "¡Disfrutá 4 días libres usando solamente 1 día de vacaciones!",
    );
    expect(bestResult().textContent).toContain(
      "Días que debés solicitar: 30 de agosto.",
    );
    expect((screen.getByLabelText("Mes") as HTMLSelectElement).value).toBe("8");
    expect(
      (screen.getByRole("radio", { name: "Un mes" }) as HTMLInputElement)
        .checked,
    ).toBe(true);
  });

  test("Monday to Saturday and a worked holiday reach the form", () => {
    open("?dias=5&jornada=ls&sin=dia-de-la-madre");

    expect(
      (
        screen.getByRole("radio", {
          name: "Lunes a sábado",
        }) as HTMLInputElement
      ).checked,
    ).toBe(true);
    expect(screen.getByText(/11 de 12 activos/)).toBeDefined();
  });

  test("invalid parameters show the default result, with no error", () => {
    open("?dias=99&mes=13&anio=1990&jornada=%&sin=%E0%A4%A");

    expect(headline()).toBe(
      "¡Disfrutá 9 días libres usando solamente 3 días de vacaciones!",
    );
    expect(screen.queryByText(/error/i)).toBeNull();
  });

  test("the month remembered by the range switch is the one from the URL", async () => {
    const user = userEvent.setup();
    open("?mes=8");

    await user.click(screen.getByRole("radio", { name: "Todo el año" }));
    await user.click(screen.getByRole("radio", { name: "Un mes" }));

    expect((screen.getByLabelText("Mes") as HTMLSelectElement).value).toBe("8");
  });
});

describe("the URL follows the configuration", () => {
  test("loading does not touch the URL", () => {
    open("?dias=99");
    expect(window.history.replaceState).toHaveBeenCalledTimes(1); // by open()
  });

  test("every change replaces the URL, never pushing history", async () => {
    const user = userEvent.setup();
    const push = vi.spyOn(window.history, "pushState");
    open("");

    await user.click(screen.getByRole("button", { name: "Un día más" }));
    expect(window.location.pathname + window.location.search).toBe("/?dias=4");

    await user.click(screen.getByRole("radio", { name: "Un mes" }));
    await user.selectOptions(screen.getByLabelText("Mes"), "3");
    expect(window.location.search).toBe("?dias=4&mes=3");

    await user.click(screen.getByRole("button", { name: "Un día menos" }));
    await user.click(screen.getByRole("radio", { name: "Todo el año" }));
    expect(window.location.pathname + window.location.search).toBe("/");
    expect(push).not.toHaveBeenCalled();
  });

  test("the copied link carries the configuration", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    open("?dias=1&mes=8");

    await user.click(screen.getByRole("button", { name: "Copiar enlace" }));

    expect(writeText).toHaveBeenCalledWith(
      `${window.location.origin}/?dias=1&mes=8`,
    );
  });
});
