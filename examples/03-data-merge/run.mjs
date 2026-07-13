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
 * NODE PATH: this example uses the WASM binding directly
 * (transformWithData — wasm's transform_with_data), not the CLI. See
 * order.inky's header comment and this repo's README "Node exception" for
 * why the shared layout is dropped here (the WASM binding has no
 * filesystem access, so it can't resolve <layout src="...">) and why none
 * of this example's required markers depend on it.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { transformWithData } from "../../lib/wasm.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("03-data-merge");

const source = fs.readFileSync(path.join(__dirname, "order.inky"), "utf-8");
const data = JSON.parse(fs.readFileSync(path.join(__dirname, "data.json"), "utf-8"));

// transformWithData turns on MiniJinja merging; a plain transform() would
// leave {{ }} / {% %} untouched (useful when an ESP does its own merging).
const html = transformWithData(source, data);

fs.writeFileSync(path.join(dist, "order.html"), html);

console.log(`order.html: ${Buffer.byteLength(html)} bytes`);
