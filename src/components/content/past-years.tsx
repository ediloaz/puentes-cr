import { yearPagesCopy } from "@/seo/pages";
import Link from "next/link";
import { ContentSection } from "./content-section";

const link =
  "inline-flex min-h-tap items-center rounded-xs font-semibold text-ocean underline-offset-4 hover:underline";

/**
 * The guides of earlier years, generated from the years with data. With no
 * earlier year it renders nothing.
 */
export function PastYears({ years }: { years: readonly number[] }) {
  if (years.length === 0) return null;
  return (
    <ContentSection
      title="Años anteriores"
      summary="Las guías de otros años siguen en línea, con su calendario oficial."
    >
      <ul className="flex flex-col gap-4">
        {years.map((year) => (
          <li key={year}>
            <h3 className="text-lg font-semibold text-ink">{year}</h3>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {yearPagesCopy(year).map((page) => (
                <li key={page.path}>
                  <Link href={page.path} className={link}>
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </ContentSection>
  );
}
