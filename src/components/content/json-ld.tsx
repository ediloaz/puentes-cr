import { serializeJsonLd, type JsonLdNode } from "@/seo/structured-data";

/** Structured data of a page, rendered on the server into the static HTML. */
export function JsonLd({ data }: { data: JsonLdNode }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
