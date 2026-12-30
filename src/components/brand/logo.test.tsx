// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { LOGO_COLORS, LOGO_PATHS } from "./logo";

test("the static favicon draws the same mark as the component", () => {
  const svg = readFileSync(join(process.cwd(), "src/app/icon.svg"), "utf8");

  for (const d of Object.values(LOGO_PATHS)) {
    expect(svg).toContain(`d="${d}"`);
  }
  for (const color of Object.values(LOGO_COLORS)) {
    expect(svg).toContain(color);
  }
});
