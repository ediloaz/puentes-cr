// @vitest-environment node
import { describe, expect, test } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { contentPages } from "@/domain";
import {
  holidaysFaqs,
  holyWeekFaqs,
  homeFaqs,
  LABOR_CALCULATOR_URL,
} from "./faqs";
import { absoluteUrl, pageMetadata } from "./metadata";
import {
  contentPageCopy,
  crumbsOf,
  homeCopy,
  pastYearsOf,
  relatedPagesOf,
  yearPagesCopy,
} from "./pages";
import {
  breadcrumbNode,
  faqNode,
  holidaySourceNode,
  serializeJsonLd,
  webApplicationNode,
} from "./structured-data";

const allCopies = () => [
  homeCopy(),
  ...contentPages().map((page) => contentPageCopy(page)),
];

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

describe("page copy", () => {
  test("titles, headings and paths are unique", () => {
    const copies = allCopies();
    for (const key of ["title", "heading", "path", "description"] as const) {
      const values = copies.map((copy) => copy[key]);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  test.each([
    ["/", "que dias pedir de vacaciones"],
    ["/feriados-costa-rica-2027", "feriados"],
    ["/semana-santa-2027", "semana santa"],
    ["/puentes-2027", "puentes"],
    ["/puentes-2027", "fines de semana largos"],
  ])("only %s uses %j in its title or H1", (path, keyword) => {
    for (const copy of allCopies()) {
      const text = plain(`${copy.title} ${copy.heading}`);
      expect(text.includes(keyword), copy.path).toBe(copy.path === path);
    }
  });

  test("descriptions fit in a search result", () => {
    for (const { description } of allCopies()) {
      expect(description.length).toBeGreaterThan(70);
      expect(description.length).toBeLessThanOrEqual(200);
    }
  });

  test("the Holy Week description carries its dates", () => {
    expect(
      contentPageCopy({ kind: "holy-week", year: 2027 }).description,
    ).toContain("del 21 al 28 de marzo de 2027,");
  });

  test("every page links to every other page of the year", () => {
    const year = 2027;
    for (const copy of [homeCopy(year), ...yearPagesCopy(year)]) {
      const related = relatedPagesOf(copy.path, year).map(({ path }) => path);
      expect(related).not.toContain(copy.path);
      expect(related).toHaveLength(3);
    }
  });
});

describe("metadata", () => {
  test("canonical and Open Graph URL are absolute and without parameters", () => {
    const metadata = pageMetadata(
      contentPageCopy({ kind: "holidays", year: 2027 }),
    );
    expect(metadata.alternates?.canonical).toBe(
      "https://puentes.ediloaz.com/feriados-costa-rica-2027",
    );
    expect(metadata.openGraph).toMatchObject({
      locale: "es_CR",
      url: "https://puentes.ediloaz.com/feriados-costa-rica-2027",
    });
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });

  test("the calculator's canonical is the bare origin, with the full title", () => {
    const metadata = pageMetadata(homeCopy(), { absoluteTitle: true });
    expect(metadata.alternates?.canonical).toBe("https://puentes.ediloaz.com");
    expect(metadata.title).toEqual({
      absolute:
        "Qué días pedir de vacaciones en 2027 en Costa Rica | Puentes CR",
    });
  });
});

describe("structured data", () => {
  test("breadcrumbs number their items with absolute URLs", () => {
    const copy = contentPageCopy({ kind: "bridges", year: 2027 });
    expect(breadcrumbNode(copy.path, crumbsOf(copy))).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        { position: 1, name: "Inicio", item: "https://puentes.ediloaz.com" },
        {
          position: 2,
          name: "Puentes 2027",
          item: "https://puentes.ediloaz.com/puentes-2027",
        },
      ],
    });
  });

  test("the FAQ node repeats the visible questions and answers", () => {
    const faqs = homeFaqs(2027);
    const node = faqNode("/", faqs) as { mainEntity: unknown[] };
    expect(node.mainEntity).toHaveLength(faqs.length);
    expect(node.mainEntity[0]).toEqual({
      "@type": "Question",
      name: faqs[0]?.question,
      acceptedAnswer: { "@type": "Answer", text: faqs[0]?.answer },
    });
  });

  test("the application is free and claims no rating", () => {
    const node = webApplicationNode(homeCopy());
    expect(node).toMatchObject({
      "@type": "WebApplication",
      offers: { price: "0", priceCurrency: "CRC" },
    });
    expect(node).not.toHaveProperty("aggregateRating");
  });

  test("the source cites page 1 of the official document", () => {
    expect(holidaySourceNode(2027)).toMatchObject({
      url: "https://www.mtss.go.cr/temas-laborales/feriados/feriados_calendario_2027.pdf",
      name: "Aplicación de feriados del año 2027 (CARTA-FP-MTSS-DAJ-DALR-566-2026)",
      datePublished: "2026-11-30",
    });
    expect(holidaySourceNode(2028)).toBeNull();
  });

  test("serialization cannot close the script tag", () => {
    expect(serializeJsonLd({ name: "</script><b>" })).toBe(
      '{"name":"\\u003c/script>\\u003cb>"}',
    );
  });
});

