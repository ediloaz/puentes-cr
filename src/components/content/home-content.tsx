import {
  rangeSentence,
  requestedDates,
  summary,
} from "@/components/results/copy";
import {
  configHref,
  DEFAULT_CONFIG,
  recommendVacations,
  type CalculatorConfig,
  type MonthNumber,
  type WorkWeek,
} from "@/domain";
import { homeFaqs } from "@/seo/faqs";
import { pastYearsOf, yearPagesCopy } from "@/seo/pages";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ContentSection } from "./content-section";
import { FaqList } from "./faq-list";
import { PastYears } from "./past-years";
import { RelatedPages } from "./related-pages";

interface Example {
  readonly label: string;
  readonly vacationDays: number;
  readonly month?: MonthNumber;
  readonly workWeek?: WorkWeek;
}

const EXAMPLES: readonly Example[] = [
  { label: "Con 1 día, en todo el año", vacationDays: 1 },
  { label: "Con 2 días, en enero", vacationDays: 2, month: 1 },
  { label: "Con 5 días, en agosto", vacationDays: 5, month: 8 },
  {
    label: "Con 3 días, de lunes a sábado",
    vacationDays: 3,
    workWeek: "mon-sat",
  },
];

/**
 * Indexable copy under the calculator: worked examples, questions, the
 * year's guides and those of earlier years. The examples navigate within the
 * page: the calculator follows the new parameters without a reload.
 */
export function HomeContent({ year }: { year: number }) {
  const examples = EXAMPLES.flatMap((example) => {
    const config: CalculatorConfig = {
      ...DEFAULT_CONFIG,
      year,
      vacationDays: example.vacationDays,
      month: example.month ?? null,
      workWeek: example.workWeek ?? DEFAULT_CONFIG.workWeek,
    };
    const [best] = recommendVacations({
      year,
      vacationDays: config.vacationDays,
      workWeek: config.workWeek,
      ...(example.month ? { month: example.month } : {}),
    });
    return best ? [{ ...example, href: configHref(config), best }] : [];
  });

  return (
    <div className="mt-4">
      <ContentSection
        title={`Ejemplos para ${year}`}
        summary="Lo que da la calculadora con todos los feriados libres. Tocá uno para abrirlo y ajustarlo."
      >
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {examples.map(({ label, href, best }) => (
            <li key={href}>
              <Link
                href={href}
                className="group inline-flex min-h-tap items-center gap-1.5 rounded-xs font-semibold text-ocean underline-offset-4 hover:underline"
              >
                {label}
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-(--motion-fast) group-hover:translate-x-0.5"
                />
              </Link>
              <p className="text-ink">{summary(best)}.</p>
              <p className="text-sm text-ink-muted">
                {rangeSentence(best)} Solicitá: {requestedDates(best)}.
              </p>
            </li>
          ))}
        </ul>
      </ContentSection>
      <FaqList faqs={homeFaqs(year)} />
      <RelatedPages title={`Guías de ${year}`} pages={yearPagesCopy(year)} />
      <PastYears years={pastYearsOf(year)} />
    </div>
  );
}
