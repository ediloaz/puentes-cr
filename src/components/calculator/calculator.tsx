"use client";

import { buildMonth, monthsBetween } from "@/components/calendar/model";
import { PeriodCalendar } from "@/components/calendar/period-calendar";
import { rangeSentence } from "@/components/results/copy";
import { ResultsPanel } from "@/components/results/results-panel";
import { recommendVacations, type IsoDate } from "@/domain";
import { useMemo, useState } from "react";
import { CalculatorForm } from "./calculator-form";
import {
  DEFAULT_CONFIG,
  freeHolidayIdsOf,
  holidaysOf,
  toPlanInput,
  type CalculatorConfig,
} from "./config";

/**
 * Root of the calculator island. The result is a pure function of the
 * configuration, computed during render: the static HTML already carries the
 * default recommendation and hydration renders the very same markup.
 */
export function Calculator() {
  const [config, setConfig] = useState<CalculatorConfig>(DEFAULT_CONFIG);
  /** Start date of the recommendation on the calendar; the best one if missing. */
  const [shownStart, setShownStart] = useState<IsoDate | null>(null);
  const [changed, setChanged] = useState(false);

  const holidays = holidaysOf(config.year);
  const recommendations = useMemo(
    () => recommendVacations(toPlanInput(config)),
    [config],
  );
  const shownIndex = Math.max(
    0,
    recommendations.findIndex(({ start }) => start === shownStart),
  );
  const shown = recommendations[shownIndex] ?? null;

  const months = useMemo(() => {
    const rules = {
      workWeek: config.workWeek,
      holidays: holidaysOf(config.year),
      freeHolidayIds: freeHolidayIdsOf(config),
    };
    const refs = shown
      ? monthsBetween(shown.start, shown.end)
      : [{ year: config.year, month: config.month ?? 1 }];
    return refs.map((ref) => buildMonth(ref, rules, shown));
  }, [config, shown]);

  const update = (patch: Partial<CalculatorConfig>) => {
    setConfig((current) => ({ ...current, ...patch }));
    setChanged(true);
  };

  return (
    <div className="grid gap-8 md:grid-cols-[17rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)_minmax(0,1fr)] xl:gap-10">
      <div className="md:row-span-2 lg:row-span-1">
        <CalculatorForm config={config} holidays={holidays} onChange={update} />
      </div>
      <ResultsPanel
        recommendations={recommendations}
        shownIndex={shownIndex}
        onShow={(index) => setShownStart(recommendations[index]?.start ?? null)}
        animate={changed}
      />
      <div className="md:col-start-2 lg:col-start-auto">
        <PeriodCalendar
          months={months}
          eyebrow={
            shown
              ? shownIndex === 0
                ? "Tu mejor puente"
                : `Opción ${shownIndex + 1}`
              : undefined
          }
          description={
            shown
              ? rangeSentence(shown)
              : "Sin un puente que mostrar: estos son los días del mes."
          }
        />
      </div>
    </div>
  );
}
