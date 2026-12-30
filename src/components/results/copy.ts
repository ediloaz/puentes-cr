import {
  formatDateList,
  formatDateRange,
  joinWithAnd,
  type Recommendation,
} from "@/domain";

/** `1 día` · `3 días` */
export function count(value: number, one: string, many: string): string {
  return `${value} ${value === 1 ? one : many}`;
}

/** `¡Disfrutá 9 días libres usando solamente 3 días de vacaciones!` */
export function headline({
  totalDays,
  vacationDaysUsed,
}: Recommendation): string {
  return `¡Disfrutá ${count(totalDays, "día libre", "días libres")} usando solamente ${count(vacationDaysUsed, "día", "días")} de vacaciones!`;
}

/** `9 días libres con 3 de vacaciones`, for the alternatives. */
export function summary({
  totalDays,
  vacationDaysUsed,
}: Recommendation): string {
  return `${count(totalDays, "día libre", "días libres")} con ${vacationDaysUsed} de vacaciones`;
}

/** `Del sábado 20 al domingo 28 de marzo de 2027.` */
export function rangeSentence({ start, end }: Recommendation): string {
  return formatDateRange(start, end);
}

/** `del sábado 20 al domingo 28 de marzo de 2027`, to finish another sentence. */
export function rangePhrase(recommendation: Recommendation): string {
  const sentence = rangeSentence(recommendation).replace(/\.$/, "");
  return sentence.charAt(0).toLowerCase() + sentence.slice(1);
}

/** `22, 23 y 24 de marzo` */
export function requestedDates({ vacationDates }: Recommendation): string {
  return formatDateList(vacationDates);
}

/** `Jueves Santo y Viernes Santo`, or `null` when the stretch has none. */
export function holidayNames({ holidays }: Recommendation): string | null {
  return holidays.length > 0
    ? joinWithAnd(holidays.map(({ name }) => name))
    : null;
}
