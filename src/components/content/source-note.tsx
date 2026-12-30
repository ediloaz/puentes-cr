import { getHolidayYear } from "@/domain";
import { fullDate } from "@/seo/pages";
import { FileText } from "lucide-react";
import { textLink } from "./styles";

/** The official document behind a year's dates, and when it was checked. */
export function SourceNote({ year }: { year: number }) {
  const source = getHolidayYear(year)?.source;
  if (!source) return null;
  return (
    <p className="mt-4 flex max-w-3xl gap-2 text-sm text-ink-muted">
      <FileText aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>
        Fuente:{" "}
        <a href={source.url} className={textLink}>
          Ministerio de Trabajo y Seguridad Social, {source.reference}, del{" "}
          {fullDate(source.publishedOn)} (página 1)
        </a>
        . Datos revisados el{" "}
        <time dateTime={source.consultedOn}>
          {fullDate(source.consultedOn)}
        </time>
        .
      </span>
    </p>
  );
}
