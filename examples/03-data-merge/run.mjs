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
 * NODE EXCEPTION: order.inky wraps its content in the same shared brand
 * <layout src="../../shared/layout.html"> the PHP reference uses, which
 * requires filesystem resolution the WASM binding doesn't have (see this
 * repo's README "Node exception"). This example shells out to the `inky`
 * CLI (`inky build --data`) as a subprocess instead — see lib/cli.mjs.
 * order.inky and data.json are byte-identical to the PHP reference; only
 * the driver differs.
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { buildFile } from "../../lib/cli.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("03-data-merge");

// base_path (this file's own directory, examples/03-data-merge/) anchors
// order.inky's <layout src="../../shared/layout.html"> — the CLI's
// single-file build derives base_path from the input file's own parent
// directory, exactly like passing __DIR__ to Inky::build() in PHP.
const input = path.join(__dirname, "order.inky");
const output = path.join(dist, "order.html");
const data = path.join(__dirname, "data.json");

// --data turns on MiniJinja merging; without it {{ }} / {% %} pass through
// untouched (useful when an ESP does its own merging).
const { html, warnings } = buildFile(input, { output, data });

for (const warning of warnings) {
  console.error(`warning: ${warning}`);
}

console.log(`order.html: ${Buffer.byteLength(html)} bytes`);
