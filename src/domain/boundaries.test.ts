// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const SOURCE_ROOT = join(process.cwd(), "src");

function sourceFiles(folder: string): string[] {
  return readdirSync(join(SOURCE_ROOT, folder), {
    recursive: true,
    encoding: "utf8",
  })
    .filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts"))
    .map((file) => join(SOURCE_ROOT, folder, file));
}

const importsOf = (code: string) =>
  [...code.matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1]);

describe("layer boundaries", () => {
  test.each(sourceFiles("domain"))(
    "%s only imports the domain and the data",
    (file) => {
      const code = readFileSync(file, "utf8");
      for (const specifier of importsOf(code)) {
        expect(specifier).toMatch(/^(\.\.?\/|@\/domain\/|@\/data\/|@\/data$)/);
      }
      expect(code).not.toMatch(
        /\b(window|document|navigator|localStorage|sessionStorage)\./,
      );
      expect(code).not.toMatch(/:\s*any\b|\bas any\b|<any>/);
    },
  );

  test.each(sourceFiles("data"))("%s imports nothing else", (file) => {
    const code = readFileSync(file, "utf8");
    for (const specifier of importsOf(code)) {
      expect(specifier).toMatch(/^\.\//);
    }
    expect(code).not.toMatch(/:\s*any\b|\bas any\b|<any>/);
  });
});
