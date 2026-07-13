/**
 * 09 — transactional (capstone)
 *
 * A realistic three-email transactional set for Northwind Coffee — welcome,
 * receipt, password reset — built with EmailRenderer (lib/email-renderer.mjs)
 * instead of raw CLI calls in this file. This is the shape a real app uses:
 * one shared theme, one template directory, JSON data per email, and a
 * build-shell cache so re-rendering the same email (e.g. a retried send)
 * skips redoing the work.
 *
 * NODE EXCEPTION: EmailRenderer wraps the `inky` CLI (see lib/cli.mjs and
 * this repo's README "Node exception") rather than an in-process build()
 * call — the WASM binding has no filesystem access, so it can't resolve
 * this tree's <layout>/<include>/<link>. The emails/ tree, data/, and the
 * cache/ convention are otherwise identical to the PHP reference.
 *
 * Run this file twice in a row to see the cache take effect on the second
 * pass — `npm run examples`/`verify` already does, via run-all.mjs and
 * verify.mjs respectively.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { EmailRenderer } from "../../lib/email-renderer.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("09-transactional");
const cacheDir = path.join(__dirname, "cache");

// This emails/ dir is the convention: what you'd point Total CMS (or any
// real CMS) at — one self-contained base_path, everything under it
// root-relative (layouts/, themes/, includes/ — see emails/layouts/main.html
// for the resolution rule), no traversal outside the tree at all. It's the
// same base_path EmailRenderer's templateDir doubles as for the CLI build;
// template filenames passed to render() below are therefore bare
// "....inky" names, relative to emails/ itself.
const renderer = new EmailRenderer(
  path.join(__dirname, "emails"),
  path.join(__dirname, "emails/themes/northwind.scss"),
  cacheDir,
);

const emails = [
  { name: "welcome", template: "welcome.inky", data: "data/welcome.json" },
  { name: "receipt", template: "receipt.inky", data: "data/receipt.json" },
  { name: "password-reset", template: "password-reset.inky", data: "data/password-reset.json" },
];

const summary = [];
let totalWarnings = 0;

function countCacheFiles() {
  if (!fs.existsSync(cacheDir)) return 0;
  return fs.readdirSync(cacheDir).filter((f) => f.endsWith(".json")).length;
}

for (const email of emails) {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, email.data), "utf-8"));

  // EmailRenderer doesn't report cache hit/miss directly, so detect it
  // from the outside: a cache HIT reads an existing file and writes
  // nothing new, so the cache directory's file count won't change.
  const before = countCacheFiles();
  const result = renderer.render(email.template, data);
  const after = countCacheFiles();
  const cacheStatus = after > before ? "miss (built + cached)" : "hit (served from cache)";

  fs.writeFileSync(path.join(dist, `${email.name}.html`), result.html);
  fs.writeFileSync(path.join(dist, `${email.name}.txt`), result.text);

  const warningCount = result.warnings.length;
  totalWarnings += warningCount;

  summary.push([email.name, Buffer.byteLength(result.html) + Buffer.byteLength(result.text), warningCount, cacheStatus]);
}

function pad(s, n) {
  return String(s).padEnd(n);
}

console.log(pad("Email", 18) + pad("Bytes", 10) + pad("Warnings", 10) + "Cache");
for (const [name, bytes, warnings, cacheStatus] of summary) {
  console.log(pad(name, 18) + pad(bytes, 10) + pad(warnings, 10) + cacheStatus);
}

console.log(`\ntotal warnings: ${totalWarnings}`);
