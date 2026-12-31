/**
 * 01 — quickstart
 *
 * The smallest possible thing Inky does: turn responsive-grid markup
 * (<container>, <row>, <column>, <button>, ...) into the table-based HTML
 * email clients actually render. One call, no layout, no theme, no data.
 *
 * transform() comes from the npm package `@foundation/inky`. The package
 * runs the Inky engine in process, as WebAssembly.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { transform } from "@foundation/inky";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("01-quickstart");

// The whole template: a shipping-notice snippet with one button component.
const source = fs.readFileSync(path.join(__dirname, "template.inky"), "utf-8");

// transform() is the bare component-to-table conversion — no layout
// resolution, no SCSS, no data merge. It's the one call this example uses.
const html = transform(source);

fs.writeFileSync(path.join(dist, "output.html"), html);

// The <button> component alone expands into several lines of nested table
// markup (bulletproof <table class="button">), so the transformed output
// is noticeably larger than the source even for a tiny template.
console.log(`template.inky: ${Buffer.byteLength(source)} bytes`);
console.log(`output.html:   ${Buffer.byteLength(html)} bytes`);
