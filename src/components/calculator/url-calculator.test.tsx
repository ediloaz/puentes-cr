import { act, render, screen, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { CalculatorProps } from "./calculator";
import { PENDING_CONFIG_ATTRIBUTE } from "./pending-config";
import { UrlCalculator } from "./url-calculator";

/**
 * The query the router reports. Like Next, it follows the address, but only
 * once `sync()` says so: after a `replaceState` it lags a render behind.
 */
const router = vi.hoisted(() => ({ search: "", prerendering: false }));
const sync = () => {
  router.search = window.location.search;
};

vi.mock("next/navigation", () => ({
  useSearchParams: () => {
    // Like a static prerender, which has no query to give.
    if (router.prerendering) throw new Error("useSearchParams in prerender");
    return new URLSearchParams(router.search);
  },
}));

/** Renders of the calculator, counted through a pass-through wrapper. */
const renders = vi.hoisted(() => ({ count: 0 }));

vi.mock("./calculator", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./calculator")>();
  return {
    ...actual,
    Calculator: (props: CalculatorProps) => {
      renders.count += 1;
      return actual.Calculator(props);
    },
  };
});

function open(search: string) {
  window.history.replaceState(null, "", `/${search}`);
  sync();
  return render(<UrlCalculator />);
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
      `${window.location.origin}/?dias=1&anio=2027&mes=8`,
    );
  });
});

describe("following links inside the page", () => {
  test("a link to /?mes=3 reconfigures the mounted calculator", () => {
    const { rerender } = open("");
    expect(
      (screen.getByRole("radio", { name: "Todo el año" }) as HTMLInputElement)
        .checked,
    ).toBe(true);

    // What a client navigation to `/?mes=3` does to the address and the hook.
    window.history.pushState(null, "", "/?mes=3");
    sync();
    rerender(<UrlCalculator />);

    expect((screen.getByLabelText("Mes") as HTMLSelectElement).value).toBe("3");
    expect(headline()).toBe(
      "¡Disfrutá 9 días libres usando solamente 3 días de vacaciones!",
    );
    expect(bestResult().textContent).toContain("22, 23 y 24 de marzo");
  });

  test("its own changes keep the calculator mounted, focus included", async () => {
    const user = userEvent.setup();
    const { rerender } = open("?mes=8");
    const more = screen.getByRole("button", { name: "Un día más" });

    // The calculator renders with the router still on the old query…
    await user.click(more);
    expect(more.isConnected).toBe(true);
    // …and again once the router catches up.
    sync();
    rerender(<UrlCalculator />);
    await user.click(more);
    sync();
    rerender(<UrlCalculator />);

    expect(window.location.search).toBe("?dias=5&mes=8");
    expect(more.isConnected).toBe(true);
    expect(document.activeElement).toBe(more);
  });

  test("an address that means the same configuration changes nothing", async () => {
    const user = userEvent.setup();
    const { rerender } = open("?dias=4");
    const more = screen.getByRole("button", { name: "Un día más" });
    await user.click(more);
    sync();
    rerender(<UrlCalculator />);

    // Same configuration, written another way.
    window.history.replaceState(null, "", "/?jornada=lv&dias=5&utm_source=x");
    sync();
    rerender(<UrlCalculator />);

    expect(more.isConnected).toBe(true);
  });
});

describe("the dimmed default", () => {
  test("is lit again once the configured calculator is on screen", () => {
    document.documentElement.setAttribute(PENDING_CONFIG_ATTRIBUTE, "");
    open("?dias=1&mes=8");
    expect(
      document.documentElement.hasAttribute(PENDING_CONFIG_ATTRIBUTE),
    ).toBe(false);
  });
});

describe("the prerendered calculator", () => {
  const prerender = () => {
    router.prerendering = true;
    try {
      return renderToString(<UrlCalculator />);
    } finally {
      router.prerendering = false;
    }
  };

  test("renders the default without reading the URL", () => {
    const html = prerender();
    expect(html).toContain(
      "¡Disfrutá 9 días libres usando solamente 3 días de vacaciones!",
    );
  });

  test("is hydrated as is, keeping its nodes, on the clean URL", async () => {
    const container = document.createElement("div");
    container.innerHTML = prerender();
    document.body.append(container);
    window.history.replaceState(null, "", "/");
    sync();
    const before = container.querySelector("h2[id]");
    const errors = vi.fn();

    await act(async () => {
      hydrateRoot(container, <UrlCalculator />, { onRecoverableError: errors });
    });

    expect(errors).not.toHaveBeenCalled();
    expect(before?.isConnected).toBe(true);
    container.remove();
  });

  test("renders the calculator only once, to hydrate it, on the clean URL", async () => {
    const container = document.createElement("div");
    container.innerHTML = prerender();
    document.body.append(container);
    window.history.replaceState(null, "", "/");
    sync();
    renders.count = 0;

    await act(async () => {
      hydrateRoot(container, <UrlCalculator />);
    });

    expect(renders.count).toBe(1);
    container.remove();
  });

  test("shows the configured result once hydrated", async () => {
    const container = document.createElement("div");
    container.innerHTML = prerender();
    document.body.append(container);
    window.history.replaceState(null, "", "/?dias=1&mes=8");
    sync();
    const errors = vi.fn();

    await act(async () => {
      hydrateRoot(container, <UrlCalculator />, { onRecoverableError: errors });
    });

    expect(errors).not.toHaveBeenCalled();
    expect(container.textContent).toContain(
      "¡Disfrutá 4 días libres usando solamente 1 día de vacaciones!",
    );
    container.remove();
  });
});
