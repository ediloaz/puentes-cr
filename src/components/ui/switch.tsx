"use client";

import { Check } from "lucide-react";
import { useId } from "react";
import { cx } from "./cx";

export interface SwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * On/off setting (`role="switch"`). The whole row is the target; the thumb
 * position and its check mark tell the state apart without color.
 */
export function Switch({
  label,
  description,
  checked,
  onChange,
  disabled,
  className,
}: SwitchProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "group flex min-h-control w-full items-center justify-between gap-4 rounded-md text-left disabled:opacity-50",
        className,
      )}
    >
      <span className="min-w-0">
        <span id={labelId} className="block text-sm font-semibold text-ink">
          {label}
        </span>
        {description ? (
          <span id={descriptionId} className="block text-sm text-ink-muted">
            {description}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden
        className={cx(
          "relative inline-flex h-7 w-12 shrink-0 items-center rounded-pill p-0.5 transition-colors duration-(--motion-fast) ease-out-soft",
          checked ? "bg-primary" : "bg-line-strong",
        )}
      >
        <span
          className={cx(
            "grid size-6 place-items-center rounded-pill bg-surface shadow-thumb transition-transform duration-(--motion-base) ease-out-soft",
            checked && "translate-x-5",
          )}
        >
          <Check
            className={cx(
              "size-3.5 text-primary transition-opacity duration-(--motion-fast)",
              checked ? "opacity-100" : "opacity-0",
            )}
            strokeWidth={3}
          />
        </span>
      </span>
    </button>
  );
}
