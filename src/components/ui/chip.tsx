import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "./cx";

export type ChipTone = "neutral" | "brand" | "lagoon" | "sun";

const TONES: Record<ChipTone, string> = {
  neutral: "bg-sunken text-ink-muted",
  brand: "bg-primary-soft text-primary",
  lagoon: "bg-accent-soft text-on-accent-soft",
  sun: "bg-sun-soft text-on-sun-soft",
};

export interface ChipProps {
  children: ReactNode;
  tone?: ChipTone;
  icon?: LucideIcon;
  className?: string;
}

/** Small static label: a fact about a result, never a button. */
export function Chip({
  children,
  tone = "neutral",
  icon: Icon,
  className,
}: ChipProps) {
  return (
    <span
      className={cx(
        "inline-flex h-7 items-center gap-1.5 rounded-pill px-3 text-xs font-semibold whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      {Icon ? <Icon aria-hidden className="size-3.5 shrink-0" /> : null}
      {children}
    </span>
  );
}
