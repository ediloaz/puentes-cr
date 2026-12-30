import type { PageCopy } from "@/seo/pages";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ContentSection } from "./content-section";

/** The other pages of the year, so every page links to every other one. */
export function RelatedPages({
  title,
  pages,
}: {
  title: string;
  pages: readonly PageCopy[];
}) {
  return (
    <ContentSection title={title}>
      <ul className="flex flex-col gap-4">
        {pages.map((page) => (
          <li key={page.path}>
            <Link
              href={page.path}
              className="group inline-flex min-h-tap items-center gap-1.5 rounded-xs text-lg font-semibold text-ocean underline-offset-4 hover:underline"
            >
              {page.label}
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform duration-(--motion-fast) group-hover:translate-x-0.5"
              />
            </Link>
            <p className="text-ink-muted">{page.blurb}</p>
          </li>
        ))}
      </ul>
    </ContentSection>
  );
}
