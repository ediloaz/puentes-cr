import { Container } from "@/components/ui/container";
import {
  contentPagePath,
  holidayCalendar,
  joinWithAnd,
  WEEKDAY_NAMES,
} from "@/domain";
import { holidaysFaqs } from "@/seo/faqs";
import {
  contentPageCopy,
  crumbsOf,
  dayAndMonth,
  homeCopy,
  lastModifiedOf,
  relatedPagesOf,
} from "@/seo/pages";
import {
  breadcrumbNode,
  faqNode,
  holidayTableNode,
  jsonLdGraph,
  webPageNode,
} from "@/seo/structured-data";
import Link from "next/link";
import { ContentSection } from "./content-section";
import { FaqList } from "./faq-list";
import { HolidaysTable } from "./holidays-table";
import { JsonLd } from "./json-ld";
import { PageIntro } from "./page-intro";
import { RelatedPages } from "./related-pages";
import { SourceNote } from "./source-note";
import { textLink } from "./styles";

/** The official holiday calendar of a year. */
export function HolidaysPage({ year }: { year: number }) {
  const copy = contentPageCopy({ kind: "holidays", year });
  const rows = holidayCalendar(year);
  const mandatory = rows.filter(({ pay }) => pay === "mandatory").length;
  const weekend = rows.filter(({ onWeekend }) => onWeekend).length;
  const weekdays = rows.filter(({ onWeekend }) => !onWeekend);
  const faqs = holidaysFaqs(year);
  const crumbs = crumbsOf(copy);

  return (
    <Container className="py-6 sm:py-10">
      <JsonLd
        data={jsonLdGraph([
          webPageNode(copy, {
            dateModified: lastModifiedOf(year),
            year,
            mainEntity: holidayTableNode(year, rows.length),
          }),
          breadcrumbNode(copy.path, crumbs),
          faqNode(copy.path, faqs),
        ])}
      />
      <PageIntro crumbs={crumbs} heading={copy.heading}>
        <p>
          Costa Rica tiene {rows.length} feriados en {year}: {mandatory} de pago
          obligatorio y {rows.length - mandatory} de pago no obligatorio.{" "}
          {weekend} caen en sábado o domingo.
        </p>
      </PageIntro>
      <SourceNote year={year} />

      <ContentSection
        title={`Calendario de feriados ${year}`}
        summary="Cada feriado se disfruta el mismo día de su fecha: ninguno se traslada a otro día."
      >
        <HolidaysTable year={year} rows={rows} />
      </ContentSection>

      <ContentSection
        title="Cuáles sirven para armar un puente"
        summary={`Los ${weekdays.length} que caen entre semana: ${joinWithAnd(
          weekdays.map(
            ({ holiday, weekday }) =>
              `${WEEKDAY_NAMES[weekday]} ${dayAndMonth(holiday.date)}`,
          ),
        )}. Son los que permiten alargar un descanso con pocos días de vacaciones.`}
      >
        <p className="text-ink">
          Mirá{" "}
          <Link
            href={contentPagePath({ kind: "bridges", year })}
            className={textLink}
          >
            los mejores puentes de {year}
          </Link>{" "}
          o{" "}
          <Link href={homeCopy(year).path} className={textLink}>
            calculá qué días pedir con tus vacaciones
          </Link>
          .
        </p>
      </ContentSection>

      <FaqList faqs={faqs} />
      <RelatedPages
        title={`Seguí planeando ${year}`}
        pages={relatedPagesOf(copy.path, year)}
      />
    </Container>
  );
}
