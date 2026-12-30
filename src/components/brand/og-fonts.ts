import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Name the card's styles use for the display face. */
export const OG_FONT_FAMILY = "Fraunces";

/** Name the card's styles use for the text face. */
export const OG_TEXT_FONT_FAMILY = "Plus Jakarta Sans";

const FONT_DIR = join(process.cwd(), "src", "assets", "fonts");

const load = (file: string) => readFile(join(FONT_DIR, file));

/**
 * The site's faces for the social cards: Fraunces for the headings and Plus
 * Jakarta Sans for the text. The image renderer reads neither WOFF2 nor
 * variable fonts, so these are static WOFF instances of the same families
 * (SIL OFL 1.1, licenses next to the files), read at build time only.
 */
export async function ogFonts() {
  const [regular, semibold, text] = await Promise.all([
    load("fraunces-latin-400-normal.woff"),
    load("fraunces-latin-600-normal.woff"),
    load("plus-jakarta-sans-latin-400-normal.woff"),
  ]);
  return [
    { name: OG_FONT_FAMILY, data: regular, weight: 400, style: "normal" },
    { name: OG_FONT_FAMILY, data: semibold, weight: 600, style: "normal" },
    { name: OG_TEXT_FONT_FAMILY, data: text, weight: 400, style: "normal" },
  ] as const;
}
