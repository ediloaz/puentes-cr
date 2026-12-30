import { afterEach, describe, expect, test } from "vitest";
import {
  PENDING_CONFIG_ATTRIBUTE,
  PENDING_CONFIG_SCRIPT,
} from "./pending-config";

function runAt(search: string) {
  window.history.replaceState(null, "", `/${search}`);
  new Function(PENDING_CONFIG_SCRIPT)();
  return document.documentElement.hasAttribute(PENDING_CONFIG_ATTRIBUTE);
}

afterEach(() => {
  document.documentElement.removeAttribute(PENDING_CONFIG_ATTRIBUTE);
  window.history.replaceState(null, "", "/");
});

describe("pending configuration script", () => {
  test.each(["?dias=1&mes=8", "?anio=2027", "?jornada=ls", "?sin=navidad"])(
    "marks the page when the address carries %s",
    (search) => {
      expect(runAt(search)).toBe(true);
    },
  );

  test.each(["", "?utm_source=news", "?ref=dias"])(
    "leaves the page alone for '%s'",
    (search) => {
      expect(runAt(search)).toBe(false);
    },
  );
});
