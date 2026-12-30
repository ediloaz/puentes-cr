"use client";

import { buildMonth, monthsBetween } from "@/components/calendar/model";
import { PeriodCalendar } from "@/components/calendar/period-calendar";
import { rangeSentence } from "@/components/results/copy";
import { ShareActions } from "@/components/results/share-actions";
import {
  ResultsPanel,
  type PickSource,
} from "@/components/results/results-panel";
import {
  formatShareText,
  recommendVacations,
  sharedConfigHref,
  type IsoDate,
} from "@/domain";
import { SITE_URL } from "@/site";
import { useMemo, useRef, useState } from "react";
import { CalculatorForm } from "./calculator-form";
import {
  DEFAULT_CONFIG,
  freeHolidayIdsOf,
  holidaysOf,
  toPlanInput,
  type CalculatorConfig,
} from "./config";
import { revealIfHidden } from "./reveal";

export interface CalculatorProps {
  /** Configuration of the first render; read once, on mount. */
  initialConfig?: CalculatorConfig;
  /** Called with the whole configuration after every change. */
  onConfigChange?: (config: CalculatorConfig) => void;
}

/**
 * Root of the calculator island. The result is a pure function of the
 * configuration, computed during render: the static HTML already carries the
 * default recommendation and hydration renders the very same markup.
 */
export function Calculator({
  initialConfig = DEFAULT_CONFIG,
  onConfigChange,
}: CalculatorProps) {
  const [config, setConfig] = useState<CalculatorConfig>(initialConfig);
  /** Start date of the recommendation on the calendar; the best one if missing. */
  const [shownStart, setShownStart] = useState<IsoDate | null>(null);
  const [changed, setChanged] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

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

  const show = (index: number, via: PickSource) => {
    setShownStart(recommendations[index]?.start ?? null);
    // On narrow screens the calendar sits below the results: bring it into
    // view for a tap, but leave the page still for the arrow keys.
    if (via === "pointer") revealIfHidden(calendarRef.current);
  };

  const update = (patch: Partial<CalculatorConfig>) => {
    const next = { ...config, ...patch };
    setConfig(next);
    setChanged(true);
    onConfigChange?.(next);
  };

  const best = recommendations[0];

  return (
    <div
      data-calculator
      className="grid gap-8 md:grid-cols-[17rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-6 xl:grid-cols-[19rem_minmax(0,1fr)_minmax(0,1fr)] xl:gap-10"
    >
      <div className="md:row-span-2 lg:row-span-1">
        <CalculatorForm config={config} holidays={holidays} onChange={update} />
      </div>
      <ResultsPanel
        recommendations={recommendations}
        shownIndex={shownIndex}
        onShow={show}
        animate={changed}
        share={
          best ? (
            <ShareActions
              text={formatShareText(best, SITE_URL)}
              href={sharedConfigHref(config)}
            />
          ) : null
        }
      />
      <div
        ref={calendarRef}
        className="scroll-mt-4 md:col-start-2 lg:col-start-auto"
      >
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
