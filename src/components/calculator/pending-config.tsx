import { CONFIG_PARAMS } from "@/domain";

/**
 * Set on `<html>` while the prerendered default stands in for a
 * configuration that comes in the URL. The calculator removes it once the
 * configured one is on screen.
 */
export const PENDING_CONFIG_ATTRIBUTE = "data-config-pending";

/** Inline, so it runs before the calculator is parsed and painted. */
export const PENDING_CONFIG_SCRIPT = `try{var p=new URLSearchParams(location.search);if(${JSON.stringify(
  Object.values(CONFIG_PARAMS),
)}.some(function(k){return p.has(k)}))document.documentElement.setAttribute(${JSON.stringify(
  PENDING_CONFIG_ATTRIBUTE,
)},"")}catch(e){}`;

/**
 * Dims the static default result when the address carries calculator
 * parameters, until hydration shows the configured one. Without JavaScript
 * it never runs and the content reads as is.
 */
export function PendingConfigScript() {
  return <script dangerouslySetInnerHTML={{ __html: PENDING_CONFIG_SCRIPT }} />;
}
