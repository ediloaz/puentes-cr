import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Name the card's styles use for the display face. */
export const OG_FONT_FAMILY = "Fraunces";

const FONT_DIR = join(process.cwd(), "src", "assets", "fonts");

/**
 * Fraunces, the face of the site's headings, for the social cards. The image
 * renderer reads neither WOFF2 nor variable fonts, so these are static WOFF
 * instances of the same family (SIL OFL 1.1, license next to the files),
 * read at build time only.
 */
export async function ogFonts() {
  const load = (weight: 400 | 600) =>
    readFile(join(FONT_DIR, `fraunces-latin-${weight}-normal.woff`));
  const [regular, semibold] = await Promise.all([load(400), load(600)]);
  return [
    { name: OG_FONT_FAMILY, data: regular, weight: 400, style: "normal" },
    { name: OG_FONT_FAMILY, data: semibold, weight: 600, style: "normal" },
  ] as const;
}
