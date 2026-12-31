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
 * Both calls come from the npm package `@foundation/inky`:
 * migrateWithDetails() for the rewrite, then build() to prove that the
 * migrated template still builds. legacy-v1.inky has no
 * <layout>/<include>/<link> of its own, so this build() needs no
 * `basePath`.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build, migrateWithDetails } from "@foundation/inky";
import { inkyExample } from "../../bootstrap.mjs";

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
const { html: built } = build(result.html);
fs.writeFileSync(path.join(dist, "email.html"), built);

console.log(`\nmigrated.inky: ${Buffer.byteLength(result.html)} bytes`);
console.log(`email.html:    ${Buffer.byteLength(built)} bytes`);
