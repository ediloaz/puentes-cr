"use client";

import { NumberStepper, SegmentedControl } from "@/components/ui";
import {
  AVAILABLE_YEARS,
  MAX_VACATION_DAYS,
  MIN_VACATION_DAYS,
  MONTH_NAMES,
  isMonthNumber,
  type Holiday,
  type MonthNumber,
  type WorkWeek,
} from "@/domain";
import { useId, useState } from "react";
import type { CalculatorConfig } from "./config";
import { HolidayPicker } from "./holiday-picker";
import { SelectField, type SelectOption } from "./select-field";

export interface CalculatorFormProps {
  config: CalculatorConfig;
  holidays: readonly Holiday[];
  onChange: (patch: Partial<CalculatorConfig>) => void;
}

type RangeKind = "year" | "month";

const RANGE_OPTIONS: { value: RangeKind; label: string }[] = [
  { value: "year", label: "Todo el año" },
  { value: "month", label: "Un mes" },
];

const YEAR_OPTIONS: SelectOption<string>[] = AVAILABLE_YEARS.map((year) => ({
  value: String(year),
  label: String(year),
}));

const MONTH_OPTIONS: SelectOption<string>[] = MONTH_NAMES.map(
  (name, index) => ({
    value: String(index + 1),
    label: name.charAt(0).toUpperCase() + name.slice(1),
  }),
);

const WORK_WEEK_OPTIONS: { value: WorkWeek; label: string }[] = [
  { value: "mon-fri", label: "Lunes a viernes" },
  { value: "mon-sat", label: "Lunes a sábado" },
];

const days = (value: number) => (value === 1 ? "día" : "días");

/** The calculator settings, compact enough to leave the result in view. */
export function CalculatorForm({
  config,
  holidays,
  onChange,
}: CalculatorFormProps) {
  const titleId = useId();
  /** Month restored when the person goes back to "Un mes". */
  const [lastMonth, setLastMonth] = useState<MonthNumber>(config.month ?? 1);

  const changeRange = (kind: RangeKind) => {
    onChange({ month: kind === "month" ? lastMonth : null });
  };

  const changeMonth = (value: string) => {
    const month = Number(value);
    if (!isMonthNumber(month)) return;
    setLastMonth(month);
    onChange({ month });
  };

  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <h2 id={titleId} className="sr-only">
        Configurá tu búsqueda
      </h2>
      <div className="flex flex-col gap-5">
        <NumberStepper
          label="Días de vacaciones disponibles"
          value={config.vacationDays}
          onChange={(vacationDays) => onChange({ vacationDays })}
          min={MIN_VACATION_DAYS}
          max={MAX_VACATION_DAYS}
          unit={days}
          decrementLabel="Un día menos"
          incrementLabel="Un día más"
        />
        <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 md:grid-cols-1 md:gap-5">
          <SelectField
            label="Año"
            value={String(config.year)}
            options={YEAR_OPTIONS}
            onChange={(year) => onChange({ year: Number(year) })}
          />
          <SegmentedControl
            label="Rango"
            value={config.month === null ? "year" : "month"}
            options={RANGE_OPTIONS}
            onChange={changeRange}
          />
        </div>
        {config.month === null ? null : (
          <SelectField
            label="Mes"
            value={String(config.month)}
            options={MONTH_OPTIONS}
            onChange={changeMonth}
          />
        )}
        <SegmentedControl
          label="Jornada"
          value={config.workWeek}
          options={WORK_WEEK_OPTIONS}
          onChange={(workWeek) => onChange({ workWeek })}
        />
        <HolidayPicker
          holidays={holidays}
          worked={config.workedHolidayIds}
          onChange={(workedHolidayIds) => onChange({ workedHolidayIds })}
        />
      </div>
    </section>
  );
}
