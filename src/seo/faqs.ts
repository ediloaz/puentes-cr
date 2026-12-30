import {
  breaksByBudget,
  formatDateList,
  formatDateRange,
  holidayCalendar,
  holyWeekOf,
  holyWeekPlans,
  joinWithAnd,
  type Recommendation,
} from "@/domain";
import { dayAndMonth, lowerFirst } from "./pages";

/** Calculator of salaries and labor rights, by the same author. */
export const LABOR_CALCULATOR_URL = "https://calculadora-laboral.ediloaz.com";

/**
 * A question with its answer. The same text is rendered on the page and
 * published as `FAQPage` structured data, so both always say the same.
 */
export interface Faq {
  readonly question: string;
  readonly answer: string;
  /** Optional link: on its label inside the answer, or after it. */
  readonly link?: { readonly href: string; readonly label: string };
}

/** `del sábado 20 al domingo 28 de marzo de 2027` */
const rangePhrase = ({ start, end }: Recommendation) =>
  lowerFirst(formatDateRange(start, end).replace(/\.$/, ""));

const days = (value: number) => `${value} ${value === 1 ? "día" : "días"}`;

export function homeFaqs(year: number): Faq[] {
  const [oneDay] = breaksByBudget(year, "mon-fri", [1]);
  const [threeMonFri] = breaksByBudget(year, "mon-fri", [3]);
  const [threeMonSat] = breaksByBudget(year, "mon-sat", [3]);
  const example = oneDay?.recommendations[0];
  const best = threeMonFri?.recommendations[0];
  const bestMonSat = threeMonSat?.recommendations[0];

  return [
    {
      question: "¿Cómo sabe Puentes CR qué días pedir?",
      answer:
        "Marca cada día del año como laborable o libre según tu jornada y los feriados oficiales del Ministerio de Trabajo, y busca la racha más larga de días seguidos en la que todos los días laborables se cubren con tus vacaciones. Si dos rachas empatan, gana la que usa menos vacaciones y, después, la que empieza antes.",
    },
    {
      question: "¿Qué es un puente?",
      answer: example
        ? `Es un descanso que une feriados y fines de semana usando pocos días de vacaciones. En ${year}, con 1 día de vacaciones (el ${formatDateList(example.vacationDates)}) juntás ${days(example.totalDays)} libres, ${rangePhrase(example)}.`
        : "Es un descanso que une feriados y fines de semana usando pocos días de vacaciones.",
    },
    {
      question: "¿Sirve si trabajo de lunes a sábado?",
      answer:
        best && bestMonSat
          ? `Sí. Elegí «Lunes a sábado» en la jornada: el sábado pasa a ser laborable y el resultado cambia. En ${year}, con 3 días de vacaciones, el mejor puente pasa de ${days(best.totalDays)} libres a ${days(bestMonSat.totalDays)}.`
          : "Sí. Elegí «Lunes a sábado» en la jornada: el sábado pasa a ser laborable y el resultado cambia.",
    },
    {
      question: "¿Y si trabajo algún feriado?",
      answer:
        "Desactivalo en la lista de feriados libres: la calculadora lo trata como un día laborable más y vuelve a buscar el mejor puente.",
    },
    {
      question: "¿Calcula cuánto me pagan las vacaciones o los feriados?",
      answer:
        "No. Puentes CR solo ordena fechas: no calcula salarios ni derechos laborales. Para el pago de vacaciones, el aguinaldo o las horas extra, usá la Calculadora Laboral de Costa Rica.",
      link: {
        href: LABOR_CALCULATOR_URL,
        label: "Calculadora Laboral de Costa Rica",
      },
    },
    {
      question: "¿Los resultados son exactos?",
      answer:
        "Son orientativos: dependen de tu jornada, de los feriados que efectivamente disfrutés y de que tu patrono apruebe las vacaciones.",
    },
  ];
}

