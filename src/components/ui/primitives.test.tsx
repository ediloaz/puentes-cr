import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Chip } from "./chip";
import { DAY_STATE_ORDER, DAY_STATES, DayLegend } from "./day-state";
import { NumberStepper } from "./number-stepper";
import { Section } from "./section";
import { SegmentedControl } from "./segmented-control";
import { Switch } from "./switch";

// Vitest runs without globals, so Testing Library does not clean up by itself.
afterEach(cleanup);

function StatefulStepper({ initial = 3 }: { initial?: number }) {
  const [value, setValue] = useState(initial);
  return (
    <NumberStepper
      label="Días de vacaciones"
      value={value}
      onChange={setValue}
      unit={(n) => (n === 1 ? "día" : "días")}
    />
  );
}

describe("NumberStepper", () => {
  test("is a single tab stop operated with the keyboard", async () => {
    const user = userEvent.setup();
    render(<StatefulStepper />);
    const spin = screen.getByRole("spinbutton", { name: "Días de vacaciones" });

    await user.tab();
    expect(document.activeElement).toBe(spin);
    expect(spin.getAttribute("aria-valuetext")).toBe("3 días");

    await user.keyboard("{ArrowUp}{ArrowRight}");
    expect(spin.getAttribute("aria-valuenow")).toBe("5");
    await user.keyboard("{ArrowDown}");
    expect(spin.getAttribute("aria-valuenow")).toBe("4");
    await user.keyboard("{End}");
    expect(spin.getAttribute("aria-valuenow")).toBe("10");
    await user.keyboard("{ArrowUp}{PageUp}");
    expect(spin.getAttribute("aria-valuenow")).toBe("10");
    await user.keyboard("{Home}");
    expect(spin.getAttribute("aria-valuetext")).toBe("1 día");
    await user.keyboard("{PageDown}");
    expect(spin.getAttribute("aria-valuenow")).toBe("1");

    await user.tab();
    expect(document.activeElement).not.toBe(spin);
  });

  test("buttons step the value and disable at the limits", async () => {
    const user = userEvent.setup();
    render(<StatefulStepper initial={9} />);
    const plus = screen.getByRole("button", { name: "Sumar uno" });

    await user.click(plus);
    expect(screen.getByRole("spinbutton").getAttribute("aria-valuenow")).toBe(
      "10",
    );
    expect((plus as HTMLButtonElement).disabled).toBe(true);

    await user.click(screen.getByRole("button", { name: "Restar uno" }));
    expect(screen.getByRole("spinbutton").getAttribute("aria-valuenow")).toBe(
      "9",
    );
  });
});

describe("SegmentedControl", () => {
  function Week() {
    const [value, setValue] = useState<"a" | "b" | "c">("a");
    return (
      <SegmentedControl
        label="Jornada"
        value={value}
        onChange={setValue}
        options={[
          { value: "a", label: "Lunes a viernes" },
          { value: "b", label: "Lunes a sábado" },
          { value: "c", label: "Otra" },
        ]}
      />
    );
  }

  test("is a labelled radio group moved with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Week />);
    expect(screen.getByRole("group", { name: "Jornada" })).toBeDefined();
    const first = screen.getByRole("radio", { name: "Lunes a viernes" });
    const second = screen.getByRole("radio", { name: "Lunes a sábado" });

    await user.tab();
    expect(document.activeElement).toBe(first);
    await user.keyboard("{ArrowRight}");
    expect((second as HTMLInputElement).checked).toBe(true);
    expect(document.activeElement).toBe(second);
  });
});

describe("Switch and Checkbox", () => {
  test("the switch toggles with Space and Enter", async () => {
    const user = userEvent.setup();
    function Stateful() {
      const [on, setOn] = useState(true);
      return (
        <Switch
          label="Todos los feriados libres"
          description="Desactivalo para elegirlos."
          checked={on}
          onChange={setOn}
        />
      );
    }
    render(<Stateful />);
    const toggle = screen.getByRole("switch", {
      name: "Todos los feriados libres",
    });
    expect(toggle.getAttribute("aria-checked")).toBe("true");

    await user.tab();
    await user.keyboard(" ");
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    await user.keyboard("{Enter}");
    expect(toggle.getAttribute("aria-checked")).toBe("true");
  });

  test("the checkbox toggles with Space", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Checkbox label="Viernes Santo" checked={false} onChange={onChange} />,
    );

    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("checkbox", { name: "Viernes Santo" }),
    );
    await user.keyboard(" ");
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("static primitives", () => {
  test("Button defaults to type=button and runs on Enter", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Copiar</Button>);
    const button = screen.getByRole("button", { name: "Copiar" });
    expect(button.getAttribute("type")).toBe("button");

    await user.tab();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test("Section is a region named by its heading", () => {
    render(
      <Section title="Tu mejor puente" eyebrow="Resultado">
        <Chip>9 días</Chip>
      </Section>,
    );
    expect(
      screen.getByRole("region", { name: "Tu mejor puente" }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 2, name: "Tu mejor puente" }),
    ).toBeDefined();
  });

  test("the legend lists the five day states", () => {
    render(<DayLegend />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(
      DAY_STATE_ORDER.map((state) => DAY_STATES[state].label),
    );
  });

  test("day states use semantic tokens, never raw palette colors", () => {
    for (const state of DAY_STATE_ORDER) {
      expect(DAY_STATES[state].cellClassName).toMatch(/\bbg-day-/);
      expect(DAY_STATES[state].cellClassName).not.toMatch(
        /-(?:50|[1-9]00|950)\b/,
      );
    }
  });
});
