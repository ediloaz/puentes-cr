import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Vitest runs without globals, so Testing Library does not clean up by itself.
afterEach(cleanup);

// Fails loudly if the time zone requested by `test:tz` was silently ignored.
const expected = process.env.EXPECTED_TZ;

if (expected) {
  const applied = new Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (applied !== expected) {
    throw new Error(`Expected time zone ${expected}, got ${applied}`);
  }
}
