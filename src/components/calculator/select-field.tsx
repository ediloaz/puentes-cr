"use client";

import { cx } from "@/components/ui";
import { ChevronDown } from "lucide-react";
import { useId } from "react";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

export interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

/**
 * Native select with the brand look: the platform picker on touch devices
 * and full keyboard support for free. 16 px text so iOS does not zoom in.
 */
export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SelectFieldProps<T>) {
  const id = useId();

  return (
    <div className={cx("min-w-0", className)}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => {
            const option = options.find(
              (candidate) => candidate.value === event.target.value,
            );
            if (option) onChange(option.value);
          }}
          className="h-control w-full cursor-pointer appearance-none truncate rounded-pill bg-surface pr-10 pl-4 text-base font-medium text-ink ring-1 ring-line-strong transition-colors duration-(--motion-fast) ring-inset hover:bg-primary-soft"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-primary"
        />
      </div>
    </div>
  );
}
