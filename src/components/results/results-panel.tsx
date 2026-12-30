"use client";

import { BeachScene } from "@/components/illustrations/beach-scene";
import { Chip, cx } from "@/components/ui";
import type { Recommendation } from "@/domain";
import { Star } from "lucide-react";
import type { ReactNode } from "react";
import { useId, useRef } from "react";
import {
  count,
  headline,
  holidayNames,
  rangePhrase,
  rangeSentence,
  requestedDates,
  summary,
} from "./copy";

export interface ResultsPanelProps {
  /** Best first, as the planner returns them. */
  recommendations: readonly Recommendation[];
  /** Index of the recommendation drawn on the calendar. */
  shownIndex: number;
  /**
   * A recommendation was picked for the calendar. `pointer` tells a click or
   * tap apart from the arrow keys, which must never move the page.
   */
  onShow: (index: number, via: PickSource) => void;
  /** Fades the best result in when it changes; never on the first paint. */
  animate?: boolean;
  /** Share actions for the best result, rendered at the end of its card. */
  share?: ReactNode;
}

export type PickSource = "pointer" | "keyboard";

/** Signature of a recommendation, stable while the result does not change. */
const keyOf = ({ start, end }: Recommendation) => `${start}_${end}`;

export function ResultsPanel({
  recommendations,
  shownIndex,
  onShow,
  animate = false,
  share,
}: ResultsPanelProps) {
  const groupName = useId();
  // Arrow keys also fire a click on radios, so the last input that reached
  // the panel tells a tap apart from the keyboard.
  const lastInput = useRef<PickSource>("keyboard");
  const [best, ...alternatives] = recommendations;
  if (!best) return <EmptyResults />;

  const pickable = alternatives.length > 0;
  const pick = (index: number, recommendation: Recommendation) =>
    pickable ? (
      <CalendarPick
        name={groupName}
        checked={shownIndex === index}
        onSelect={() => onShow(index, lastInput.current)}
        range={rangePhrase(recommendation)}
      />
    ) : null;

  return (
    <div
      className="flex min-w-0 flex-col gap-6"
      onPointerDownCapture={() => {
        lastInput.current = "pointer";
      }}
      onKeyDownCapture={() => {
        lastInput.current = "keyboard";
      }}
    >
      <BestResult
        recommendation={best}
        animate={animate}
        pick={pick(0, best)}
        share={share}
      />
      {pickable ? (
        <Alternatives
          recommendations={alternatives}
          shownIndex={shownIndex - 1}
          pick={(index, recommendation) => pick(index + 1, recommendation)}
        />
      ) : null}
    </div>
  );
}

function BestResult({
  recommendation,
  animate,
  pick,
  share,
}: {
  recommendation: Recommendation;
  animate: boolean;
  pick: ReactNode;
  share: ReactNode;
}) {
  const titleId = useId();
  const holidays = holidayNames(recommendation);

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-xl bg-surface p-5 shadow-raised sm:p-6"
    >
      <p className="mb-1 text-xs font-semibold tracking-wide text-primary uppercase">
        Tu mejor puente
      </p>
      <div aria-live="polite" aria-atomic="true">
        <div
          key={keyOf(recommendation) + recommendation.vacationDaysUsed}
          className={cx(animate && "animate-rise")}
        >
          <h2
            id={titleId}
            className="text-2xl leading-tight font-semibold text-ink sm:text-[1.75rem]"
          >
            {headline(recommendation)}
          </h2>
          <p className="mt-3 text-ink">{rangeSentence(recommendation)}</p>
          <p className="text-ink-muted">
            Días que debés solicitar:{" "}
            <strong className="font-semibold text-ink">
              {requestedDates(recommendation)}
            </strong>
            .
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Chip tone="brand">
          +{count(recommendation.extraDays, "día extra", "días extra")}
        </Chip>
        {holidays ? (
          <p className="flex min-w-0 items-start gap-1.5 text-sm text-ink-muted">
            <Star
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-on-accent-soft"
            />
            <span>Aprovecha: {holidays}.</span>
          </p>
        ) : null}
      </div>
      {pick ? <div className="mt-5">{pick}</div> : null}
      {share}
    </section>
  );
}

function Alternatives({
  recommendations,
  shownIndex,
  pick,
}: {
  recommendations: readonly Recommendation[];
  shownIndex: number;
  pick: (index: number, recommendation: Recommendation) => ReactNode;
}) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId}>
      <h2
        id={titleId}
        className="mb-2 font-sans text-sm font-semibold text-ink-muted"
      >
        Otras opciones, sin repetir días
      </h2>
      <ol className="flex flex-col">
        {recommendations.map((recommendation, index) => {
          const holidays = holidayNames(recommendation);
          return (
            <li
              key={keyOf(recommendation)}
              className={cx(
                "border-l-4 py-3 pl-4 transition-colors duration-(--motion-fast)",
                index === shownIndex ? "border-primary" : "border-line",
              )}
            >
              <h3 className="text-lg leading-snug font-semibold text-ink">
                {summary(recommendation)}
              </h3>
              <p className="text-sm text-ink">
                {rangeSentence(recommendation)}
              </p>
              <p className="text-sm text-ink-muted">
                Solicitá:{" "}
                <strong className="font-semibold text-ink">
                  {requestedDates(recommendation)}
                </strong>
                .{holidays ? ` Aprovecha: ${holidays}.` : null}
              </p>
              <div className="mt-2">{pick(index, recommendation)}</div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/**
 * Radio of the "which one is on the calendar" group. Native radios: Tab
 * enters the group and the arrow keys move between the recommendations.
 */
function CalendarPick({
  name,
  checked,
  onSelect,
  range,
}: {
  name: string;
  checked: boolean;
  onSelect: () => void;
  range: string;
}) {
  return (
    <label
      className={cx(
        "inline-flex min-h-control cursor-pointer items-center gap-2 rounded-pill px-4 text-sm font-semibold ring-inset sm:min-h-control-sm",
        "outline-offset-2 outline-focus transition-colors duration-(--motion-fast) has-focus-visible:outline-3 has-focus-visible:outline-solid",
        checked
          ? "bg-primary-soft text-primary ring-2 ring-primary"
          : "bg-surface text-primary ring-1 ring-line-strong hover:bg-primary-soft",
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        className="sr-only"
      />
      <span
        aria-hidden
        className="grid size-4 shrink-0 place-items-center rounded-pill ring-2 ring-current ring-inset"
      >
        {checked ? <span className="size-2 rounded-pill bg-current" /> : null}
      </span>
      Ver en el calendario
      <span className="sr-only">: {range}</span>
    </label>
  );
}

function EmptyResults() {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col items-start gap-4 rounded-xl bg-sunken p-5 sm:flex-row sm:items-center sm:p-6"
    >
      <BeachScene className="w-32 shrink-0" />
      <div>
        <h2 id={titleId} className="text-xl font-semibold text-ink">
          No encontramos un puente
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Con esta configuración no hay días libres que encadenar con tus
          vacaciones. Probá con otro mes, con el año completo o activando más
          feriados.
        </p>
      </div>
    </section>
  );
}
