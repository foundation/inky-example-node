/**
 * Thin wrapper around the Inky WASM/Node binding (../inky/bindings/node).
 *
 * The binding ships as CommonJS (built by `wasm-pack build --target
 * nodejs`, see bindings/node/package.json and test.js), so it's pulled in
 * here via createRequire rather than an ESM import. Its own index.js only
 * re-exports a subset (transform, transformInline, migrate,
 * migrateWithDetails, validate, version); this file calls the underlying
 * inky.js/inky_wasm module directly so it can also reach
 * transform_with_config, transform_with_data, transform_hybrid, and
 * to_plain_text, which the binding DOES export (see
 * bindings/node/inky.d.ts) even though its own index.js wrapper doesn't
 * surface them yet. (No example in this suite currently exercises those
 * four directly — 03 and 05 now build through the CLI instead — but
 * they're kept here as thin, tested wrappers in case a future WASM-only
 * example needs them.)
 *
 * What's NOT here: `build`, `validate`-with-filesystem-includes, and
 * `migrate`-on-files. The WASM module cannot read files itself. Since Inky
 * 2.0.0-beta.13 the Node package's `build` gives it the files (from
 * `basePath` or `files`), but this port was written before that, which is
 * why examples 02, 03, 04, 05, 08, 09, and 10's builds shell out to the
 * `inky` CLI instead (see lib/cli.mjs and this repo's README "Node
 * exception").
 */

import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// This repo is checked out as a sibling of inky/ (../inky relative to this
// repo's root) — the same layout assumption SUITE.md documents for the PHP
// port's Composer path repository. lib/ is one level under the repo root,
// so the binding is two levels up from here.
const BINDING_PATH = path.resolve(__dirname, "../../inky/bindings/node/inky.js");

let wasm;
try {
  wasm = require(BINDING_PATH);
} catch (e) {
  throw new Error(
    `Inky WASM binding not found or failed to load at ${BINDING_PATH}.\n` +
      "Build it with (from the inky repo): cd bindings/node && wasm-pack build --target nodejs --out-dir . " +
      "— see that directory's own package.json and test.js for the exact recipe.\n" +
      e.message,
  );
}

/** Transform Inky HTML into email-safe table markup. */
export function transform(html, options = {}) {
  const columns = options.columns ?? 12;
  return columns === 12 ? wasm.transform(html) : wasm.transform_with_config(html, columns);
}

/** Transform with an explicit grid column count (bypasses the columns===12 default check above). */
export function transformWithConfig(html, columns) {
  return wasm.transform_with_config(html, columns);
}

/** Transform Inky HTML and inline CSS from <style> blocks. */
export function transformInline(html) {
  return wasm.transform_inline(html);
}

/**
 * Transform Inky HTML with MiniJinja data merge, then inline CSS.
 * `data` may be a plain object (JSON-stringified here) or a JSON string.
 * No filesystem access — <layout>/<include>/<link href="*.scss"> are not
 * resolved (see this module's header comment).
 */
export function transformWithData(html, data) {
  const json = typeof data === "string" ? data : JSON.stringify(data);
  return wasm.transform_with_data(html, json);
}

/** Transform using hybrid output mode (div + MSO ghost tables). */
export function transformHybrid(html) {
  return wasm.transform_hybrid(html);
}

/** Migrate v1 Inky syntax to v2. */
export function migrate(html) {
  return wasm.migrate(html);
}

/** Migrate v1 syntax and return { html, changes }. */
export function migrateWithDetails(html) {
  return JSON.parse(wasm.migrate_with_details(html));
}

/** Validate an Inky template; returns [{ severity, rule, message }]. */
export function validate(html, options = {}) {
  const columns = options.columns ?? 12;
  const json = columns === 12 ? wasm.validate(html) : wasm.validate_with_config(html, columns);
  return JSON.parse(json);
}

/** Convert HTML to plain text for multipart email. */
export function toPlainText(html) {
  return wasm.to_plain_text(html);
}

/** Get the Inky version. */
export function version() {
  return wasm.version();
}
