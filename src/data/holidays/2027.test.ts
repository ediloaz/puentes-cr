// @vitest-environment node
import { expect, test } from "vitest";
import { getWeekday } from "@/domain/dates";
import { holidays2027 } from "./2027";

test("matches the official 2027 calendar", () => {
  expect(
    holidays2027.holidays.map(({ id, date, name }) => [
      id,
      date,
      getWeekday(date),
      name,
    ]),
  ).toEqual([
    ["ano-nuevo", "2027-01-01", 5, "Año Nuevo"],
    ["jueves-santo", "2027-03-25", 4, "Jueves Santo"],
    ["viernes-santo", "2027-03-26", 5, "Viernes Santo"],
    ["juan-santamaria", "2027-04-11", 0, "Día de Juan Santamaría"],
    ["dia-del-trabajo", "2027-05-01", 6, "Día Internacional del Trabajo"],
    ["anexion-de-nicoya", "2027-07-25", 0, "Anexión del Partido de Nicoya"],
    [
      "virgen-de-los-angeles",
      "2027-08-02",
      1,
      "Día de la Virgen de los Ángeles",
    ],
    ["dia-de-la-madre", "2027-08-15", 0, "Día de la Madre"],
    [
      "persona-negra",
      "2027-08-31",
      2,
      "Día de la Persona Negra y la Cultura Afrocostarricense",
    ],
    ["independencia", "2027-09-15", 3, "Día de la Independencia"],
    ["abolicion-del-ejercito", "2027-12-01", 3, "Abolición del Ejército"],
    ["navidad", "2027-12-25", 6, "Navidad"],
  ]);
});

test("records its official source", () => {
  expect(holidays2027.year).toBe(2027);
  expect(holidays2027.source).toEqual({
    url: "https://www.mtss.go.cr/temas-laborales/feriados/feriados_calendario_2027.pdf",
    reference: "CARTA-FP-MTSS-DAJ-DALR-566-2026",
    publishedOn: "2026-11-30",
    consultedOn: "2026-12-29",
  });
});

test("classifies the pay of every holiday as page 1 of the source does", () => {
  const ids = holidays2027.holidays.map(({ id }) => id);
  expect(Object.keys(holidays2027.pay).sort()).toEqual([...ids].sort());
  const optional = holidays2027.holidays
    .filter(({ id }) => holidays2027.pay[id] === "optional")
    .map(({ date }) => date);
  expect(optional).toEqual(["2027-08-02", "2027-08-31", "2027-12-01"]);
});
