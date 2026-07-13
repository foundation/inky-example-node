/**
 * 07 — migrate
 *
 * Upgrading a v1 Inky template to v2 syntax: <columns large="6"> becomes
 * <column lg="6">, <h-line> becomes <divider>, <spacer size="..."> becomes
 * <spacer height="...">, class-based button/menu modifiers become
 * attributes, and <center><menu>...</menu></center> becomes
 * <menu align="center">. migrateWithDetails() returns both the rewritten
 * HTML and a human-readable list of what changed.
 *
 * NODE PATH: this example uses the WASM binding directly end to end
 * (migrateWithDetails() + transformInline()) — legacy-v1.inky (and its
 * migrated v2 form) has no <layout>/<include>/<link> of its own, so
 * proving "the migrated template still builds cleanly" needs no
 * filesystem access and doesn't require the CLI. transformInline() (bare
 * component transform + CSS inlining, no layout/SCSS resolution) is the
 * closest WASM-only equivalent to the PHP original's full `build()` call
 * for a template shaped like this one.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { migrateWithDetails, transformInline } from "../../lib/wasm.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("07-migrate");

const legacy = fs.readFileSync(path.join(__dirname, "legacy-v1.inky"), "utf-8");

const result = migrateWithDetails(legacy);

console.log(`Changes (${result.changes.length}):`);
for (const change of result.changes) {
  console.log(`  - ${change}`);
}

// Write the migrated v2 template to disk — this is what you'd commit in
// place of the old file after reviewing the change list above.
fs.writeFileSync(path.join(dist, "migrated.inky"), result.html);

// Prove the migrated template still builds cleanly end to end.
const built = transformInline(result.html);
fs.writeFileSync(path.join(dist, "email.html"), built);

console.log(`\nmigrated.inky: ${Buffer.byteLength(result.html)} bytes`);
console.log(`email.html:    ${Buffer.byteLength(built)} bytes`);
