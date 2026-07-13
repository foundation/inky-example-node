// Smoke test for 01-quickstart. See SUITE.md "01 — quickstart" for the
// required markers this checks.
import fs from "node:fs";
import path from "node:path";
import { inkyExample } from "../../bootstrap.mjs";

const dist = inkyExample("01-quickstart");
const file = path.join(dist, "output.html");

if (!fs.existsSync(file)) {
  console.error(`01-quickstart: missing ${file} — run examples/01-quickstart/run.mjs first`);
  process.exit(1);
}

const html = fs.readFileSync(file, "utf-8");
let failures = 0;

if (!html.includes('class="button"')) {
  console.error('01-quickstart: expected class="button" in output (transform did not run the button component)');
  failures++;
}

if (html.includes("<button")) {
  console.error("01-quickstart: found a bare <button> tag — transform should have replaced it with table markup");
  failures++;
}

if (failures > 0) process.exit(1);

console.log("01-quickstart: ok");
