import type { HolidayYear } from "./types";

/** Costa Rica 2027, as published by the Ministry of Labor (MTSS). */
export const holidays2027: HolidayYear = {
  year: 2027,
  source: {
    url: "https://www.mtss.go.cr/temas-laborales/feriados/feriados_calendario_2027.pdf",
    consultedOn: "2026-12-29",
  },
  holidays: [
    { id: "ano-nuevo", date: "2027-01-01", name: "Año Nuevo" },
    { id: "jueves-santo", date: "2027-03-25", name: "Jueves Santo" },
    { id: "viernes-santo", date: "2027-03-26", name: "Viernes Santo" },
    {
      id: "juan-santamaria",
      date: "2027-04-11",
      name: "Día de Juan Santamaría",
    },
    {
      id: "dia-del-trabajo",
      date: "2027-05-01",
      name: "Día Internacional del Trabajo",
    },
    {
      id: "anexion-de-nicoya",
      date: "2027-07-25",
      name: "Anexión del Partido de Nicoya",
    },
    {
      id: "virgen-de-los-angeles",
      date: "2027-08-02",
      name: "Día de la Virgen de los Ángeles",
    },
    { id: "dia-de-la-madre", date: "2027-08-15", name: "Día de la Madre" },
    {
      id: "persona-negra",
      date: "2027-08-31",
      name: "Día de la Persona Negra y la Cultura Afrocostarricense",
    },
    {
      id: "independencia",
      date: "2027-09-15",
      name: "Día de la Independencia",
    },
    {
      id: "abolicion-del-ejercito",
      date: "2027-12-01",
      name: "Abolición del Ejército",
    },
    { id: "navidad", date: "2027-12-25", name: "Navidad" },
  ],
};
