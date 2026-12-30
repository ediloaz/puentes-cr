import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { ShareActions } from "./share-actions";

const TEXT = [
  "¡Encontré cómo disfrutar 9 días libres usando solo 3 días de vacaciones!",
  "",
  "Del 20 al 28 de marzo de 2027.",
  "Solicitá el 22, 23 y 24 de marzo.",
  "",
  "Calculá tus puentes en https://puentes.ediloaz.com",
].join("\n");

/** user-event installs its own clipboard on setup: replace it afterwards. */
function setup(writeText?: (value: string) => Promise<void>) {
  const user = userEvent.setup();
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: writeText ? { writeText } : undefined,
  });
  render(<ShareActions text={TEXT} href="/?mes=3" />);
  return user;
}

afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, "share");
});

describe("share actions", () => {
  test("WhatsApp gets the whole text, encoded", () => {
    setup();
    const link = screen.getByRole("link", { name: /WhatsApp/ });
    expect(link.getAttribute("href")).toBe(
      `https://wa.me/?text=${encodeURIComponent(TEXT)}`,
    );
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  test("copies the summary and confirms it in a live region", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    const user = setup(writeText);

    await user.click(screen.getByRole("button", { name: "Copiar resumen" }));

    expect(writeText).toHaveBeenCalledWith(TEXT);
    expect(screen.getByRole("status").textContent).toBe("Resumen copiado.");
  });

  test("copies an absolute link with the configuration", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    const user = setup(writeText);

    await user.click(screen.getByRole("button", { name: "Copiar enlace" }));

    expect(writeText).toHaveBeenCalledWith(
      new URL("/?mes=3", window.location.href).href,
    );
    expect(screen.getByRole("status").textContent).toBe("Enlace copiado.");
  });

  test("copying twice in a row is announced twice", async () => {
    const user = setup(() => Promise.resolve());
    const region = screen.getByRole("status");
    const announced: string[] = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node.textContent) announced.push(node.textContent);
        });
      }
    });
    observer.observe(region, { childList: true, subtree: true });

    const button = screen.getByRole("button", { name: "Copiar resumen" });
    await user.click(button);
    await user.click(button);
    await act(() => Promise.resolve());
    observer.disconnect();

    expect(announced).toEqual(["Resumen copiado.", "Resumen copiado."]);
    expect(region.textContent).toBe("Resumen copiado.");
  });

  test("the confirmation goes away after a few seconds", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = setup(() => Promise.resolve());
    await user.click(screen.getByRole("button", { name: "Copiar resumen" }));
    expect(screen.getByRole("status").textContent).toBe("Resumen copiado.");

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByRole("status").textContent).toBe("");
  });

  test.each([
    ["rejects", () => Promise.reject(new Error("denied"))],
    ["is missing", undefined],
  ])(
    "when the clipboard %s, the text shows selected to copy by hand",
    async (_, writeText) => {
      const user = setup(writeText);

      await user.click(screen.getByRole("button", { name: "Copiar resumen" }));

      expect(screen.getByRole("status").textContent).toMatch(
        /No pudimos copiarlo/,
      );
      const field = screen.getByRole("textbox", {
        name: "Resumen para copiar",
      }) as HTMLTextAreaElement;
      expect(field.value).toBe(TEXT);
      expect(document.activeElement).toBe(field);
      expect(field.selectionStart).toBe(0);
      expect(field.selectionEnd).toBe(TEXT.length);
    },
  );

  test("no share button without the Web Share API", () => {
    setup();
    expect(screen.queryByRole("button", { name: "Compartir" })).toBeNull();
  });

  test("the share sheet gets the text, and closing it is silent", async () => {
    const share = vi.fn(() =>
      Promise.reject(new DOMException("", "AbortError")),
    );
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: share,
    });
    const user = setup();

    await user.click(screen.getByRole("button", { name: "Compartir" }));

    expect(share).toHaveBeenCalledWith({ text: TEXT });
    expect(screen.getByRole("status").textContent).toBe("");
  });
});
