"use client";

import {
  configHref,
  parseConfigParams,
  serializeConfigParams,
  type CalculatorConfig,
  type ParamSource,
} from "@/domain";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Calculator } from "./calculator";
import { PENDING_CONFIG_ATTRIBUTE } from "./pending-config";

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

/** The configuration a query string stands for, as the calculator writes it. */
const queryOf = (params: ParamSource | null) =>
  serializeConfigParams(parseConfigParams(params));

function CalculatorFromUrl() {
  const searchParams = useSearchParams();
  const query = queryOf(searchParams);
  // The calculator owns the state and writes the URL. The router catches up
  // with `replaceState` a render later, so the URL alone cannot tell a change
  // of ours from a link: only a new query that differs from the
  // configuration held, such as `/?mes=3` followed inside the page, starts
  // the calculator over.
  const [seenQuery, setSeenQuery] = useState(query);
  const [heldQuery, setHeldQuery] = useState(query);
  const [generation, setGeneration] = useState(0);
  if (query !== seenQuery) {
    setSeenQuery(query);
    if (query !== heldQuery) {
      setHeldQuery(query);
      setGeneration(generation + 1);
    }
  }

  useEffect(() => {
    document.documentElement.removeAttribute(PENDING_CONFIG_ATTRIBUTE);
  }, []);

  const change = (config: CalculatorConfig) => {
    setHeldQuery(serializeConfigParams(config));
    replaceUrl(config);
  };

  return (
    <Calculator
      key={generation}
      initialConfig={parseConfigParams(searchParams)}
      onConfigChange={change}
    />
  );
}

/** Mirrors the configuration in the address without reloading or adding history. */
function replaceUrl(config: CalculatorConfig) {
  const { pathname, hash } = window.location;
  window.history.replaceState(null, "", configHref(config, pathname) + hash);
}
