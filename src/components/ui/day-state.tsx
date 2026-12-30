import type { LucideIcon } from "lucide-react";
import { Star, TreePalm } from "lucide-react";
import { cx } from "./cx";

/** The five calendar states. `period` wraps the days of a recommendation. */
export type DayState =
  "workday" | "weekend" | "holiday" | "vacation" | "period";

export interface DayStateStyle {
  /** Legend text (sentence case). */
  label: string;
  /** Lower-case form for accessible labels: `martes 23 de marzo de 2027: vacación sugerida`. */
  spoken: string;
  /** Non-color cue drawn inside the cell, if the state has one. */
  icon: LucideIcon | null;
  /** Background, text and pattern or border of a calendar cell. */
  cellClassName: string;
}

/**
 * Every state carries a second cue besides color: workday is the plain
 * outlined cell, weekend is hatched, holiday has a star, vacation is solid
 * with a palm and the period is a band with a strong edge.
 */
export const DAY_STATES: Record<DayState, DayStateStyle> = {
  workday: {
    label: "Laborable",
    spoken: "laborable",
    icon: null,
    cellClassName:
      "bg-day-workday text-day-workday-ink ring-1 ring-line ring-inset",
  },
  weekend: {
    label: "Fin de semana",
    spoken: "fin de semana",
    icon: null,
    cellClassName: "bg-day-weekend bg-hatch text-day-weekend-ink",
  },
  holiday: {
    label: "Feriado libre",
    spoken: "feriado libre",
    icon: Star,
    cellClassName: "bg-day-holiday text-day-holiday-ink font-semibold",
  },
  vacation: {
    label: "Vacación sugerida",
    spoken: "vacación sugerida",
    icon: TreePalm,
    cellClassName: "bg-day-vacation text-day-vacation-ink font-semibold",
  },
  period: {
    label: "Período completo",
    spoken: "dentro del período",
    icon: null,
    cellClassName:
      "bg-day-period text-ink ring-2 ring-day-period-edge ring-inset",
  },
};

export const DAY_STATE_ORDER: readonly DayState[] = [
  "workday",
  "weekend",
  "holiday",
  "vacation",
  "period",
];

/** Sample cell of a state, for legends. Decorative: the label carries the meaning. */
export function DaySwatch({
  state,
  className,
}: {
  state: DayState;
  className?: string;
}) {
  const { icon: Icon, cellClassName } = DAY_STATES[state];
  return (
    <span
      aria-hidden
      className={cx(
        "grid size-7 shrink-0 place-items-center rounded-sm",
        state === "period" && "w-11 rounded-pill",
        cellClassName,
        className,
      )}
    >
      {Icon ? <Icon className="size-3.5" strokeWidth={2.5} /> : null}
    </span>
  );
}

/** Legend of the calendar states as a list of swatch + label. */
export function DayLegend({
  states = DAY_STATE_ORDER,
  className,
}: {
  states?: readonly DayState[];
  className?: string;
}) {
  return (
    <ul
      className={cx(
        "flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-muted",
        className,
      )}
    >
      {states.map((state) => (
        <li key={state} className="flex items-center gap-2">
          <DaySwatch state={state} />
          {DAY_STATES[state].label}
        </li>
      ))}
    </ul>
  );
}
