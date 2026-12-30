import { formatDateList, formatShortDateRange } from "./format";
import type { Recommendation } from "./planner";

const plural = (value: number, one: string, many: string) =>
  `${value} ${value === 1 ? one : many}`;

/**
 * Message to share a recommendation, for WhatsApp or the clipboard:
 *
 * ```text
 * ¡Encontré cómo disfrutar 9 días libres usando solo 3 días de vacaciones!
 *
 * Del 20 al 28 de marzo de 2027.
 * Solicitá el 22, 23 y 24 de marzo.
 *
 * Calculá tus puentes en https://puentes.ediloaz.com
 * ```
 */
export function formatShareText(
  { start, end, totalDays, vacationDaysUsed, vacationDates }: Recommendation,
  siteUrl: string,
): string {
  return [
    `¡Encontré cómo disfrutar ${plural(totalDays, "día libre", "días libres")} usando solo ${plural(vacationDaysUsed, "día", "días")} de vacaciones!`,
    "",
    formatShortDateRange(start, end),
    `Solicitá el ${formatDateList(vacationDates)}.`,
    "",
    `Calculá tus puentes en ${siteUrl}`,
  ].join("\n");
}
