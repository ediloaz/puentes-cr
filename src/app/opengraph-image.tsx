import { OG_SIZE, OgCard } from "@/components/brand/og-card";
import { ogFonts } from "@/components/brand/og-fonts";
import { homeCopy, SITE_NAME } from "@/seo/pages";
import { ImageResponse } from "next/og";

export const alt = `Tarjeta de ${SITE_NAME}: calculá qué días pedir de vacaciones`;
export const size = OG_SIZE;
export const contentType = "image/png";

/** Card of the calculator and default for every page, rendered at build time. */
export default async function Image() {
  const copy = homeCopy();
  return new ImageResponse(
    <OgCard title={copy.heading} subtitle={copy.blurb} />,
    { ...size, fonts: [...(await ogFonts())] },
  );
}
