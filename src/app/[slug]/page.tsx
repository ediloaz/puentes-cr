import { BridgesPage } from "@/components/content/bridges-page";
import { HolidaysPage } from "@/components/content/holidays-page";
import { HolyWeekPage } from "@/components/content/holy-week-page";
import { contentPages, contentPageSlug, parseContentSlug } from "@/domain";
import { pageMetadata } from "@/seo/metadata";
import { contentPageCopy } from "@/seo/pages";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

/** Only the pages of years with data exist: any other slug is a 404. */
export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return contentPages().map((page) => ({ slug: contentPageSlug(page) }));
}

interface ContentRouteProps {
  params: Promise<{ slug: string }>;
}

async function pageOf(params: ContentRouteProps["params"]) {
  const page = parseContentSlug((await params).slug);
  if (!page) notFound();
  return page;
}

export async function generateMetadata({
  params,
}: ContentRouteProps): Promise<Metadata> {
  return pageMetadata(contentPageCopy(await pageOf(params)));
}

export default async function ContentRoute({ params }: ContentRouteProps) {
  const { kind, year } = await pageOf(params);
  switch (kind) {
    case "holidays":
      return <HolidaysPage year={year} />;
    case "holy-week":
      return <HolyWeekPage year={year} />;
    case "bridges":
      return <BridgesPage year={year} />;
  }
}
