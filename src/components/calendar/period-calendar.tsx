"use client";

import { DAY_STATES, DayLegend, DaySwatch, cx } from "@/components/ui";
import { formatLongDate, WEEKDAY_NAMES, type IsoDate } from "@/domain";
import { MousePointerClick } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { useId, useRef, useState } from "react";
import {
  dayDetail,
  dayLabel,
  moveDate,
  type CalendarDay,
  type CalendarMonth,
} from "./model";

/** Costa Rican initials, Monday first: K = martes, M = miércoles. */
const WEEKDAY_COLUMNS = [
  { initial: "L", name: WEEKDAY_NAMES[1] },
  { initial: "K", name: WEEKDAY_NAMES[2] },
  { initial: "M", name: WEEKDAY_NAMES[3] },
  { initial: "J", name: WEEKDAY_NAMES[4] },
  { initial: "V", name: WEEKDAY_NAMES[5] },
  { initial: "S", name: WEEKDAY_NAMES[6] },
  { initial: "D", name: WEEKDAY_NAMES[0] },
];

export interface PeriodCalendarProps {
  months: readonly CalendarMonth[];
  /** Which recommendation is drawn, e.g. `Tu mejor puente`. */
  eyebrow?: ReactNode;
  /** One line about what is drawn, e.g. the date range. */
  description: ReactNode;
}

const isDay = (cell: CalendarDay | null): cell is CalendarDay => cell !== null;

/**
 * Month grids of the period. Each day is a button with a full accessible
 * name; the arrow keys move between days (a single tab stop) and the day
 * under focus or touch shows its detail below the grid.
 */
export function PeriodCalendar({
  months,
  eyebrow,
  description,
}: PeriodCalendarProps) {
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeDate, setActiveDate] = useState<IsoDate | null>(null);

  const days = months.flatMap((month) => month.weeks.flat().filter(isDay));
  const byDate = new Map(days.map((day) => [day.date, day]));
  const active = activeDate ? (byDate.get(activeDate) ?? null) : null;
  const tabStop =
    active?.date ?? days.find((day) => day.inPeriod)?.date ?? days[0]?.date;

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    date: IsoDate,
  ) => {
    const next = moveDate(date, event.key);
    if (!next) return;
    event.preventDefault();
    if (!byDate.has(next)) return;
    rootRef.current
      ?.querySelector<HTMLButtonElement>(`[data-date="${next}"]`)
      ?.focus();
  };

  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <div className="mb-4">
        {eyebrow ? (
          <p className="mb-1 text-xs font-semibold tracking-wide text-primary uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h2 id={titleId} className="text-xl font-semibold text-ink">
          Calendario del período
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{description}</p>
      </div>

      <div ref={rootRef} className="flex flex-col gap-5">
        {months.map((month) => (
          <MonthGrid
            key={month.key}
            month={month}
            tabStop={tabStop}
            onActivate={setActiveDate}
            onKeyDown={handleKeyDown}
          />
        ))}
      </div>

      <DayDetail day={active} />
      <DayLegend className="mt-4" />
    </section>
  );
}

interface MonthGridProps {
  month: CalendarMonth;
  tabStop: IsoDate | undefined;
  onActivate: (date: IsoDate) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, date: IsoDate) => void;
}

function MonthGrid({ month, tabStop, onActivate, onKeyDown }: MonthGridProps) {
  return (
    // Below `sm` the grid borrows half of the page gutter so that every day
    // stays a 44 px target on a 360 px screen.
    <table className="-mx-2 w-[calc(100%+1rem)] table-fixed border-separate border-spacing-0 sm:mx-0 sm:w-full">
      <caption className="mb-2 px-2 text-left font-display text-lg font-semibold text-ink capitalize sm:px-0">
        {month.title}
      </caption>
      <thead>
        <tr>
          {WEEKDAY_COLUMNS.map(({ initial, name }) => (
            <th
              key={name}
              scope="col"
              className="pb-1 text-xs font-semibold text-ink-muted"
            >
              <span aria-hidden>{initial}</span>
              <span className="sr-only">{name}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {month.weeks.map((week, row) => (
          <tr key={row}>
            {week.map((day, column) =>
              day ? (
                <DayCell
                  key={day.date}
                  day={day}
                  bandStart={!week[column - 1]?.inPeriod}
                  bandEnd={!week[column + 1]?.inPeriod}
                  isTabStop={day.date === tabStop}
                  onActivate={onActivate}
                  onKeyDown={onKeyDown}
                />
              ) : (
                <td key={`pad-${column}`} />
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface DayCellProps {
  day: CalendarDay;
  /** The period band starts or ends at this cell within its week row. */
  bandStart: boolean;
  bandEnd: boolean;
  isTabStop: boolean;
  onActivate: (date: IsoDate) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, date: IsoDate) => void;
}

function DayCell({
  day,
  bandStart,
  bandEnd,
  isTabStop,
  onActivate,
  onKeyDown,
}: DayCellProps) {
  const { icon: Icon, cellClassName } = DAY_STATES[day.state];

  return (
    <td className="relative px-0.5 py-1 sm:p-1 lg:px-0.5 lg:py-1 xl:p-1">
      {day.inPeriod ? (
        <span
          aria-hidden
          className={cx(
            "absolute inset-y-0 border-y-2 border-day-period-edge bg-day-period",
            bandStart ? "left-0 rounded-l-lg border-l-2" : "-left-px",
            bandEnd ? "right-0 rounded-r-lg border-r-2" : "-right-px",
          )}
        />
      ) : null}
      <button
        type="button"
        data-date={day.date}
        tabIndex={isTabStop ? 0 : -1}
        aria-label={dayLabel(day)}
        onFocus={() => onActivate(day.date)}
        onClick={() => onActivate(day.date)}
        onKeyDown={(event) => onKeyDown(event, day.date)}
        className={cx(
          "relative flex aspect-square w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md text-sm leading-none tabular-nums focus-visible:z-10",
          cellClassName,
        )}
      >
        <span aria-hidden>{day.day}</span>
        {Icon ? (
          <Icon aria-hidden className="size-3" strokeWidth={2.5} />
        ) : null}
      </button>
    </td>
  );
}

function DayDetail({ day }: { day: CalendarDay | null }) {
  return (
    <div className="mt-4 flex min-h-16 items-center gap-3 rounded-lg bg-sunken px-4 py-3 text-sm">
      {day ? (
        <>
          <DaySwatch state={day.state} />
          <div className="min-w-0">
            <p className="font-semibold text-ink first-letter:uppercase">
              {formatLongDate(day.date)}
            </p>
            <p className="text-ink-muted">{dayDetail(day)}</p>
          </div>
        </>
      ) : (
        <p className="flex items-center gap-2 text-ink-muted">
          <MousePointerClick aria-hidden className="size-4 shrink-0" />
          Tocá un día, o movete con las flechas, para ver su detalle.
        </p>
      )}
    </div>
  );
}
