import { contentPagePath, contentPages } from "@/domain";
import { absoluteUrl } from "@/seo/metadata";
import { lastModifiedOf, siteLastModified } from "@/seo/pages";
import type { MetadataRoute } from "next";

/**
 * Every page of every year with data. `lastModified` is the latest real
 * change, of the data or of the copy, never the build date: a date that
 * changes on every deploy teaches search engines to ignore it.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), lastModified: siteLastModified() },
    ...contentPages().map((page) => ({
      url: absoluteUrl(contentPagePath(page)),
      lastModified: lastModifiedOf(page.year),
    })),
  ];
}
