import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { BridgesPage } from "./bridges-page";
import { HolidaysPage } from "./holidays-page";
import { HolyWeekPage } from "./holy-week-page";
import { HomeContent } from "./home-content";
import { PastYears } from "./past-years";

const jsonLdTypes = (container: HTMLElement) =>
  [...container.querySelectorAll('script[type="application/ld+json"]')].flatMap(
    (script) =>
      (
        JSON.parse(script.textContent ?? "") as {
          "@graph": { "@type": string }[];
        }
      )["@graph"].map((node) => node["@type"]),
  );

const hrefOf = (name: string | RegExp) =>
  screen.getByRole("link", { name }).getAttribute("href");

describe("holidays page", () => {
  test("renders the official table with pay and weekend marks", () => {
    const { container } = render(<HolidaysPage year={2027} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Feriados de Costa Rica 2027",
    );

    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(12);
    const august = within(rows[6] as HTMLElement);
    expect(august.getByRole("rowheader").textContent).toBe(
      "Día de la Virgen de los Ángeles",
    );
    expect(august.getAllByRole("cell").map((cell) => cell.textContent)).toEqual(
      ["2 de agostolunes", "lunes", "No obligatorio"],
    );
    expect(rows[3]?.textContent).toContain("fin de semana");
    expect(rows[0]?.textContent).not.toContain("fin de semana");

    expect(
      screen
        .getByRole("link", { name: /CARTA-FP-MTSS-DAJ-DALR-566-2026/ })
        .getAttribute("href"),
    ).toBe(
      "https://www.mtss.go.cr/temas-laborales/feriados/feriados_calendario_2027.pdf",
    );
    expect(jsonLdTypes(container)).toEqual([
      "WebPage",
      "BreadcrumbList",
      "FAQPage",
    ]);
  });

  test("breadcrumbs mark the current page", () => {
    render(<HolidaysPage year={2027} />);
    const nav = screen.getByRole("navigation", { name: "Ruta de navegación" });
    expect(
      within(nav).getByRole("link", { name: "Inicio" }).getAttribute("href"),
    ).toBe("/");
    expect(
      within(nav).getByText("Feriados 2027").getAttribute("aria-current"),
    ).toBe("page");
  });

  test("links pay questions to the labor calculator", () => {
    render(<HolidaysPage year={2027} />);
    expect(hrefOf(/Calculadora Laboral de Costa Rica/)).toBe(
      "https://calculadora-laboral.ediloaz.com",
    );
  });
});

describe("Holy Week page", () => {
  test("lists the days and the plans of both work weeks", () => {
    const { container } = render(<HolyWeekPage year={2027} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Semana Santa 2027 en Costa Rica",
    );
    const [days, monFri, monSat] = screen.getAllByRole("table");
    expect(within(days as HTMLElement).getAllByRole("row")).toHaveLength(6);
    expect(
      within(monFri as HTMLElement).getAllByRole("row")[3]?.textContent,
    ).toBe("3 días922, 23 y 24 de marzoDel 20 al 28 de marzo de 2027");
    expect(
      within(monSat as HTMLElement).getAllByRole("row")[3]?.textContent,
    ).toBe("3 días622, 23 y 24 de marzoDel 21 al 26 de marzo de 2027");
    expect(
      hrefOf("Abrí marzo de 2027 de lunes a sábado en la calculadora"),
    ).toBe("/?mes=3&jornada=ls");
    expect(jsonLdTypes(container)).toContain("FAQPage");
  });
});

describe("bridges page", () => {
  test("shows long weekends and links each budget to the calculator", () => {
    const { container } = render(<BridgesPage year={2027} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Los mejores puentes de 2027 en Costa Rica",
    );
    expect(
      screen.getByRole("heading", { name: "Fines de semana largos de 2027" }),
    ).toBeDefined();
    expect(hrefOf("Ver los puentes con 1 día en la calculadora")).toBe(
      "/?dias=1",
    );
    expect(hrefOf("Ver los puentes con 3 días en la calculadora")).toBe("/");
    expect(hrefOf("Abrí la calculadora de lunes a sábado")).toBe(
      "/?jornada=ls",
    );
    expect(jsonLdTypes(container)).toEqual(["WebPage", "BreadcrumbList"]);
  });
});

describe("home content", () => {
  test("links the examples to the configured calculator and the guides", () => {
    render(<HomeContent year={2027} />);
    expect(hrefOf(/Con 2 días, en enero/)).toBe("/?dias=2&mes=1");
    expect(hrefOf(/Con 3 días, de lunes a sábado/)).toBe("/?jornada=ls");
    expect(hrefOf(/Feriados 2027/)).toBe("/feriados-costa-rica-2027");
    expect(hrefOf(/Semana Santa 2027/)).toBe("/semana-santa-2027");
    expect(hrefOf(/Puentes 2027/)).toBe("/puentes-2027");
    expect(
      screen.getByRole("heading", { name: "Preguntas frecuentes" }),
    ).toBeDefined();
  });
});

describe("past years", () => {
  test("with a single year there is no block", () => {
    render(<HomeContent year={2027} />);
    expect(
      screen.queryByRole("heading", { name: "Años anteriores" }),
    ).toBeNull();
  });

  test("links every page of every earlier year", () => {
    const { container } = render(<PastYears years={[2027]} />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Años anteriores" }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 3, name: "2027" }),
    ).toBeDefined();
    expect(
      [...container.querySelectorAll("a")].map((a) => a.getAttribute("href")),
    ).toEqual([
      "/feriados-costa-rica-2027",
      "/semana-santa-2027",
      "/puentes-2027",
    ]);
  });

  test("renders nothing without earlier years", () => {
    const { container } = render(<PastYears years={[]} />);
    expect(container.innerHTML).toBe("");
  });
});
