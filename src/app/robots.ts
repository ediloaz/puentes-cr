import { absoluteUrl } from "@/seo/metadata";
import type { MetadataRoute } from "next";

/**
 * Everything is crawlable, query strings included: a configured calculator
 * link must be fetched for its canonical to the clean URL to be seen.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
