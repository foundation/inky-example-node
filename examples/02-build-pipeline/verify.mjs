// Smoke test for 02-build-pipeline. See SUITE.md "02 — build-pipeline" for
// the required markers this checks.
import fs from "node:fs";
import path from "node:path";
import { inkyExample } from "../../bootstrap.mjs";

const dist = inkyExample("02-build-pipeline");
const file = path.join(dist, "email.html");

if (!fs.existsSync(file)) {
  console.error(`02-build-pipeline: missing ${file} — run examples/02-build-pipeline/run.mjs first`);
  process.exit(1);
}

const html = fs.readFileSync(file, "utf-8");
let failures = 0;

if (!html.includes("<html")) {
  console.error("02-build-pipeline: expected <html — the shared layout was not applied");
  failures++;
}

if (!html.includes("Northwind Coffee")) {
  console.error('02-build-pipeline: expected the shared header include\'s wordmark text ("Northwind Coffee")');
  failures++;
}

if (!html.includes("#6f4e37")) {
  console.error("02-build-pipeline: expected the compiled northwind theme color #6f4e37 (linked SCSS was not compiled in)");
  failures++;
}

if (failures > 0) process.exit(1);

console.log("02-build-pipeline: ok");
