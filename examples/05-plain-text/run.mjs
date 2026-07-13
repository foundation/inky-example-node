/**
 * 05 — plain-text
 *
 * Every transactional/marketing email should ship with a plain-text
 * alternative for clients that prefer it (and for spam filters that
 * penalize HTML-only mail). The CLI's --plain-text flag asks `inky build`
 * to derive one from the same source, alongside the HTML.
 *
 * NODE EXCEPTION: digest.inky wraps its content in the same shared brand
 * <layout src="../../shared/layout.html"> the PHP reference uses, which
 * requires filesystem resolution the WASM binding doesn't have (see this
 * repo's README "Node exception"). This example shells out to the `inky`
 * CLI (`inky build --plain-text`) as a subprocess instead — see
 * lib/cli.mjs. digest.inky is byte-identical to the PHP reference; only
 * the driver differs.
 *
 * NOTE: --plain-text only writes a sibling .txt file when the input is a
 * real file with -o set (see lib/cli.mjs's buildFile doc comment) —
 * exactly what this example does.
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { buildFile } from "../../lib/cli.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("05-plain-text");

// base_path (this file's own directory, examples/05-plain-text/) anchors
// digest.inky's <layout src="../../shared/layout.html">.
const input = path.join(__dirname, "digest.inky");
const output = path.join(dist, "digest.html");

const { html, text, warnings } = buildFile(input, { output, plainText: true });

for (const warning of warnings) {
  console.error(`warning: ${warning}`);
}

// With plain_text enabled, `text` holds the derived plain-text version —
// the same content, tags and styling stripped, ready to be the text/plain
// part of a multipart email (see send.mjs in the repo root).
console.log(`digest.html: ${Buffer.byteLength(html)} bytes`);
console.log(`digest.txt:  ${Buffer.byteLength(text)} bytes`);
