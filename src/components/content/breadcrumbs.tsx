import type { Crumb } from "@/seo/structured-data";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

/** Where the page sits, from the calculator down. The last crumb is the page itself. */
export function Breadcrumbs({ crumbs }: { crumbs: readonly Crumb[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5 text-ink-muted">
        {crumbs.map((crumb, index) => (
          <li key={crumb.path} className="flex items-center gap-1.5">
            {index > 0 ? (
              <ChevronRight aria-hidden className="size-3.5 shrink-0" />
            ) : null}
            {index === crumbs.length - 1 ? (
              <span aria-current="page" className="font-medium text-ink">
                {crumb.name}
              </span>
            ) : (
              <Link
                href={crumb.path}
                className="inline-flex min-h-tap items-center rounded-xs font-medium text-ocean underline-offset-4 hover:underline"
              >
                {crumb.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
