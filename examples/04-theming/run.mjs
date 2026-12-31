/**
 * 04 — theming
 *
 * The exact same template, built twice with a different linked SCSS
 * theme each time. promo.inky links "../../shared/themes/__THEME__.scss"
 * — a placeholder, not real Inky syntax — swapped before each build so the
 * two outputs differ only in theme.
 *
 * The substituted source only exists in memory. That is fine for build():
 * it takes the template as a string, and `basePath` (this example's own
 * directory) resolves the same "../../shared/..." paths as passing __DIR__
 * to Inky::build() in the PHP original.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "@foundation/inky";
import { inkyExample } from "../../bootstrap.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("04-theming");

const template = fs.readFileSync(path.join(__dirname, "promo.inky"), "utf-8");

for (const theme of ["northwind", "midnight"]) {
  const source = template.replaceAll("__THEME__", theme);
  const { html } = build(source, { basePath: __dirname });
  const outFile = path.join(dist, `promo-${theme}.html`);
  fs.writeFileSync(outFile, html);
  console.log(`${path.basename(outFile)}: ${Buffer.byteLength(html)} bytes`);
}
