"use client";

import {
  configHref,
  DEFAULT_CONFIG,
  parseConfigParams,
  serializeConfigParams,
  type CalculatorConfig,
  type ParamSource,
} from "@/domain";
import { useSearchParams } from "next/navigation";
import {
  memo,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { Calculator } from "./calculator";
import { PENDING_CONFIG_ATTRIBUTE } from "./pending-config";

interface Held {
  /** Query of the configuration on screen; `null` until the URL is read. */
  query: string | null;
  /** Configuration the calculator mounts with. */
  config: CalculatorConfig;
  /** Bumped to start the calculator over with `config`. */
  generation: number;
}

/**
 * The calculator re-renders only from its own state: the island updating its
 * bookkeeping (hydrated, query read, own changes) leaves it alone.
 */
const StableCalculator = memo(Calculator);

const subscribeNever = () => () => {};

/** `false` while prerendering and hydrating, `true` right after. */
const useHydrated = () =>
  useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );

/**
 * The calculator, configured from the query string and keeping it in sync.
 *
 * The page stays static and the prerendered calculator, with the default
 * configuration, is hydrated as is: the query string is read only once
 * hydrated, and the calculator starts over with it when it means another
 * configuration.
 */
export function UrlCalculator() {
  const hydrated = useHydrated();
  const [held, setHeld] = useState<Held>({
    query: null,
    config: DEFAULT_CONFIG,
    generation: 0,
  });

  // The calculator owns the state and writes the URL. The router catches up
  // with `replaceState` a render later, so the URL alone cannot tell a change
  // of ours from a link: only a query that differs from the configuration
  // held, such as `/?mes=3` followed inside the page, starts it over.
  const follow = useCallback((params: ParamSource | null) => {
    const config = parseConfigParams(params);
    const query = serializeConfigParams(config);
    setHeld((current) => {
      if (query === current.query) return current;
      if (
        current.query === null &&
        query === serializeConfigParams(current.config)
      )
        return { ...current, query };
      return { query, config, generation: current.generation + 1 };
    });
  }, []);

  const read = held.query !== null;
  useEffect(() => {
    if (read)
      document.documentElement.removeAttribute(PENDING_CONFIG_ATTRIBUTE);
  }, [read]);

  const change = useCallback((config: CalculatorConfig) => {
    setHeld((current) => ({
      ...current,
      query: serializeConfigParams(config),
    }));
    replaceUrl(config);
  }, []);

  return (
    <>
      {hydrated ? <QueryWatcher onQuery={follow} /> : null}
      <StableCalculator
        key={held.generation}
        initialConfig={held.config}
        onConfigChange={change}
      />
    </>
  );
}

/**
 * Reports the query string, on mount and on every client navigation. Never
 * rendered on the server, so reading it does not turn the page dynamic nor
 * replace the prerendered calculator.
 */
function QueryWatcher({
  onQuery,
}: {
  onQuery: (params: ParamSource | null) => void;
}) {
  const searchParams = useSearchParams();
  const query = searchParams?.toString() ?? "";
  useEffect(() => {
    onQuery(new URLSearchParams(query));
  }, [onQuery, query]);
  return null;
}

/** Mirrors the configuration in the address without reloading or adding history. */
function replaceUrl(config: CalculatorConfig) {
  const { pathname, hash } = window.location;
  window.history.replaceState(null, "", configHref(config, pathname) + hash);
}
