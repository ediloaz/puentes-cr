import { OG_SIZE, OgCard } from "@/components/brand/og-card";
import { ogFonts } from "@/components/brand/og-fonts";
import { contentPages, contentPageSlug, parseContentSlug } from "@/domain";
import { contentPageCopy, SITE_NAME } from "@/seo/pages";
import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";

export const alt = `Tarjeta de ${SITE_NAME} con el título de la página`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams(): { slug: string }[] {
  return contentPages().map((page) => ({ slug: contentPageSlug(page) }));
}

/** One card per content page, rendered at build time. */
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const page = parseContentSlug((await params).slug);
  if (!page) notFound();
  const copy = contentPageCopy(page);
  return new ImageResponse(
    <OgCard title={copy.heading} subtitle={copy.blurb} />,
    { ...size, fonts: [...(await ogFonts())] },
  );
}
