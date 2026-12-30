import { cx } from "@/components/ui/cx";

/**
 * Decorative strip: volcano and hills over the Pacific. Stretches to any width
 * and is hidden from assistive technology.
 */
export function Coastline({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden
      focusable="false"
      className={cx("block h-16 w-full sm:h-24", className)}
    >
      <path
        fill="var(--color-scene-far)"
        d="M0 92 140 60l90 18 150-46 70 12 60-30 64 34 120 26 150-50 110 32 120-14 130 34 130-20 106 18v46H0z"
      />
      <path
        fill="var(--color-scene-near)"
        d="M0 100c120-22 220-26 330-10s210 4 320-14 230-8 340 10 200 2 280-12 120-6 170 4v42H0z"
      />
      <path
        fill="var(--color-scene-sea)"
        d="M0 106c90-8 170-8 250 0s170 8 260 0 170-8 260 0 170 8 260 0 170-8 250 0 110 6 160 2v12H0z"
      />
      <path
        fill="none"
        stroke="var(--color-scene-foam)"
        strokeWidth="2"
        strokeLinecap="round"
        d="M60 111c30-4 60-4 90 0M420 112c30-4 60-4 90 0M820 111c30-4 60-4 90 0M1220 112c30-4 60-4 90 0"
      />
      <path
        fill="var(--color-sunken)"
        d="M0 116c120-5 240-5 360 0s240 5 360 0 240-5 360 0 240 5 360 0v4H0z"
      />
    </svg>
  );
}
