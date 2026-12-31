/**
 * 08 — outlook-hybrid
 *
 * Building specifically for Outlook desktop: `hybrid` switches column
 * layout from nested tables to div-based columns wrapped in MSO ghost
 * tables (Outlook needs the table for layout; every other client gets
 * lighter div markup), and `bulletproof_buttons` renders every <button>
 * as VML (<v:roundrect>) inside an MSO conditional, falling back to a
 * normal table-based button everywhere else. launch.inky also uses
 * <outlook>/<not-outlook> directly for a banner that needs genuinely
 * different markup per client — see the comment in that file for how the
 * MSO conditional-comment pair works.
 *
 * Both are options of build() in the npm package `@foundation/inky`. The
 * same call reads the shared layout and the linked SCSS theme from
 * `basePath`.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "@foundation/inky";
import { inkyExample } from "../../bootstrap.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("08-outlook-hybrid");

const source = fs.readFileSync(path.join(__dirname, "launch.inky"), "utf-8");

const { html, warnings } = build(source, {
  basePath: __dirname,
  hybrid: true,
  bulletproof_buttons: true,
});

fs.writeFileSync(path.join(dist, "launch.html"), html);

for (const warning of warnings) {
  console.error(`warning: ${warning}`);
}

// Both markers below prove Outlook-specific output actually landed: the
// bulletproof button's VML shape, and at least one MSO conditional comment
// (hybrid columns and the explicit <outlook>/<not-outlook> pair both emit
// these).
const msoCount = countOccurrences(html, "[if mso]") + countOccurrences(html, "[if !mso]");
const endifCount = countOccurrences(html, "[endif]");

function countOccurrences(haystack, needle) {
  return haystack.split(needle).length - 1;
}

console.log(`launch.html: ${Buffer.byteLength(html)} bytes`);
console.log(`MSO conditional opens: ${msoCount}, closes: ${endifCount}`);
console.log(`v:roundrect present: ${html.includes("v:roundrect") ? "yes" : "no"}`);
