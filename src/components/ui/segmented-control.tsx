"use client";

import type { LucideIcon } from "lucide-react";
import { useId } from "react";
import { cx } from "./cx";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
}

export interface SegmentedControlProps<T extends string> {
  /** Visible group label (rendered as the fieldset legend). */
  label: string;
  /** Keeps the legend for screen readers only. */
  hideLabel?: boolean;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  name?: string;
  className?: string;
}

/**
 * One-of-many choice built on native radios: Tab enters the group and the
 * arrow keys move the selection, with no custom key handling.
 */
export function SegmentedControl<T extends string>({
  label,
  hideLabel = false,
  options,
  value,
  onChange,
  name,
  className,
}: SegmentedControlProps<T>) {
  const generatedName = useId();
  const groupName = name ?? generatedName;

  return (
    <fieldset className={cx("min-w-0", className)}>
      <legend
        className={cx(
          hideLabel ? "sr-only" : "mb-2 text-sm font-semibold text-ink",
        )}
      >
        {label}
      </legend>
      <div className="flex gap-1 rounded-pill bg-sunken p-1">
        {options.map((option) => {
          const Icon = option.icon;
          return (
            <label key={option.value} className="relative min-w-0 flex-1">
              <input
                type="radio"
                name={groupName}
                value={option.value}
                checked={option.value === value}
                onChange={() => onChange(option.value)}
                className="peer sr-only"
              />
              <span
                className={cx(
                  "flex min-h-control cursor-pointer items-center justify-center gap-1.5 rounded-pill px-2 text-center text-sm font-medium text-ink-muted sm:px-3",
                  "transition-[background-color,color,box-shadow] duration-(--motion-fast) ease-out-soft",
                  "peer-checked:bg-surface peer-checked:font-semibold peer-checked:text-ink peer-checked:shadow-soft hover:text-ink",
                  "outline-offset-2 outline-focus peer-focus-visible:outline-3 peer-focus-visible:outline-solid",
                )}
              >
                {Icon ? <Icon aria-hidden className="size-4 shrink-0" /> : null}
                <span className="leading-tight">{option.label}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
