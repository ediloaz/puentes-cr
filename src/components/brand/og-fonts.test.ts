// @vitest-environment node
import { describe, expect, test } from "vitest";
import { OG_FONT_FAMILY, OG_TEXT_FONT_FAMILY, ogFonts } from "./og-fonts";

describe("social card fonts", () => {
  test("load the display face, regular and semibold, and the text face as static WOFF", async () => {
    const fonts = await ogFonts();
    expect(fonts.map(({ name, weight }) => [name, weight])).toEqual([
      [OG_FONT_FAMILY, 400],
      [OG_FONT_FAMILY, 600],
      [OG_TEXT_FONT_FAMILY, 400],
    ]);
    for (const { data } of fonts) {
      // WOFF 1 signature: the renderer cannot read WOFF2 (`wOF2`).
      expect(data.subarray(0, 4).toString("latin1")).toBe("wOFF");
    }
  });

  test("the faces are the ones of the site", () => {
    expect(OG_FONT_FAMILY).toBe("Fraunces");
    expect(OG_TEXT_FONT_FAMILY).toBe("Plus Jakarta Sans");
  });
});
