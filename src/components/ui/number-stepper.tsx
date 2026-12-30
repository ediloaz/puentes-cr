"use client";

import { Minus, Plus } from "lucide-react";
import type { KeyboardEvent } from "react";
import { useId } from "react";
import { cx } from "./cx";

export interface NumberStepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Unit shown next to the number and read by screen readers, e.g. `días`. */
  unit?: (value: number) => string;
  decrementLabel?: string;
  incrementLabel?: string;
  className?: string;
}

/**
 * Integer stepper following the WAI-ARIA spinbutton pattern: the value is the
 * single tab stop (arrows, Page Up/Down, Home, End); the round buttons serve
 * pointer and touch users.
 */
export function NumberStepper({
  label,
  value,
  onChange,
  min = 1,
  max = 10,
  unit,
  decrementLabel = "Restar uno",
  incrementLabel = "Sumar uno",
  className,
}: NumberStepperProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const valueId = `${id}-value`;
  const unitText = unit?.(value);

  const commit = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    if (clamped !== value) onChange(clamped);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, number> = {
      ArrowUp: value + 1,
      ArrowRight: value + 1,
      ArrowDown: value - 1,
      ArrowLeft: value - 1,
      PageUp: value + 5,
      PageDown: value - 5,
      Home: min,
      End: max,
    };
    const next = steps[event.key];
    if (next === undefined) return;
    event.preventDefault();
    commit(next);
  };

  const stepButton =
    "grid size-control shrink-0 place-items-center rounded-pill bg-surface text-primary ring-1 ring-line-strong ring-inset transition-[background-color,transform] duration-(--motion-fast) ease-out-soft hover:bg-primary-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100";

  return (
    <div className={cx("min-w-0", className)}>
      <div id={labelId} className="mb-2 text-sm font-semibold text-ink">
        {label}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          tabIndex={-1}
          aria-label={decrementLabel}
          aria-controls={valueId}
          disabled={value <= min}
          onClick={() => commit(value - 1)}
          className={stepButton}
        >
          <Minus aria-hidden className="size-5" />
        </button>
        <div
          id={valueId}
          role="spinbutton"
          tabIndex={0}
          aria-labelledby={labelId}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={unitText ? `${value} ${unitText}` : undefined}
          onKeyDown={handleKeyDown}
          className="flex h-control min-w-24 flex-1 cursor-default items-baseline justify-center gap-1.5 rounded-md px-2 pt-1 select-none"
        >
          <span className="font-display text-3xl leading-none font-semibold text-ink tabular-nums">
            {value}
          </span>
          {unitText ? (
            <span className="text-sm font-medium text-ink-muted">
              {unitText}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          tabIndex={-1}
          aria-label={incrementLabel}
          aria-controls={valueId}
          disabled={value >= max}
          onClick={() => commit(value + 1)}
          className={stepButton}
        >
          <Plus aria-hidden className="size-5" />
        </button>
      </div>
    </div>
  );
}
