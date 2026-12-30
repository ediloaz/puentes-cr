import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

// Vitest runs without globals, so Testing Library does not clean up by itself.
afterEach(cleanup);

vi.mock("./fonts", () => ({
  fraunces: { variable: "font-fraunces" },
  jakarta: { variable: "font-jakarta" },
}));

const { default: RootLayout } = await import("./layout");
const { default: Home } = await import("./page");

test("renders the home page inside a Costa Rican Spanish document", () => {
  render(
    <RootLayout>
      <Home />
    </RootLayout>,
    { container: document },
  );

  expect(document.documentElement.lang).toBe("es-CR");
  expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
  expect(screen.getByRole("main").id).toBe("contenido");
  expect(
    screen
      .getByRole("link", { name: "Saltar al contenido" })
      .getAttribute("href"),
  ).toBe("#contenido");
});

test("the header links home and the footer carries the disclaimer and links", () => {
  render(
    <RootLayout>
      <Home />
    </RootLayout>,
    { container: document },
  );

  const banner = screen.getByRole("banner");
  expect(
    screen.getByRole("link", { name: "Puentes CR, inicio" }).closest("header"),
  ).toBe(banner);

  const footer = screen.getByRole("contentinfo");
  expect(footer.textContent).toContain("Los resultados son orientativos");
  expect(
    screen.getByRole("link", { name: /ediloaz/ }).getAttribute("href"),
  ).toBe("https://ediloaz.com");
  expect(
    screen.getByRole("link", { name: /GitHub/ }).getAttribute("href"),
  ).toBe("https://github.com/ediloaz/puentes-cr");
});
