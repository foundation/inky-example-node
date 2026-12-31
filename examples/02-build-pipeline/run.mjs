/**
 * 02 — build-pipeline
 *
 * The full pipeline in one call: a shared brand <layout> (which itself
 * pulls in the shared header and footer <include>s), a linked SCSS theme,
 * and CSS inlining — everything transform() alone doesn't do.
 *
 * build() of the npm package `@foundation/inky` does all of it in process.
 * It takes the template as a string and reads the layout, the includes and
 * the theme from `basePath`. The template and shared fixtures are identical
 * to the PHP reference.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "@foundation/inky";
import { inkyExample } from "../../bootstrap.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("02-build-pipeline");

const source = fs.readFileSync(path.join(__dirname, "email.inky"), "utf-8");

// basePath (this file's own directory, examples/02-build-pipeline/) anchors
// every relative <layout>/<include>/<link> path in the template AND in
// anything it includes — see SUITE.md "Runtime requirements". Give it as an
// absolute path. A relative one starts at the folder where the process
// started.
const { html, warnings } = build(source, { basePath: __dirname });

fs.writeFileSync(path.join(dist, "email.html"), html);

for (const warning of warnings) {
  console.error(`warning: ${warning}`);
}

console.log(`email.html: ${Buffer.byteLength(html)} bytes`);
