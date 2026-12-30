import localFont from "next/font/local";

// Self-hosted variable fonts (latin subset, `wght` axis), so the build needs
// no network. Licenses (SIL OFL 1.1) live next to the files.

/** Display face: headings and large numbers. */
export const fraunces = localFont({
  src: "../assets/fonts/fraunces-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-fraunces",
  adjustFontFallback: "Times New Roman",
});

/** Text face: interface and body copy. */
export const jakarta = localFont({
  src: "../assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  variable: "--font-jakarta",
  adjustFontFallback: "Arial",
});
