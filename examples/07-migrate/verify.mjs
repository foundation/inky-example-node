// Smoke test for 07-migrate. See SUITE.md "07 — migrate" for the required
// markers this checks.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { migrateWithDetails } from "../../lib/wasm.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("07-migrate");
const migratedPath = path.join(dist, "migrated.inky");
const builtPath = path.join(dist, "email.html");

if (!fs.existsSync(migratedPath) || !fs.existsSync(builtPath)) {
  console.error("07-migrate: missing dist output — run examples/07-migrate/run.mjs first");
  process.exit(1);
}

const migrated = fs.readFileSync(migratedPath, "utf-8");
const built = fs.readFileSync(builtPath, "utf-8");
let failures = 0;

if (!migrated.includes('lg="')) {
  console.error('07-migrate: expected lg=" in migrated output (large -> lg did not happen)');
  failures++;
}

if (migrated.includes('large="')) {
  console.error('07-migrate: found leftover large=" in migrated output');
  failures++;
}

// Re-run migrateWithDetails directly to check the reported change count
// (run.mjs only writes files; re-deriving here keeps this check honest
// without parsing run.mjs's stdout).
const legacy = fs.readFileSync(path.join(__dirname, "legacy-v1.inky"), "utf-8");
const result = migrateWithDetails(legacy);
if (result.changes.length < 5) {
  console.error(`07-migrate: expected at least 5 changes, got ${result.changes.length}`);
  failures++;
}

if (!built.includes("<table")) {
  console.error("07-migrate: expected <table in built output (migrated template did not build to table markup)");
  failures++;
}

if (failures > 0) process.exit(1);

console.log("07-migrate: ok");