export function holidaysFaqs(year: number): Faq[] {
  const rows = holidayCalendar(year);
  const mandatory = rows.filter(({ pay }) => pay === "mandatory").length;
  const optional = rows.filter(({ pay }) => pay === "optional");
  const weekend = rows.filter(({ onWeekend }) => onWeekend);
  const named = (list: typeof rows) =>
    joinWithAnd(
      list.map(
        ({ holiday }) => `el ${dayAndMonth(holiday.date)} (${holiday.name})`,
      ),
    );

  return [
    {
      question: `¿Cuántos feriados tiene Costa Rica en ${year}?`,
      answer: `${rows.length}: ${mandatory} de pago obligatorio y ${optional.length} de pago no obligatorio, según el calendario del Ministerio de Trabajo y Seguridad Social (MTSS).`,
    },
    {
      question: `¿Qué feriados de ${year} son de pago no obligatorio?`,
      answer:
        optional.length > 0
          ? `${capitalize(named(optional))}.`
          : `Ninguno: en ${year} todos son de pago obligatorio.`,
    },
    {
      question: `¿Qué feriados caen en fin de semana en ${year}?`,
      answer:
        weekend.length > 0
          ? `${weekend.length === 1 ? "Uno" : weekend.length}: ${named(weekend)}.`
          : `Ninguno: en ${year} todos caen entre semana.`,
    },
    {
      question: `¿Se trasladan los feriados de ${year} a otro día?`,
      answer: `No. En el calendario del MTSS para ${year}, cada feriado se disfruta el mismo día de su fecha, aunque caiga en sábado o domingo.`,
    },
    {
      question: "¿Qué diferencia hay entre pago obligatorio y no obligatorio?",
      answer:
        "Según el mismo documento del MTSS, a quien recibe el salario por semana los feriados de pago obligatorio se le pagan aunque no los trabaje, y los de pago no obligatorio solo si los trabaja. Con pago mensual o quincenal, los doce feriados ya vienen incluidos en el salario.",
      link: {
        href: LABOR_CALCULATOR_URL,
        label: "Calculá pagos en la Calculadora Laboral de Costa Rica",
      },
    },
  ];
}

export function holyWeekFaqs(year: number): Faq[] {
  const holyWeek = holyWeekOf(year);
  if (!holyWeek) return [];
  const { palmSunday, easterSunday, holyThursday, goodFriday } = holyWeek;
  const [monFri, monSat] = holyWeekPlans(year, ["mon-fri", "mon-sat"], [3]);
  const pay = holidayCalendar(year);
  const bothMandatory = [holyThursday, goodFriday].every(
    ({ id }) =>
      pay.find(({ holiday }) => holiday.id === id)?.pay === "mandatory",
  );

  const faqs: Faq[] = [
    {
      question: `¿Cuándo es Semana Santa ${year} en Costa Rica?`,
      answer: formatDateRange(palmSunday, easterSunday),
    },
    {
      question: `¿Qué días son feriado en Semana Santa ${year}?`,
      answer: `El Jueves Santo, ${dayAndMonth(holyThursday.date)}, y el Viernes Santo, ${dayAndMonth(goodFriday.date)}.${bothMandatory ? " Los dos son de pago obligatorio." : ""}`,
    },
  ];
  if (monFri?.recommendation) {
    const plan = monFri.recommendation;
    faqs.push({
      question: "¿Cuántos días de vacaciones conviene pedir?",
      answer: `Si trabajás de lunes a viernes, con 3 días (${formatDateList(plan.vacationDates)}) juntás ${days(plan.totalDays)} libres, ${rangePhrase(plan)}.`,
    });
  }
  if (monSat?.recommendation) {
    const plan = monSat.recommendation;
    faqs.push({
      question: "¿Y si trabajo de lunes a sábado?",
      answer: `El Sábado Santo es laborable para vos, así que con 3 días (${formatDateList(plan.vacationDates)}) el mejor período es ${rangePhrase(plan)}: ${days(plan.totalDays)} libres.`,
    });
  }
  return faqs;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
