import type { ReactNode } from "react";
import { useId } from "react";
import { cx } from "./cx";

export type SectionTone = "plain" | "raised" | "tinted";

const TONES: Record<SectionTone, string> = {
  plain: "",
  raised: "rounded-xl bg-surface p-5 shadow-raised sm:p-6",
  tinted: "rounded-xl bg-sunken p-5 sm:p-6",
};

export interface SectionProps {
  title: ReactNode;
  /** Heading level inside the page outline. */
  level?: 2 | 3;
  /** Short overline above the title. */
  eyebrow?: ReactNode;
  description?: ReactNode;
  /** Controls aligned with the title (e.g. a secondary button). */
  actions?: ReactNode;
  /** Shows the title only to screen readers. */
  hideTitle?: boolean;
  /** `raised` is reserved for the one thing that must stand out. */
  tone?: SectionTone;
  className?: string;
  children: ReactNode;
}

/** Labelled page region; `plain` adds no box, only rhythm. */
export function Section({
  title,
  level = 2,
  eyebrow,
  description,
  actions,
  hideTitle = false,
  tone = "plain",
  className,
  children,
}: SectionProps) {
  const titleId = useId();
  const Heading = level === 2 ? "h2" : "h3";

  return (
    <section aria-labelledby={titleId} className={cx(TONES[tone], className)}>
      <div
        className={cx(
          hideTitle ? "sr-only" : "mb-4 flex items-start justify-between gap-3",
        )}
      >
        <div className="min-w-0">
          {eyebrow ? (
            <p className="mb-1 text-xs font-semibold tracking-wide text-primary uppercase">
              {eyebrow}
            </p>
          ) : null}
          <Heading
            id={titleId}
            className={cx(
              "font-semibold text-ink",
              level === 2 ? "text-xl sm:text-2xl" : "text-lg",
            )}
          >
            {title}
          </Heading>
          {description ? (
            <p className="mt-1 text-sm text-ink-muted">{description}</p>
          ) : null}
        </div>
        {actions && !hideTitle ? (
          <div className="shrink-0">{actions}</div>
        ) : null}
      </div>
      {children}
    </section>
  );
}
