"use client";

import { configHref, parseConfigParams, type CalculatorConfig } from "@/domain";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Calculator } from "./calculator";

/**
 * The calculator, configured from the query string and keeping it in sync.
 *
 * The parameters are read on the client only, so the page stays static: the
 * prerendered HTML is the fallback, the calculator with the default
 * configuration, and the configured one replaces it on hydration.
 */
export function UrlCalculator() {
  return (
    <Suspense fallback={<Calculator />}>
      <CalculatorFromUrl />
    </Suspense>
  );
}

function CalculatorFromUrl() {
  const searchParams = useSearchParams();
  // Read once: afterwards the calculator owns the state and writes the URL.
  const [initialConfig] = useState(() => parseConfigParams(searchParams));
  return (
    <Calculator initialConfig={initialConfig} onConfigChange={replaceUrl} />
  );
}

/** Mirrors the configuration in the address without reloading or adding history. */
function replaceUrl(config: CalculatorConfig) {
  const { pathname, hash } = window.location;
  window.history.replaceState(null, "", configHref(config, pathname) + hash);
}
