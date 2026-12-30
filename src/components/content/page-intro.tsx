import type { Crumb } from "@/seo/structured-data";
import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";

/** Breadcrumbs, the H1 and the one-sentence answer of a content page. */
export function PageIntro({
  crumbs,
  heading,
  children,
}: {
  crumbs: readonly Crumb[];
  heading: string;
  /** The direct answer, citable on its own. */
  children: ReactNode;
}) {
  return (
    <header className="max-w-3xl">
      <Breadcrumbs crumbs={crumbs} />
      <h1 className="mt-3 text-3xl leading-tight font-semibold text-ink sm:text-4xl">
        {heading}
      </h1>
      <div className="mt-3 text-lg text-ink sm:text-xl">{children}</div>
    </header>
  );
}
