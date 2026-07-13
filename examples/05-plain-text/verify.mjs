// Smoke test for 05-plain-text. See SUITE.md "05 — plain-text" for the
// required markers this checks.
import fs from "node:fs";
import path from "node:path";
import { inkyExample } from "../../bootstrap.mjs";

const dist = inkyExample("05-plain-text");
const htmlPath = path.join(dist, "digest.html");
const txtPath = path.join(dist, "digest.txt");

if (!fs.existsSync(htmlPath) || !fs.existsSync(txtPath)) {
  console.error("05-plain-text: missing digest.html and/or digest.txt — run examples/05-plain-text/run.mjs first");
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, "utf-8");
const text = fs.readFileSync(txtPath, "utf-8");
let failures = 0;

// The plain-text renderer uppercases headings, so compare case-insensitively.
const headline = "This week at Northwind Coffee";
if (!html.includes(headline)) {
  console.error(`05-plain-text: expected the digest headline "${headline}" in digest.html`);
  failures++;
}
if (!text.toLowerCase().includes(headline.toLowerCase())) {
  console.error(`05-plain-text: expected the digest headline "${headline}" in digest.txt`);
  failures++;
}

if (text.includes("<")) {
  console.error("05-plain-text: found a '<' character in digest.txt — plain text should have no markup");
  failures++;
}

if (failures > 0) process.exit(1);

console.log("05-plain-text: ok");
