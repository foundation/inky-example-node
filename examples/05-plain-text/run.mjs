/**
 * 05 — plain-text
 *
 * Every transactional/marketing email should ship with a plain-text
 * alternative for clients that prefer it (and for spam filters that
 * penalize HTML-only mail). toPlainText() derives one from the same
 * transformed HTML.
 *
 * NODE PATH: this example uses the WASM binding directly (transform() +
 * toPlainText()), not the CLI. See digest.inky's header comment and this
 * repo's README "Node exception" for why the shared layout is dropped here
 * and why none of this example's required markers depend on it.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { transform, toPlainText } from "../../lib/wasm.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("05-plain-text");

const source = fs.readFileSync(path.join(__dirname, "digest.inky"), "utf-8");

const html = transform(source);
// toPlainText derives the text/plain alternative — same content, tags and
// styling stripped — ready to be the text part of a multipart email (see
// send.js in the repo root).
const text = toPlainText(html);

fs.writeFileSync(path.join(dist, "digest.html"), html);
fs.writeFileSync(path.join(dist, "digest.txt"), text);

console.log(`digest.html: ${Buffer.byteLength(html)} bytes`);
console.log(`digest.txt:  ${Buffer.byteLength(text)} bytes`);
