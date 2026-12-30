import {
  getWeekday,
  MONTH_NAMES,
  parseIsoDate,
  WEEKDAY_NAMES,
  type CalendarDate,
  type IsoDate,
} from "./dates";

const monthName = ({ month }: CalendarDate): string =>
  MONTH_NAMES[month - 1] as string;

const weekdayName = (date: IsoDate): string => WEEKDAY_NAMES[getWeekday(date)];

/** Joins items as Spanish prose: `a`, `a y b`, `a, b y c`. */
export function joinWithAnd(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

/** `sábado 20 de marzo de 2027` */
export function formatLongDate(date: IsoDate): string {
  const parts = parseIsoDate(date);
  return `${weekdayName(date)} ${parts.day} de ${monthName(parts)} de ${parts.year}`;
}

/**
 * Sentence for a stretch of days, naming the month and year only once when shared:
 * `Del sábado 20 al domingo 28 de marzo de 2027.`
 */
export function formatDateRange(start: IsoDate, end: IsoDate): string {
  return rangeSentence(start, end, true);
}

/**
 * The same sentence without weekdays, for short texts such as a shared message:
 * `Del 20 al 28 de marzo de 2027.`
 */
export function formatShortDateRange(start: IsoDate, end: IsoDate): string {
  return rangeSentence(start, end, false);
}

function rangeSentence(
  start: IsoDate,
  end: IsoDate,
  withWeekday: boolean,
): string {
  if (end < start) {
    throw new RangeError(`Range ends before it starts: ${start} → ${end}`);
  }
  const prefix = (date: IsoDate) =>
    withWeekday ? `${weekdayName(date)} ` : "";
  const fullDate = (date: IsoDate) => {
    const parts = parseIsoDate(date);
    return `${prefix(date)}${parts.day} de ${monthName(parts)} de ${parts.year}`;
  };
  if (start === end) return `El ${fullDate(start)}.`;

  const from = parseIsoDate(start);
  const to = parseIsoDate(end);
  let startText = `${prefix(start)}${from.day}`;
  if (from.year !== to.year) {
    startText = fullDate(start);
  } else if (from.month !== to.month) {
    startText += ` de ${monthName(from)}`;
  }
  return `Del ${startText} al ${fullDate(end)}.`;
}

/**
 * Dates grouped by month, without weekdays:
 * `22, 23 y 24 de marzo` · `29, 30 y 31 de marzo y 1 de abril`.
 * The year is added only when the dates span more than one.
 */
export function formatDateList(dates: readonly IsoDate[]): string {
  const sorted = [...new Set(dates)].sort();
  const parsed = sorted.map(parseIsoDate);
  const withYear = new Set(parsed.map(({ year }) => year)).size > 1;

  const groups: CalendarDate[][] = [];
  for (const date of parsed) {
    const group = groups[groups.length - 1];
    const head = group?.[0];
    if (group && head?.year === date.year && head.month === date.month) {
      group.push(date);
    } else {
      groups.push([date]);
    }
  }

  return joinWithAnd(
    groups.map((group) => {
      const head = group[0] as CalendarDate;
      const days = joinWithAnd(group.map(({ day }) => String(day)));
      const year = withYear ? ` de ${head.year}` : "";
      return `${days} de ${monthName(head)}${year}`;
    }),
  );
}
