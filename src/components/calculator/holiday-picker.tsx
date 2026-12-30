"use client";

import { Button, Checkbox, cx } from "@/components/ui";
import {
  getWeekday,
  MONTH_NAMES,
  parseIsoDate,
  WEEKDAY_NAMES,
  type Holiday,
  type IsoDate,
} from "@/domain";
import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

export interface HolidayPickerProps {
  holidays: readonly Holiday[];
  /** Ids of the holidays the person works. */
  worked: ReadonlySet<string>;
  onChange: (worked: ReadonlySet<string>) => void;
}

/** `viernes 1 de enero` */
function shortDate(date: IsoDate): string {
  const { day, month } = parseIsoDate(date);
  return `${WEEKDAY_NAMES[getWeekday(date)]} ${day} de ${MONTH_NAMES[month - 1]}`;
}

/**
 * Collapsible list of the year's holidays (disclosure pattern). Collapsed by
 * default so the configuration stays compact; the list is in the HTML anyway.
 */
export function HolidayPicker({
  holidays,
  worked,
  onChange,
}: HolidayPickerProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const free = holidays.filter(({ id }) => !worked.has(id)).length;
  const status =
    free === holidays.length
      ? `Los ${holidays.length} activos`
      : `${free} de ${holidays.length} activos`;

  const toggle = (id: string, isFree: boolean) => {
    const next = new Set(worked);
    if (isFree) next.delete(id);
    else next.add(id);
    onChange(next);
  };

  return (
    <div className="border-t border-line pt-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className="flex min-h-control w-full items-center justify-between gap-3 rounded-md text-left"
      >
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-ink">
            Feriados libres
          </span>
          <span className="block text-sm text-ink-muted">{status}</span>
        </span>
        <ChevronDown
          aria-hidden
          className={cx(
            "size-5 shrink-0 text-primary transition-transform duration-(--motion-base) ease-out-soft",
            open && "rotate-180",
          )}
        />
      </button>

      <div id={listId} hidden={!open} className="pt-2">
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onChange(new Set())}
          >
            Activar todos
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onChange(new Set(holidays.map(({ id }) => id)))}
          >
            Desactivar todos
          </Button>
        </div>
        <ul className="mt-2">
          {holidays.map((holiday) => (
            <li key={holiday.id}>
              <Checkbox
                label={holiday.name}
                description={shortDate(holiday.date)}
                checked={!worked.has(holiday.id)}
                onChange={(checked) => toggle(holiday.id, checked)}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
