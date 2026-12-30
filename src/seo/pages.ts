import {
  AVAILABLE_YEARS,
  contentPagePath,
  DEFAULT_CONFIG,
  formatDateList,
  formatShortDateRange,
  getHolidayYear,
  holidayCalendar,
  holyWeekOf,
  type ContentPage,
  type ContentPageKind,
  type IsoDate,
} from "@/domain";

export const SITE_NAME = "Puentes CR";

/** Last edit of the page copy. Update it when the texts change. */
export const CONTENT_REVISED_ON: IsoDate = "2026-12-29";

/** The year the calculator opens with: the latest one with data. */
export const LATEST_YEAR = DEFAULT_CONFIG.year;

/** Everything a page says about itself, in search results and in its header. */
export interface PageCopy {
  readonly path: string;
  /** Title without the site name. */
  readonly title: string;
  readonly description: string;
  /** The H1. */
  readonly heading: string;
  /** Short name for breadcrumbs and link lists. */
  readonly label: string;
  /** One line under the label in link lists. */
  readonly blurb: string;
}

/**
 * One main search intent per page, so no two pages compete for it:
 * the calculator answers "qué días pedir de vacaciones", the others
 * "feriados Costa Rica", "Semana Santa" and "puentes / fines de semana largos".
 */
export function homeCopy(year: number = LATEST_YEAR): PageCopy {
  return {
    path: "/",
    title: `Qué días pedir de vacaciones en ${year} en Costa Rica`,
    description: `Calculadora gratuita: elegí cuántos días de vacaciones tenés y te mostramos qué días pedir en ${year} para juntarlos con feriados y fines de semana en Costa Rica.`,
    heading: `Calculá qué días pedir de vacaciones en ${year}`,
    label: "Calculadora de puentes",
    blurb:
      "Elegí tus días de vacaciones y tu jornada, y mirá qué fechas te conviene pedir.",
  };
}

export function contentPageCopy(page: ContentPage): PageCopy {
  const path = contentPagePath(page);
  const { year } = page;
  switch (page.kind) {
    case "holidays": {
      const rows = holidayCalendar(year);
      const mandatory = rows.filter(({ pay }) => pay === "mandatory").length;
      return {
        path,
        title: `Feriados Costa Rica ${year}: calendario oficial y pago obligatorio`,
        description: `Los ${rows.length} feriados de Costa Rica en ${year} con fecha, día de la semana y si son de pago obligatorio (${mandatory}) o no, según el calendario oficial del Ministerio de Trabajo.`,
        heading: `Feriados de Costa Rica ${year}`,
        label: `Feriados ${year}`,
        blurb: `Los ${rows.length} feriados oficiales con su día de la semana y su tipo de pago.`,
      };
    }
    case "holy-week": {
      const holyWeek = holyWeekOf(year);
      const dates = holyWeek
        ? ` ${lowerFirst(
            formatShortDateRange(holyWeek.palmSunday, holyWeek.easterSunday),
          ).replace(/\.$/, ",")}`
        : "";
      return {
        path,
        title: `Semana Santa ${year} en Costa Rica: fechas y cómo aprovecharla`,
        description: `Semana Santa ${year} en Costa Rica:${dates} con feriado el Jueves y el Viernes Santo. Cuántos días libres juntás con 1 a 5 días de vacaciones, según tu jornada.`,
        heading: `Semana Santa ${year} en Costa Rica`,
        label: `Semana Santa ${year}`,
        blurb:
          "Las fechas y cuántos días libres juntás con 1 a 5 días de vacaciones.",
      };
    }
    case "bridges":
      return {
        path,
        title: `Puentes y fines de semana largos ${year} en Costa Rica`,
        description: `Los mejores puentes de ${year} en Costa Rica para 1 a 5 días de vacaciones, con las fechas exactas a solicitar, y los fines de semana largos que no piden ninguna.`,
        heading: `Los mejores puentes de ${year} en Costa Rica`,
        label: `Puentes ${year}`,
        blurb:
          "Los mejores puentes para cada cantidad de días y los fines de semana largos.",
      };
  }
}

/** The copy of every page of a year, in reading order: calculator first. */
export function yearPagesCopy(year: number): PageCopy[] {
  const kinds: readonly ContentPageKind[] = [
    "holidays",
    "holy-week",
    "bridges",
  ];
  return kinds.map((kind) => contentPageCopy({ kind, year }));
}

/**
 * Years with data before `year`, newest first. Their pages stay online, so
 * the calculator of the latest year keeps linking them.
 */
export function pastYearsOf(
  year: number,
  years: readonly number[] = AVAILABLE_YEARS,
): number[] {
  return years.filter((candidate) => candidate < year).sort((a, b) => b - a);
}

/** Every page of the year except the current one, the calculator first. */
export function relatedPagesOf(path: string, year: number): PageCopy[] {
  return [homeCopy(year), ...yearPagesCopy(year)].filter(
    (page) => page.path !== path,
  );
}

/** Breadcrumbs of a content page: the calculator, then the page. */
export function crumbsOf(copy: PageCopy): { name: string; path: string }[] {
  return [
    { name: "Inicio", path: "/" },
    { name: copy.label, path: copy.path },
  ];
}

/** When a page last changed: its data or its copy, whichever is later. */
export function lastModifiedOf(year: number): IsoDate {
  const consultedOn = getHolidayYear(year)?.source.consultedOn ?? "";
  return consultedOn > CONTENT_REVISED_ON ? consultedOn : CONTENT_REVISED_ON;
}

/** Latest change of any year, for the calculator. */
export function siteLastModified(): IsoDate {
  return (
    AVAILABLE_YEARS.map(lastModifiedOf).sort().at(-1) ?? CONTENT_REVISED_ON
  );
}

/** `Del 20 al 28…` → `del 20 al 28…`, to continue a sentence. */
export function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** `21 de marzo` */
export function dayAndMonth(date: IsoDate): string {
  return formatDateList([date]);
}

/** `29 de diciembre de 2026` */
export function fullDate(date: IsoDate): string {
  return `${dayAndMonth(date)} de ${date.slice(0, 4)}`;
}
