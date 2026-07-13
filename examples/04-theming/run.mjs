/**
 * 04 — theming
 *
 * The exact same template, built twice with a different linked SCSS
 * theme each time. promo.inky links "../../shared/themes/__THEME__.scss"
 * — a placeholder, not real Inky syntax — swapped before each build so the
 * two outputs differ only in theme.
 *
 * NODE EXCEPTION: shells out to the `inky` CLI (see README "Node
 * exception"). Since the substituted source only exists in memory (never
 * written to promo.inky itself), this uses the CLI's stdin build mode with
 * `cwd` set to this example's own directory — base_path for a stdin build
 * is the process's current working directory (see
 * crates/inky-cli/src/main.rs cmd_build's stdin branch), which reproduces
 * the same "../../shared/..." resolution as passing __DIR__ to
 * Inky::build() in the PHP original.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { buildStdin } from "../../lib/cli.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("04-theming");

const template = fs.readFileSync(path.join(__dirname, "promo.inky"), "utf-8");

for (const theme of ["northwind", "midnight"]) {
  const source = template.replaceAll("__THEME__", theme);
  const { html } = buildStdin(source, {}, __dirname);
  const outFile = path.join(dist, `promo-${theme}.html`);
  fs.writeFileSync(outFile, html);
  console.log(`${path.basename(outFile)}: ${Buffer.byteLength(html)} bytes`);
}
