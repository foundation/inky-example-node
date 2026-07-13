// Smoke test for 04-theming. See SUITE.md "04 — theming" for the required
// markers this checks.
import fs from "node:fs";
import path from "node:path";
import { inkyExample } from "../../bootstrap.mjs";

const dist = inkyExample("04-theming");
const northwindPath = path.join(dist, "promo-northwind.html");
const midnightPath = path.join(dist, "promo-midnight.html");

if (!fs.existsSync(northwindPath) || !fs.existsSync(midnightPath)) {
  console.error("04-theming: missing promo-northwind.html and/or promo-midnight.html — run examples/04-theming/run.mjs first");
  process.exit(1);
}

const northwind = fs.readFileSync(northwindPath, "utf-8");
const midnight = fs.readFileSync(midnightPath, "utf-8");
let failures = 0;

if (!northwind.includes("#6f4e37")) {
  console.error("04-theming: expected the northwind theme color #6f4e37 in promo-northwind.html");
  failures++;
}

if (!midnight.includes("#4a6cf7")) {
  console.error("04-theming: expected the midnight theme color #4a6cf7 in promo-midnight.html");
  failures++;
}

if (northwind === midnight) {
  console.error("04-theming: promo-northwind.html and promo-midnight.html are byte-identical — the theme swap did not take effect");
  failures++;
}

if (failures > 0) process.exit(1);

console.log("04-theming: ok");
