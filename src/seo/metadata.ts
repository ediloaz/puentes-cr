import type { Metadata } from "next";
import { SITE_URL } from "@/site";
import { SITE_NAME, type PageCopy } from "./pages";

/** Absolute address of a path of the site: `/` is the bare origin. */
export function absoluteUrl(path: string): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/**
 * Title, description, canonical and social cards of a page. The canonical
 * never carries query parameters, so a configured calculator link always
 * consolidates on the clean URL. The image comes from the route's
 * `opengraph-image`, and Twitter falls back to it.
 */
export function pageMetadata(
  copy: PageCopy,
  { absoluteTitle = false }: { absoluteTitle?: boolean } = {},
): Metadata {
  const url = absoluteUrl(copy.path);
  return {
    title: absoluteTitle
      ? { absolute: `${copy.title} | ${SITE_NAME}` }
      : copy.title,
    description: copy.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "es_CR",
      siteName: SITE_NAME,
      url,
      title: copy.title,
      description: copy.description,
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
    },
  };
}
