// Smoke test for 08-outlook-hybrid. See SUITE.md "08 — outlook-hybrid" for
// the required markers this checks.
import fs from "node:fs";
import path from "node:path";
import { inkyExample } from "../../bootstrap.mjs";

const dist = inkyExample("08-outlook-hybrid");
const file = path.join(dist, "launch.html");

if (!fs.existsSync(file)) {
  console.error(`08-outlook-hybrid: missing ${file} — run examples/08-outlook-hybrid/run.mjs first`);
  process.exit(1);
}

const html = fs.readFileSync(file, "utf-8");
let failures = 0;

function countOccurrences(haystack, needle) {
  return haystack.split(needle).length - 1;
}

if (!html.includes("<!--[if mso]>")) {
  console.error("08-outlook-hybrid: expected '<!--[if mso]>' in output");
  failures++;
}

if (!html.includes("v:roundrect")) {
  console.error("08-outlook-hybrid: expected 'v:roundrect' (bulletproof button VML) in output");
  failures++;
}

// Every MSO conditional open ("[if mso]" or "[if !mso]") must have a
// matching "[endif]" close.
const opens = countOccurrences(html, "[if mso]") + countOccurrences(html, "[if !mso]");
const closes = countOccurrences(html, "[endif]");
if (opens === 0) {
  console.error("08-outlook-hybrid: found no MSO conditional opens at all");
  failures++;
} else if (opens !== closes) {
  console.error(`08-outlook-hybrid: unbalanced MSO conditionals — ${opens} opens vs ${closes} closes`);
  failures++;
}

if (failures > 0) process.exit(1);

console.log("08-outlook-hybrid: ok");
