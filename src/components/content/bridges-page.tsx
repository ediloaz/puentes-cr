import { count } from "@/components/results/copy";
import { Container } from "@/components/ui/container";
import {
  breaksByBudget,
  configHref,
  DEFAULT_CONFIG,
  formatDateList,
  formatDateRange,
  joinWithAnd,
  longWeekends,
} from "@/domain";
import {
  contentPageCopy,
  crumbsOf,
  lastModifiedOf,
  lowerFirst,
  relatedPagesOf,
} from "@/seo/pages";
import {
  breadcrumbNode,
  jsonLdGraph,
  webPageNode,
} from "@/seo/structured-data";
import Link from "next/link";
import { BreakList } from "./break-list";
import { ContentSection } from "./content-section";
import { JsonLd } from "./json-ld";
import { PageIntro } from "./page-intro";
import { PlanTable } from "./plan-table";
import { RelatedPages } from "./related-pages";
import { SourceNote } from "./source-note";
import { textLink } from "./styles";

const VACATION_OPTIONS = [1, 2, 3, 4, 5] as const;

/** The best breaks of a year, precomputed with the planner at build time. */
export function BridgesPage({ year }: { year: number }) {
  const copy = contentPageCopy({ kind: "bridges", year });
  const monFri = breaksByBudget(year, "mon-fri", VACATION_OPTIONS);
  const monSat = breaksByBudget(year, "mon-sat", VACATION_OPTIONS);
  const weekends = longWeekends(year, "mon-fri");
  const weekendsMonSat = longWeekends(year, "mon-sat").length;
  const headline = monFri.find(({ vacationDays }) => vacationDays === 3)
    ?.recommendations[0];
  const crumbs = crumbsOf(copy);

  return (
    <Container className="py-6 sm:py-10">
      <JsonLd
        data={jsonLdGraph([
          webPageNode(copy, { dateModified: lastModifiedOf(year), year }),
          breadcrumbNode(copy.path, crumbs),
        ])}
      />
      <PageIntro crumbs={crumbs} heading={copy.heading}>
        <p>
          {headline
            ? `Con 3 días de vacaciones (${formatDateList(headline.vacationDates)}), el mejor puente de ${year} junta ${headline.totalDays} días libres: ${lowerFirst(formatDateRange(headline.start, headline.end))} `
            : null}
          Sin pedir ningún día hay{" "}
          {count(
            weekends.length,
            "fin de semana largo",
            "fines de semana largos",
          )}
          .
        </p>
      </PageIntro>
      <SourceNote year={year} />

      <ContentSection
        title={`Fines de semana largos de ${year}`}
        summary={`Son ${weekends.length} si trabajás de lunes a viernes${
          weekendsMonSat === 0
            ? "; de lunes a sábado no queda ninguno, porque el sábado es laborable."
            : `, y ${weekendsMonSat} de lunes a sábado.`
        }`}
      >
        <ul className="flex flex-col gap-3">
          {weekends.map(({ start, end, totalDays, holidays }) => (
            <li key={start} className="border-l-4 border-line py-1 pl-4">
              <p className="font-semibold text-ink">
                {count(totalDays, "día", "días")} por{" "}
                {joinWithAnd(holidays.map(({ name }) => name))}
              </p>
              <p className="text-sm text-ink">{formatDateRange(start, end)}</p>
            </li>
          ))}
        </ul>
      </ContentSection>

      <ContentSection
        title="Los mejores puentes según tus días de vacaciones"
        summary="De lunes a viernes y con todos los feriados libres. Las opciones de cada lista no repiten días entre sí."
      >
        <div className="flex flex-col gap-8">
          {monFri.map(({ vacationDays, recommendations }) => (
            <div key={vacationDays}>
              <h3 className="text-lg font-semibold text-ink">
                Con {count(vacationDays, "día", "días")} de vacaciones
              </h3>
              <div className="mt-2">
                <BreakList recommendations={recommendations} />
              </div>
              <p className="mt-3 text-sm">
                <Link
                  href={configHref({ ...DEFAULT_CONFIG, year, vacationDays })}
                  className={textLink}
                >
                  Ver los puentes con {count(vacationDays, "día", "días")} en la
                  calculadora
                </Link>
              </p>
            </div>
          ))}
        </div>
      </ContentSection>

      <ContentSection
        title="Si trabajás de lunes a sábado"
        summary="El sábado pasa a ser laborable, así que cada puente pide más días. El mejor de cada caso:"
      >
        <PlanTable
          caption={`Mejor puente de ${year} de lunes a sábado, según los días de vacaciones`}
          rows={monSat.map(({ vacationDays, recommendations }) => ({
            vacationDays,
            recommendation: recommendations[0] ?? null,
          }))}
        />
        <p className="mt-3 text-sm">
          <Link
            href={configHref({ ...DEFAULT_CONFIG, year, workWeek: "mon-sat" })}
            className={textLink}
          >
            Abrí la calculadora de lunes a sábado
          </Link>
        </p>
      </ContentSection>

      <RelatedPages
        title={`Seguí planeando ${year}`}
        pages={relatedPagesOf(copy.path, year)}
      />
    </Container>
  );
}
