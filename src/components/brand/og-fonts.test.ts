// @vitest-environment node
import { describe, expect, test } from "vitest";
import { OG_FONT_FAMILY, ogFonts } from "./og-fonts";

describe("social card fonts", () => {
  test("load the display face as static WOFF, regular and semibold", async () => {
    const fonts = await ogFonts();
    expect(fonts.map(({ name, weight }) => [name, weight])).toEqual([
      [OG_FONT_FAMILY, 400],
      [OG_FONT_FAMILY, 600],
    ]);
    for (const { data } of fonts) {
      // WOFF 1 signature: the renderer cannot read WOFF2 (`wOF2`).
      expect(data.subarray(0, 4).toString("latin1")).toBe("wOFF");
    }
  });

  test("the display face is the one of the headings", () => {
    expect(OG_FONT_FAMILY).toBe("Fraunces");
  });
});