describe("FAQs", () => {
  test("holiday answers come from the data", () => {
    const [count, optional, weekend] = holidaysFaqs(2027);
    expect(count?.answer).toMatch(/^12: 9 de pago obligatorio y 3 de pago no/);
    expect(optional?.answer).toBe(
      "El 2 de agosto (Día de la Virgen de los Ángeles), el 31 de agosto (Día de la Persona Negra y la Cultura Afrocostarricense) y el 1 de diciembre (Abolición del Ejército).",
    );
    expect(weekend?.answer).toMatch(/^5: el 11 de abril/);
  });

  test("Holy Week answers come from the planner", () => {
    const answers = holyWeekFaqs(2027).map(({ answer }) => answer);
    expect(answers).toEqual([
      "Del domingo 21 al domingo 28 de marzo de 2027.",
      "El Jueves Santo, 25 de marzo, y el Viernes Santo, 26 de marzo. Los dos son de pago obligatorio.",
      "Si trabajás de lunes a viernes, con 3 días (22, 23 y 24 de marzo) juntás 9 días libres, del sábado 20 al domingo 28 de marzo de 2027.",
      "El Sábado Santo es laborable para vos, así que con 3 días (22, 23 y 24 de marzo) el mejor período es del domingo 21 al viernes 26 de marzo de 2027: 6 días libres.",
    ]);
  });

  test("the calculator says it computes no pay and links the labor calculator", () => {
    const pay = homeFaqs(2027).find(({ link }) => link);
    expect(pay?.link?.href).toBe(LABOR_CALCULATOR_URL);
    expect(pay?.answer).toContain(pay?.link?.label);
  });
});

describe("sitemap and robots", () => {
  test("the sitemap lists every page once, with its real last change", () => {
    const entries = sitemap();
    expect(entries.map(({ url }) => url)).toEqual([
      "https://puentes.ediloaz.com",
      "https://puentes.ediloaz.com/feriados-costa-rica-2027",
      "https://puentes.ediloaz.com/semana-santa-2027",
      "https://puentes.ediloaz.com/puentes-2027",
    ]);
    for (const { lastModified } of entries) {
      expect(lastModified).toBe("2026-12-29");
    }
  });

  test("robots allows everything, query strings included, and points to the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: absoluteUrl("/sitemap.xml"),
    });
    expect(absoluteUrl("/sitemap.xml")).toBe(
      "https://puentes.ediloaz.com/sitemap.xml",
    );
  });
});

describe("past years", () => {
  test("only years before the given one, newest first", () => {
    expect(pastYearsOf(2029, [2027, 2028, 2029])).toEqual([2028, 2027]);
    expect(pastYearsOf(2028, [2027, 2028, 2029])).toEqual([2027]);
  });

  test("a single year has no past", () => {
    expect(pastYearsOf(2027, [2027])).toEqual([]);
    expect(pastYearsOf(2027)).toEqual([]);
  });
});
