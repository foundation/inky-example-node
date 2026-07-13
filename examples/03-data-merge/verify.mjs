// Smoke test for 03-data-merge. See SUITE.md "03 — data-merge" for the
// required markers this checks.
import fs from "node:fs";
import path from "node:path";
import { inkyExample } from "../../bootstrap.mjs";

const dist = inkyExample("03-data-merge");
const file = path.join(dist, "order.html");

if (!fs.existsSync(file)) {
  console.error(`03-data-merge: missing ${file} — run examples/03-data-merge/run.mjs first`);
  process.exit(1);
}

const html = fs.readFileSync(file, "utf-8");
let failures = 0;

if (!html.includes("NW-10482")) {
  console.error("03-data-merge: expected the order number NW-10482 (customer/order variables did not merge)");
  failures++;
}

const rowCount = (html.match(/<tr class="line-item"/g) || []).length;
if (rowCount !== 3) {
  console.error(`03-data-merge: expected exactly 3 line-item rows, found ${rowCount}`);
  failures++;
}

if (html.includes("{%")) {
  console.error("03-data-merge: found un-merged '{%' template syntax in output");
  failures++;
}

if (failures > 0) process.exit(1);

console.log("03-data-merge: ok");
