import { cx } from "@/components/ui/cx";

/** Small decorative beach (sun, palm, waves) for empty states. */
export function BeachScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 100"
      aria-hidden
      focusable="false"
      className={cx("h-auto w-40", className)}
    >
      <circle cx="112" cy="34" r="18" fill="var(--color-sun-soft)" />
      <circle cx="112" cy="34" r="11" fill="var(--color-sun)" />
      <path
        fill="var(--color-scene-sky)"
        d="M14 78c22-6 40-6 62-2s46 6 70 0v24H14z"
      />
      <path
        fill="var(--color-scene-sea)"
        d="M8 84c20-5 38-5 56 0s38 5 56 0 26-4 32-2v18H8z"
      />
      <path
        fill="none"
        stroke="var(--color-scene-foam)"
        strokeWidth="2.5"
        strokeLinecap="round"
        d="M24 92c10-3 20-3 30 0M88 94c10-3 20-3 30 0"
      />
      <path
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth="3"
        strokeLinecap="round"
        d="M50 80c0-16 2-30 8-42"
      />
      <path
        fill="var(--color-scene-near)"
        d="M58 38c-8-8-22-8-30-2 10-1 18 1 30 2zm0 0c2-11 12-18 24-18-9 5-15 10-24 18zm0 0c10-4 22-1 28 8-10-5-18-6-28-8zm0 0c-9 1-18 8-20 18 6-8 12-13 20-18z"
      />
    </svg>
  );
}
