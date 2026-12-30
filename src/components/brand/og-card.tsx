import { LogoMark } from "./logo";
import { OG_FONT_FAMILY, OG_TEXT_FONT_FAMILY } from "./og-fonts";

/** Literal colors: CSS variables do not reach the image renderer. */
const COLORS = {
  canvas: "#fbf8f2",
  ink: "#12302a",
  muted: "#4c5f58",
  primary: "#156b52",
  far: "#cfe5d9",
  near: "#a9d2bd",
  sea: "#bfe6e2",
} as const;

export const OG_SIZE = { width: 1200, height: 630 } as const;

/**
 * Social card rendered at build time: the brand, the page title and a quiet
 * coastline, in the faces of the site (`ogFonts`): the display face for the
 * brand and the title, the text face for the subtitle. Layout uses only
 * flexbox, the subset the renderer supports.
 */
export function OgCard({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        background: COLORS.canvas,
        padding: "64px 72px",
        fontFamily: OG_FONT_FAMILY,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <LogoMark size={72} />
        <div
          style={{
            display: "flex",
            fontSize: 44,
            fontWeight: 600,
            color: COLORS.ink,
          }}
        >
          Puentes&nbsp;
          <span style={{ color: COLORS.primary }}>CR</span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: 64,
          maxWidth: 960,
        }}
      >
        <div
          style={{
            fontSize: 72,
            fontWeight: 600,
            lineHeight: 1.08,
            color: COLORS.ink,
            letterSpacing: -1.5,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 24,
            fontFamily: OG_TEXT_FONT_FAMILY,
            fontSize: 32,
            fontWeight: 400,
            lineHeight: 1.3,
            color: COLORS.muted,
          }}
        >
          {subtitle}
        </div>
      </div>
      <svg
        width="1200"
        height="150"
        viewBox="0 0 1200 150"
        style={{ position: "absolute", left: 0, bottom: 0 }}
      >
        <path
          d="M0 70 C 160 20 300 30 430 62 S 700 110 860 58 S 1100 20 1200 46 V150 H0 Z"
          fill={COLORS.far}
        />
        <path
          d="M0 98 C 180 64 340 76 520 100 S 860 126 1020 92 S 1150 76 1200 84 V150 H0 Z"
          fill={COLORS.near}
        />
        <path
          d="M0 122 Q 75 110 150 122 T 300 122 T 450 122 T 600 122 T 750 122 T 900 122 T 1050 122 T 1200 122 V150 H0 Z"
          fill={COLORS.sea}
        />
      </svg>
    </div>
  );
}
