import { getHolidayYear } from "@/domain";
import { SITE_URL } from "@/site";
import type { Faq } from "./faqs";
import { absoluteUrl } from "./metadata";
import { SITE_NAME, type PageCopy } from "./pages";

/** A schema.org node, serialized as JSON-LD. */
export type JsonLdNode = { readonly [key: string]: unknown };

const WEBSITE_ID = `${SITE_URL}/#website`;
const AUTHOR = {
  "@type": "Person",
  name: "ediloaz",
  url: "https://ediloaz.com",
} as const;

/** Wraps the nodes of a page in one document, linked by `@id`. */
export function jsonLdGraph(nodes: readonly JsonLdNode[]): JsonLdNode {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function websiteNode(description: string): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl("/"),
    name: SITE_NAME,
    description,
    inLanguage: "es-CR",
    author: AUTHOR,
  };
}

/** The calculator. No rating or review: there are none to show. */
export function webApplicationNode(copy: PageCopy): JsonLdNode {
  return {
    "@type": "WebApplication",
    "@id": `${absoluteUrl(copy.path)}#app`,
    name: SITE_NAME,
    url: absoluteUrl(copy.path),
    description: copy.description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requiere JavaScript para recalcular.",
    inLanguage: "es-CR",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "CRC" },
    author: AUTHOR,
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export interface Crumb {
  readonly name: string;
  readonly path: string;
}

export function breadcrumbNode(
  path: string,
  crumbs: readonly Crumb[],
): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(path)}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function faqNode(path: string, faqs: readonly Faq[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

/** The official document a year's dates come from. */
export function holidaySourceNode(year: number): JsonLdNode | null {
  const source = getHolidayYear(year)?.source;
  if (!source) return null;
  return {
    "@type": "DigitalDocument",
    name: `Aplicación de feriados del año ${year} (${source.reference})`,
    url: source.url,
    datePublished: source.publishedOn,
    encodingFormat: "application/pdf",
    inLanguage: "es-CR",
    publisher: {
      "@type": "GovernmentOrganization",
      name: "Ministerio de Trabajo y Seguridad Social",
      url: "https://www.mtss.go.cr",
    },
  };
}

/**
 * A content page. The holiday calendar adds its table as `mainEntity` and the
 * official document as `isBasedOn`: holidays are not events (no organizer,
 * place or tickets), and a dataset would promise a download there is not.
 */
export function webPageNode(
  copy: PageCopy,
  {
    dateModified,
    year,
    mainEntity,
  }: { dateModified: string; year: number; mainEntity?: JsonLdNode },
): JsonLdNode {
  const url = absoluteUrl(copy.path);
  const source = holidaySourceNode(year);
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: copy.title,
    description: copy.description,
    inLanguage: "es-CR",
    dateModified,
    isPartOf: { "@id": WEBSITE_ID },
    breadcrumb: { "@id": `${url}#breadcrumb` },
    about: { "@type": "Country", name: "Costa Rica" },
    ...(source ? { isBasedOn: source } : {}),
    ...(mainEntity ? { mainEntity } : {}),
  };
}

export function holidayTableNode(year: number, rows: number): JsonLdNode {
  return {
    "@type": "Table",
    name: `Feriados de Costa Rica ${year}`,
    description: `Los ${rows} feriados de Costa Rica en ${year}: fecha, día de la semana y tipo de pago.`,
  };
}

/** Serialized for a `<script>` tag: `<` is escaped so no text can close it. */
export function serializeJsonLd(node: JsonLdNode): string {
  return JSON.stringify(node).replace(/</g, "\\u003c");
}
