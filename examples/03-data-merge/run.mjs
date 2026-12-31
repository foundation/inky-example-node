/**
 * 03 — data-merge
 *
 * Merging JSON data into a template: plain variables ({{ customer.name }}),
 * a conditional ({% if gift %}), and a loop over line items. The loop
 * lives inside a real HTML <table>, so it's wrapped in <raw> — see the
 * comment in order.inky for why that's defense-in-depth here, not
 * load-bearing (contrast with 10-twig-cms, where the same tag IS
 * load-bearing).
 *
 * The `data` option of build() takes the data as a plain object. order.inky
 * and data.json are byte-identical to the PHP reference.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "@foundation/inky";
import { inkyExample } from "../../bootstrap.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("03-data-merge");

const source = fs.readFileSync(path.join(__dirname, "order.inky"), "utf-8");
const data = JSON.parse(fs.readFileSync(path.join(__dirname, "data.json"), "utf-8"));

// basePath (this file's own directory, examples/03-data-merge/) anchors
// order.inky's <layout src="../../shared/layout.html">.
//
// `data` turns on the merge. Without the option, {{ }} / {% %} pass through
// untouched (useful when an ESP does its own merging). An empty object
// counts as data. Inky escapes every value that it fills in.
const { html, warnings } = build(source, { basePath: __dirname, data });

fs.writeFileSync(path.join(dist, "order.html"), html);

for (const warning of warnings) {
  console.error(`warning: ${warning}`);
}

console.log(`order.html: ${Buffer.byteLength(html)} bytes`);
