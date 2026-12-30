import { Container } from "@/components/ui/container";
import {
  addDays,
  configHref,
  DEFAULT_CONFIG,
  formatDateList,
  formatDateRange,
  getWeekday,
  holidayCalendar,
  holyWeekOf,
  holyWeekPlans,
  MONTH_NAMES,
  WEEKDAY_NAMES,
  type HolidayPay,
  type IsoDate,
  type WorkWeek,
} from "@/domain";
import { holyWeekFaqs } from "@/seo/faqs";
import {
  contentPageCopy,
  crumbsOf,
  dayAndMonth,
  lastModifiedOf,
  lowerFirst,
  relatedPagesOf,
} from "@/seo/pages";
import {
  breadcrumbNode,
  faqNode,
  jsonLdGraph,
  webPageNode,
} from "@/seo/structured-data";
import Link from "next/link";
import { ContentSection } from "./content-section";
import { FaqList } from "./faq-list";
import { JsonLd } from "./json-ld";
import { PageIntro } from "./page-intro";
import { PlanTable } from "./plan-table";
import { RelatedPages } from "./related-pages";
import { SourceNote } from "./source-note";
import { textLink } from "./styles";

const VACATION_OPTIONS = [1, 2, 3, 4, 5] as const;

const WORK_WEEK_TITLES: Record<WorkWeek, string> = {
  "mon-fri": "Si trabajás de lunes a viernes",
  "mon-sat": "Si trabajás de lunes a sábado",
};

const WORK_WEEK_LINKS: Record<WorkWeek, string> = {
  "mon-fri": "de lunes a viernes",
  "mon-sat": "de lunes a sábado",
};

const PAY_ANSWERS: Record<HolidayPay, string> = {
  mandatory: "Sí, de pago obligatorio",
  optional: "Sí, de pago no obligatorio",
};

const cell = "py-3 pr-3 align-top last:pr-0";

/** Holy Week of a year: its dates and how to stretch it. */
export function HolyWeekPage({ year }: { year: number }) {
  const holyWeek = holyWeekOf(year);
  if (!holyWeek) return null;
  const copy = contentPageCopy({ kind: "holy-week", year });
  const { palmSunday, holyThursday, goodFriday, easterSunday, month } =
    holyWeek;
  const plans = holyWeekPlans(year, ["mon-fri", "mon-sat"], VACATION_OPTIONS);
  const example = plans.find(
    ({ workWeek, vacationDays }) =>
      workWeek === "mon-fri" && vacationDays === 3,
  )?.recommendation;
  const faqs = holyWeekFaqs(year);
  const crumbs = crumbsOf(copy);
  const payOf = (id: string) =>
    holidayCalendar(year).find(({ holiday }) => holiday.id === id)?.pay ?? null;

  const days: { name: string; date: IsoDate; pay: HolidayPay | null }[] = [
    { name: "Domingo de Ramos", date: palmSunday, pay: null },
    {
      name: holyThursday.name,
      date: holyThursday.date,
      pay: payOf(holyThursday.id),
    },
    { name: goodFriday.name, date: goodFriday.date, pay: payOf(goodFriday.id) },
    { name: "Sábado Santo", date: addDays(goodFriday.date, 1), pay: null },
    { name: "Domingo de Resurrección", date: easterSunday, pay: null },
  ];

  return (
    <Container className="py-6 sm:py-10">
      <JsonLd
        data={jsonLdGraph([
          webPageNode(copy, { dateModified: lastModifiedOf(year), year }),
          breadcrumbNode(copy.path, crumbs),
          faqNode(copy.path, faqs),
        ])}
      />
      <PageIntro crumbs={crumbs} heading={copy.heading}>
        <p>
          La Semana Santa va{" "}
          {lowerFirst(formatDateRange(palmSunday, easterSunday))} Los feriados
          son el Jueves Santo, {dayAndMonth(holyThursday.date)}, y el Viernes
          Santo, {dayAndMonth(goodFriday.date)}.
        </p>
      </PageIntro>
      <SourceNote year={year} />

      <ContentSection
        title={`Fechas de Semana Santa ${year}`}
        summary="Solo el jueves y el viernes son feriado; los demás días son hábiles."
      >
        <table className="w-full border-collapse text-left text-sm sm:text-base">
          <caption className="sr-only">
            Días de Semana Santa {year} y cuáles son feriado
          </caption>
          <thead>
            <tr className="border-b-2 border-line-strong text-xs tracking-wide text-ink-muted uppercase">
              <th scope="col" className={`${cell} font-semibold`}>
                Día
              </th>
              <th scope="col" className={`${cell} font-semibold`}>
                Fecha
              </th>
              <th scope="col" className={`${cell} font-semibold`}>
                ¿Feriado?
              </th>
            </tr>
          </thead>
          <tbody>
            {days.map(({ name, date, pay }) => (
              <tr key={name} className="border-b border-line">
                <th scope="row" className={`${cell} font-semibold text-ink`}>
                  {name}
                </th>
                <td className={cell}>
                  <time dateTime={date}>
                    {WEEKDAY_NAMES[getWeekday(date)]} {dayAndMonth(date)}
                  </time>
                </td>
                <td className={cell}>{pay ? PAY_ANSWERS[pay] : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ContentSection>

      <ContentSection
        title="Cómo aprovecharla con tus vacaciones"
        summary={
          example
            ? `Con 3 días de vacaciones (${formatDateList(example.vacationDates)}) juntás ${example.totalDays} días libres si trabajás de lunes a viernes. Así cambia según tus días y tu jornada, con todos los feriados libres:`
            : undefined
        }
      >
        <div className="flex flex-col gap-8">
          {(["mon-fri", "mon-sat"] as const).map((workWeek) => (
            <div key={workWeek}>
              <h3 className="text-lg font-semibold text-ink">
                {WORK_WEEK_TITLES[workWeek]}
              </h3>
              <div className="mt-2">
                <PlanTable
                  caption={`Semana Santa ${year}, ${WORK_WEEK_LINKS[workWeek]}: días libres según los días de vacaciones`}
                  rows={plans.filter((plan) => plan.workWeek === workWeek)}
                />
              </div>
              <p className="mt-3 text-sm">
                <Link
                  href={configHref({
                    ...DEFAULT_CONFIG,
                    year,
                    month,
                    workWeek,
                  })}
                  className={textLink}
                >
                  Abrí {MONTH_NAMES[month - 1]} de {year}{" "}
                  {WORK_WEEK_LINKS[workWeek]} en la calculadora
                </Link>
              </p>
            </div>
          ))}
        </div>
      </ContentSection>

      <FaqList faqs={faqs} />
      <RelatedPages
        title={`Seguí planeando ${year}`}
        pages={relatedPagesOf(copy.path, year)}
      />
    </Container>
  );
}
