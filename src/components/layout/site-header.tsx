import { Logo } from "@/components/brand/logo";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { AVAILABLE_YEARS, contentPagePath } from "@/domain";
import { CalendarDays } from "lucide-react";
import Link from "next/link";

const latestYear = Math.max(...AVAILABLE_YEARS);

/** Compact header: brand on the left, the data year (a link to its holidays) on the right. */
export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="Puentes CR, inicio" className="rounded-md">
          <Logo />
        </Link>
        <Link
          href={contentPagePath({ kind: "holidays", year: latestYear })}
          className="rounded-pill decoration-primary underline-offset-4 hover:underline"
        >
          <Chip tone="brand" icon={CalendarDays}>
            Feriados {latestYear}
          </Chip>
        </Link>
      </Container>
    </header>
  );
}
