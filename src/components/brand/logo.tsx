import { cx } from "@/components/ui/cx";

/**
 * Brand colors are literal here (not CSS variables) because the same mark is
 * rasterized for the Apple touch icon, where CSS does not apply. They match
 * `--color-primary`, `--color-sun`, `--color-canvas` and the lagoon tint.
 */
export const LOGO_COLORS = {
  ground: "#156b52",
  sun: "#f5b841",
  bridge: "#fbf8f2",
  sea: "#7fd3cb",
} as const;

/** Shapes of the mark on a 32 × 32 grid: a bridge over the sea, under the sun. */
export const LOGO_PATHS = {
  arch: "M6 20.5C9 13.5 12.3 11 16 11s7 2.5 10 9.5",
  hangers: "M11 15.5v5M16 13v7.5M21 15.5v5",
  deck: "M4.5 20.5h23",
  sea: "M5.5 25.5q2.6-2 5.2 0t5.3 0 5.3 0 5.2 0",
} as const;

interface LogoMarkProps {
  className?: string;
  /** `false` fills the whole square (the OS rounds it, e.g. on iOS). */
  rounded?: boolean;
  size?: number;
}

export function LogoMark({ className, rounded = true, size }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      focusable="false"
      className={className}
    >
      <rect
        width="32"
        height="32"
        rx={rounded ? 8 : 0}
        fill={LOGO_COLORS.ground}
      />
      <circle cx="22.5" cy="9.5" r="3" fill={LOGO_COLORS.sun} />
      <path
        d={LOGO_PATHS.arch}
        fill="none"
        stroke={LOGO_COLORS.bridge}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d={LOGO_PATHS.hangers}
        fill="none"
        stroke={LOGO_COLORS.bridge}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d={LOGO_PATHS.deck}
        fill="none"
        stroke={LOGO_COLORS.bridge}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d={LOGO_PATHS.sea}
        fill="none"
        stroke={LOGO_COLORS.sea}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Mark + wordmark. The wordmark is live text, so it stays crisp and readable. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="size-8 shrink-0" />
      <span className="font-display text-xl leading-none font-semibold tracking-tight text-ink">
        Puentes <span className="text-primary">CR</span>
      </span>
    </span>
  );
}
