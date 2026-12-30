import { WEEKDAY_NAMES, type HolidayRow } from "@/domain";
import { dayAndMonth } from "@/seo/pages";

const PAY_LABELS = {
  mandatory: "Obligatorio",
  optional: "No obligatorio",
} as const;

const cell = "py-3 pr-2 align-top last:pr-0 sm:pr-3";
/** The weekday has its own column from `sm`; below, it goes under the date. */
const weekdayColumn = "hidden sm:table-cell";

/** The official holidays of a year as a semantic table, readable without JavaScript. */
export function HolidaysTable({
  year,
  rows,
}: {
  year: number;
  rows: readonly HolidayRow[];
}) {
  return (
    <table className="w-full border-collapse text-left text-sm sm:text-base">
      <caption className="sr-only">
        Feriados de Costa Rica {year}: fecha, día de la semana, feriado y tipo
        de pago
      </caption>
      <thead>
        <tr className="border-b-2 border-line-strong text-xs tracking-wide text-ink-muted uppercase">
          <th scope="col" className={`${cell} font-semibold`}>
            Fecha
          </th>
          <th scope="col" className={`${cell} ${weekdayColumn} font-semibold`}>
            Día
          </th>
          <th scope="col" className={`${cell} font-semibold`}>
            Feriado
          </th>
          <th scope="col" className={`${cell} font-semibold`}>
            Pago
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ holiday, weekday, onWeekend, pay }) => (
          <tr key={holiday.id} className="border-b border-line">
            <td className={cell}>
              <time dateTime={holiday.date}>{dayAndMonth(holiday.date)}</time>
              <span className="block text-ink-muted sm:hidden">
                {WEEKDAY_NAMES[weekday]}
                {onWeekend ? <WeekendMark /> : null}
              </span>
            </td>
            <td className={`${cell} ${weekdayColumn}`}>
              {WEEKDAY_NAMES[weekday]}
              {onWeekend ? <WeekendMark /> : null}
            </td>
            <th scope="row" className={`${cell} font-semibold text-ink`}>
              {holiday.name}
            </th>
            <td className={cell}>{PAY_LABELS[pay]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Same hatch as weekend days on the calendar, plus the words. */
function WeekendMark() {
  return (
    <span className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-ink-muted sm:whitespace-nowrap">
      <span
        aria-hidden
        className="size-3 shrink-0 rounded-[3px] bg-day-weekend bg-hatch ring-1 ring-line"
      />
      fin de semana
    </span>
  );
}
