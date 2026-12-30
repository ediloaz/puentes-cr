// Runs the test suite once per time zone. Setting TZ from Node keeps it portable
// across shells, including the Windows ones that ignore inline `TZ=...`.
import { spawnSync } from "node:child_process";
import process from "node:process";

const TIME_ZONES = ["UTC", "America/Costa_Rica", "Pacific/Kiritimati"];

const failed = TIME_ZONES.filter((timeZone) => {
  process.stdout.write(`\n> TZ=${timeZone}\n`);
  const { status } = spawnSync(
    process.execPath,
    ["node_modules/vitest/vitest.mjs", "run"],
    {
      stdio: "inherit",
      env: { ...process.env, TZ: timeZone, EXPECTED_TZ: timeZone },
    },
  );
  return status !== 0;
});

if (failed.length > 0) {
  process.stderr.write(`\nTests failed in: ${failed.join(", ")}\n`);
  process.exitCode = 1;
}
