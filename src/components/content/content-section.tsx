import { Section } from "@/components/ui/section";
import type { ReactNode } from "react";

/** A titled block of a content page, with its one-line summary first. */
export function ContentSection({
  title,
  summary,
  children,
}: {
  title: string;
  summary?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Section title={title} className="mt-12 max-w-3xl">
      {summary ? <p className="text-ink">{summary}</p> : null}
      {children ? (
        <div className={summary ? "mt-4" : undefined}>{children}</div>
      ) : null}
    </Section>
  );
}
