"use client";

import { Button, buttonClasses } from "@/components/ui";
import { Check, Copy, Link, MessageCircle, Share2 } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export interface ShareActionsProps {
  /** Message to share, with the site address at the end. */
  text: string;
  /** Path and query that reproduce the configuration, such as `/?mes=3`. */
  href: string;
}

type Copied = "text" | "link";

/**
 * `id` grows with every attempt: the message is a new node each time, so
 * copying the same thing twice is announced twice.
 */
type Status =
  | { kind: "idle" }
  | { kind: "copied"; id: number; what: Copied }
  | { kind: "manual"; id: number; what: Copied; value: string };

const COPIED_MESSAGES: Record<Copied, string> = {
  text: "Resumen copiado.",
  link: "Enlace copiado.",
};

/** How long a confirmation stays on screen. */
const CONFIRMATION_MS = 4000;

const noSubscription = () => () => {};

/** `navigator.share` only exists on some browsers, and never on the server. */
function useCanShare(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => typeof navigator.share === "function",
    () => false,
  );
}

async function writeToClipboard(value: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Share the best result: WhatsApp, the system share sheet where there is one,
 * and copying the summary or a link with the configuration. Confirmations are
 * announced; when the clipboard fails the content is shown, selected, to copy
 * by hand.
 */
export function ShareActions({ text, href }: ShareActionsProps) {
  const titleId = useId();
  const canShare = useCanShare();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const attempts = useRef(0);

  useEffect(() => {
    if (status.kind !== "copied") return;
    const timer = setTimeout(
      () => setStatus({ kind: "idle" }),
      CONFIRMATION_MS,
    );
    return () => clearTimeout(timer);
  }, [status]);

  const copy = async (what: Copied, value: string) => {
    const copied = await writeToClipboard(value);
    const id = ++attempts.current;
    setStatus(
      copied
        ? { kind: "copied", id, what }
        : { kind: "manual", id, what, value },
    );
  };

  const share = async () => {
    try {
      await navigator.share({ text });
    } catch {
      // Closing the share sheet rejects too: there is nothing to report.
    }
  };

  const linkUrl = () => new URL(href, window.location.href).href;
  const copiedNow = (what: Copied) =>
    status.kind === "copied" && status.what === what;

  const secondary = buttonClasses({
    variant: "secondary",
    size: "sm",
    className: "max-sm:h-control",
  });

  return (
    <section
      aria-labelledby={titleId}
      className="mt-5 border-t border-line pt-4"
    >
      <h3
        id={titleId}
        className="mb-2 font-sans text-sm font-semibold text-ink-muted"
      >
        Compartí este puente
      </h3>
      <div className="flex flex-wrap gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={secondary}
        >
          <MessageCircle aria-hidden />
          WhatsApp
          <span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
        {canShare ? (
          <Button
            variant="secondary"
            size="sm"
            className="max-sm:h-control"
            onClick={share}
          >
            <Share2 aria-hidden />
            Compartir
          </Button>
        ) : null}
        <Button
          variant="secondary"
          size="sm"
          className="max-sm:h-control"
          onClick={() => copy("text", text)}
        >
          {copiedNow("text") ? <Check aria-hidden /> : <Copy aria-hidden />}
          Copiar resumen
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="max-sm:h-control"
          onClick={() => copy("link", linkUrl())}
        >
          {copiedNow("link") ? <Check aria-hidden /> : <Link aria-hidden />}
          Copiar enlace
        </Button>
      </div>
      <p
        role="status"
        className="mt-2 min-h-5 text-sm text-ink-muted empty:mt-0 empty:min-h-0"
      >
        {status.kind === "idle" ? null : (
          <span key={status.id}>
            {status.kind === "copied"
              ? COPIED_MESSAGES[status.what]
              : "No pudimos copiarlo. Está seleccionado abajo: copialo desde ahí."}
          </span>
        )}
      </p>
      {status.kind === "manual" ? (
        <ManualCopy
          label={
            status.what === "text"
              ? "Resumen para copiar"
              : "Enlace para copiar"
          }
          value={status.value}
        />
      ) : null}
    </section>
  );
}

/** Fallback when the clipboard is unavailable: the content, focused and selected. */
function ManualCopy({ label, value }: { label: string; value: string }) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    field.current?.focus();
    field.current?.select();
  }, [value]);

  return (
    <div className="mt-2">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        id={id}
        ref={field}
        readOnly
        value={value}
        rows={value.split("\n").length}
        onFocus={(event) => event.currentTarget.select()}
        className="w-full resize-none rounded-md bg-sunken p-3 text-sm text-ink ring-1 ring-line-strong ring-inset"
      />
    </div>
  );
}
