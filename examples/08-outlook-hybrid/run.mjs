/**
 * 08 — outlook-hybrid
 *
 * Building specifically for Outlook desktop: `--hybrid` switches column
 * layout from nested tables to div-based columns wrapped in MSO ghost
 * tables (Outlook needs the table for layout; every other client gets
 * lighter div markup), and `--bulletproof-buttons` renders every <button>
 * as VML (<v:roundrect>) inside an MSO conditional, falling back to a
 * normal table-based button everywhere else. launch.inky also uses
 * <outlook>/<not-outlook> directly for a banner that needs genuinely
 * different markup per client — see the comment in that file for how the
 * MSO conditional-comment pair works.
 *
 * NODE EXCEPTION: shells out to the `inky` CLI. Two independent reasons,
 * not just one: (1) launch.inky uses the shared layout + linked SCSS
 * theme, which the WASM binding can't resolve at all (no filesystem
 * access); and (2) even setting that aside, the WASM binding's
 * transformHybrid() has no bulletproof-buttons switch of its own (see
 * bindings/node/inky.d.ts — transform_hybrid(html) takes no such
 * parameter), so this example couldn't be done over WASM even for a
 * layout-free template. Both are resolved the same way: `inky build
 * --hybrid --bulletproof-buttons`.
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { buildFile } from "../../lib/cli.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("08-outlook-hybrid");

const input = path.join(__dirname, "launch.inky");
const output = path.join(dist, "launch.html");

const { html, warnings } = buildFile(input, { output, hybrid: true, bulletproofButtons: true });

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
