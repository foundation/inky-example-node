/**
 * 05 — plain-text
 *
 * Every transactional/marketing email should ship with a plain-text
 * alternative for clients that prefer it (and for spam filters that
 * penalize HTML-only mail). The `plain_text` option asks build() to derive
 * one from the same source, alongside the HTML.
 *
 * digest.inky is byte-identical to the PHP reference.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "@foundation/inky";
import { inkyExample } from "../../bootstrap.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("05-plain-text");

const source = fs.readFileSync(path.join(__dirname, "digest.inky"), "utf-8");

// basePath (this file's own directory, examples/05-plain-text/) anchors
// digest.inky's <layout src="../../shared/layout.html">.
const { html, text, warnings } = build(source, { basePath: __dirname, plain_text: true });

fs.writeFileSync(path.join(dist, "digest.html"), html);
fs.writeFileSync(path.join(dist, "digest.txt"), text);

for (const warning of warnings) {
  console.error(`warning: ${warning}`);
}

// With plain_text enabled, `text` holds the derived plain-text version —
// the same content, tags and styling stripped, ready to be the text/plain
// part of a multipart email (see send.mjs in the repo root).
console.log(`digest.html: ${Buffer.byteLength(html)} bytes`);
console.log(`digest.txt:  ${Buffer.byteLength(text)} bytes`);
