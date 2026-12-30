// @vitest-environment node
import { describe, expect, test } from "vitest";
import {
  configHref,
  DEFAULT_CONFIG,
  parseConfigParams,
  serializeConfigParams,
  sharedConfigHref,
  type CalculatorConfig,
} from "./url-params";

const parse = (query: string) => parseConfigParams(new URLSearchParams(query));

const config = (patch: Partial<CalculatorConfig>): CalculatorConfig => ({
  ...DEFAULT_CONFIG,
  ...patch,
});

describe("parseConfigParams", () => {
  test("no parameters is the default configuration", () => {
    expect(parse("")).toEqual(DEFAULT_CONFIG);
  });

  test("1 day in August, the rest by default", () => {
    expect(parse("?dias=1&mes=8")).toEqual(
      config({ vacationDays: 1, month: 8 }),
    );
  });

  test("5 days, Monday to Saturday, Mother's Day worked", () => {
    expect(parse("?dias=5&jornada=ls&sin=dia-de-la-madre")).toEqual(
      config({
        vacationDays: 5,
        workWeek: "mon-sat",
        workedHolidayIds: new Set(["dia-de-la-madre"]),
      }),
    );
  });

  test("out of range values fall back to the defaults", () => {
    expect(parse("?dias=99&mes=13&anio=1990")).toEqual(DEFAULT_CONFIG);
  });

  test.each([
    "dias=0",
    "dias=11",
    "dias=-3",
    "dias=2.5",
    "dias=3e1",
    "dias=",
    "dias=tres",
    "dias=99999999999999999999",
    "mes=0",
    "mes=1x",
    "anio=2026",
    "anio=dosmil",
    "jornada=lunes",
    "jornada=",
    "sin=",
    "sin=,,",
    "sin=no-existe",
    "sin=%E0%A4%A",
    "otro=1",
  ])("%s is ignored", (query) => {
    expect(parse(query)).toEqual(DEFAULT_CONFIG);
  });

  test("valid values survive next to invalid ones", () => {
    expect(parse("dias=x&mes=3&jornada=nope&sin=navidad,inventado")).toEqual(
      config({ month: 3, workedHolidayIds: new Set(["navidad"]) }),
    );
  });

  test("tolerates spaces and leading zeros", () => {
    expect(parse("dias=%205&mes=08&sin=%20navidad%20")).toEqual(
      config({
        vacationDays: 5,
        month: 8,
        workedHolidayIds: new Set(["navidad"]),
      }),
    );
  });

  test("the first of a repeated parameter wins", () => {
    expect(parse("dias=4&dias=7").vacationDays).toBe(4);
  });

  test("no source is the default configuration", () => {
    expect(parseConfigParams(null)).toEqual(DEFAULT_CONFIG);
  });

  test("reads any source with a get method", () => {
    expect(
      parseConfigParams({ get: (name) => (name === "dias" ? "2" : null) }),
    ).toEqual(config({ vacationDays: 2 }));
  });
});

describe("serializeConfigParams", () => {
  test("the default configuration is an empty query", () => {
    expect(serializeConfigParams(DEFAULT_CONFIG)).toBe("");
  });

  test("leaves the defaults out", () => {
    expect(serializeConfigParams(config({ vacationDays: 1, month: 8 }))).toBe(
      "dias=1&mes=8",
    );
  });

  test("every parameter, holidays in calendar order", () => {
    expect(
      serializeConfigParams(
        config({
          vacationDays: 10,
          month: 12,
          workWeek: "mon-sat",
          workedHolidayIds: new Set(["navidad", "ano-nuevo"]),
        }),
      ),
    ).toBe("dias=10&mes=12&jornada=ls&sin=ano-nuevo,navidad");
  });

  test("drops holiday ids the year does not have", () => {
    expect(
      serializeConfigParams(
        config({ workedHolidayIds: new Set(["inventado"]) }),
      ),
    ).toBe("");
  });

  test("writes the year when it is not the latest one", () => {
    expect(serializeConfigParams(config({ year: 2026 }))).toBe("anio=2026");
  });
});

describe("round trip", () => {
  const configs: CalculatorConfig[] = [
    DEFAULT_CONFIG,
    config({ vacationDays: 1, month: 8 }),
    config({ month: 3, workWeek: "mon-sat" }),
    config({
      vacationDays: 5,
      workWeek: "mon-sat",
      workedHolidayIds: new Set(["dia-de-la-madre"]),
    }),
    config({
      vacationDays: 10,
      month: 1,
      workedHolidayIds: new Set([
        "ano-nuevo",
        "jueves-santo",
        "viernes-santo",
        "navidad",
      ]),
    }),
    ...Array.from({ length: 10 }, (_, index) =>
      config({ vacationDays: index + 1 }),
    ),
    ...Array.from({ length: 12 }, (_, index) =>
      config({ month: (index + 1) as CalculatorConfig["month"] }),
    ),
  ];

  test.each(configs.map((value) => [serializeConfigParams(value), value]))(
    "'%s' reads back the same configuration",
    (query, value) => {
      expect(parse(query as string)).toEqual(value);
    },
  );

  test.each(configs.map((value) => [sharedConfigHref(value), value]))(
    "the shared link '%s' reads back the same configuration",
    (href, value) => {
      const url = new URL(href as string, "https://example.com");
      expect(url.searchParams.get("anio")).toBe(String(DEFAULT_CONFIG.year));
      expect(parseConfigParams(url.searchParams)).toEqual(value);
    },
  );

  test("serializing a parsed query normalizes it", () => {
    expect(
      serializeConfigParams(
        parse("sin=navidad,ano-nuevo,navidad&jornada=lv&dias=3&mes=2"),
      ),
    ).toBe("mes=2&sin=ano-nuevo,navidad");
  });
});

describe("pinning the year", () => {
  test("writes the default year only when asked", () => {
    expect(serializeConfigParams(DEFAULT_CONFIG, { pinYear: true })).toBe(
      `anio=${DEFAULT_CONFIG.year}`,
    );
    expect(
      serializeConfigParams(config({ vacationDays: 1, month: 8 }), {
        pinYear: true,
      }),
    ).toBe(`dias=1&anio=${DEFAULT_CONFIG.year}&mes=8`);
  });

  test("an explicit year is written once", () => {
    expect(
      serializeConfigParams(config({ year: 2026 }), { pinYear: true }),
    ).toBe("anio=2026");
  });
});

describe("sharedConfigHref", () => {
  test("always carries the year, also for the default configuration", () => {
    expect(sharedConfigHref(DEFAULT_CONFIG)).toBe(
      `/?anio=${DEFAULT_CONFIG.year}`,
    );
    expect(sharedConfigHref(config({ month: 3 }), "/calculadora")).toBe(
      `/calculadora?anio=${DEFAULT_CONFIG.year}&mes=3`,
    );
  });
});

describe("configHref", () => {
  test("the default configuration links to the bare path", () => {
    expect(configHref(DEFAULT_CONFIG)).toBe("/");
  });

  test("adds the query", () => {
    expect(configHref(config({ vacationDays: 1, month: 8 }))).toBe(
      "/?dias=1&mes=8",
    );
    expect(configHref(config({ month: 3 }), "/calculadora")).toBe(
      "/calculadora?mes=3",
    );
  });
});
