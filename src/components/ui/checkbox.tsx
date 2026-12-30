"use client";

import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "./cx";

export interface CheckboxProps {
  label: ReactNode;
  description?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** Native checkbox with the brand look; the label row is the target. */
export function Checkbox({
  label,
  description,
  checked,
  onChange,
  disabled,
  className,
}: CheckboxProps) {
  return (
    <label
      className={cx(
        "flex min-h-control cursor-pointer items-center gap-3 rounded-md py-1.5",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <span className="relative grid size-6 shrink-0 place-items-center">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          className="peer size-5 cursor-[inherit] appearance-none rounded-xs border-2 border-line-strong bg-surface transition-colors duration-(--motion-fast) checked:border-primary checked:bg-primary"
        />
        <Check
          aria-hidden
          strokeWidth={3}
          className="pointer-events-none absolute size-3.5 text-on-primary opacity-0 peer-checked:opacity-100"
        />
      </span>
      <span className="min-w-0 text-sm">
        <span className="block font-medium text-ink">{label}</span>
        {description ? (
          <span className="block text-ink-muted">{description}</span>
        ) : null}
      </span>
    </label>
  );
}
