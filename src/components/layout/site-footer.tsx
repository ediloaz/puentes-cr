import { Coastline } from "@/components/illustrations/coastline";
import { Container } from "@/components/ui/container";
import { LATEST_YEAR, yearPagesCopy } from "@/seo/pages";
import { ArrowUpRight, CodeXml, Info } from "lucide-react";
import Link from "next/link";

export const AUTHOR_URL = "https://ediloaz.com";
export const REPOSITORY_URL = "https://github.com/ediloaz/puentes-cr";

const link =
  "inline-flex min-h-tap items-center gap-1.5 rounded-xs font-medium text-ocean underline-offset-4 hover:underline";

/** Quiet footer: the year's guides, the guidance disclaimer and the author and source links. */
export function SiteFooter() {
  return (
    <footer className="mt-16">
      <Coastline />
      <div className="bg-sunken">
        <Container className="pt-6 text-sm">
          <nav aria-label={`Guías de ${LATEST_YEAR}`}>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {yearPagesCopy(LATEST_YEAR).map((page) => (
                <li key={page.path}>
                  <Link href={page.path} className={link}>
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
        <Container className="flex flex-col gap-4 py-6 text-sm text-ink-muted sm:flex-row sm:items-start sm:justify-between sm:gap-10">
          <p className="flex max-w-prose gap-2">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>
              Los resultados son orientativos: dependen de tu jornada, de los
              feriados que efectivamente disfrutés y de que te aprueben las
              vacaciones.
            </span>
          </p>
          <ul className="flex shrink-0 flex-wrap gap-x-6 gap-y-1">
            <li>
              <a href={AUTHOR_URL} className={link}>
                Hecho por ediloaz
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            </li>
            <li>
              <a href={REPOSITORY_URL} className={link}>
                <CodeXml aria-hidden className="size-4" />
                Código en GitHub
              </a>
            </li>
          </ul>
        </Container>
      </div>
    </footer>
  );
}
