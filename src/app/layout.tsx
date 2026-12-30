import { AUTHOR_URL, SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { homeCopy, SITE_NAME } from "@/seo/pages";
import { SITE_URL } from "@/site";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fraunces, jakarta } from "./fonts";
import "./globals.css";

/** Search Console token, only if set. Verifying through DNS needs no code. */
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: homeCopy().description,
  applicationName: SITE_NAME,
  authors: [{ name: "ediloaz", url: AUTHOR_URL }],
  creator: "ediloaz",
  formatDetection: { telephone: false, email: false, address: false },
  ...(googleVerification
    ? { verification: { google: googleVerification } }
    : {}),
};

export const viewport: Viewport = {
  themeColor: "#fbf8f2",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    // The home page may mark `<html>` before hydration (pending-config).
    <html
      lang="es-CR"
      className={`${fraunces.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <a
          href="#contenido"
          className="sr-only rounded-md bg-surface font-semibold text-primary shadow-raised focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2"
        >
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
