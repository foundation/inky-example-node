/**
 * Shared bootstrap for every example's run.mjs.
 *
 * Provides inkyExample(), a tiny helper that gives each example a clean
 * output directory under dist/ — the same shape as the PHP suite's
 * bootstrap.php / inky_example().
 *
 * Runtime note — this port's own "Task 1" (see SUITE.md "Porting notes for
 * Stage C" #2, and "Runtime requirements" in the same file for the PHP
 * original this mirrors):
 *
 * (a) Does the local path-dependency mechanism break the binding's lookup?
 *     By default this repo has no local path dependency. Inky is the npm
 *     package `@foundation/inky`, a normal dependency in package.json, and
 *     every example imports it by that name. To run against a local Inky
 *     checkout, `npm install --no-save ../inky/bindings/node` puts a link
 *     to the checkout at node_modules/@foundation/inky (see the README).
 *     Node follows the link, and the package reads its engine file
 *     inky_bg.wasm from its own folder, so the engine of the checkout
 *     loads. No example changes.
 * (b) Does npm's default dependency-resolution policy need an equivalent
 *     to Composer's `minimum-stability: dev` / `prefer-stable: true`? Yes,
 *     a small one. Inky 2 is in beta, and npm's `latest` tag is an older
 *     beta than the `beta` tag. A plain `npm install @foundation/inky`
 *     gives that older one. So package.json names the exact version, and
 *     package-lock.json keeps it.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.dirname(fileURLToPath(import.meta.url));

/**
 * Return the dist output directory for an example, creating it if needed.
 *
 * Every run.mjs starts with:
 *   import { inkyExample } from "../../bootstrap.mjs";
 *   const dist = inkyExample("01-quickstart");
 */
export function inkyExample(name) {
  const dir = path.join(ROOT, "dist", name);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
