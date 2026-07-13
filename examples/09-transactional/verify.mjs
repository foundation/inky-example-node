// Smoke test for 09-transactional. See SUITE.md "09 — transactional
// (capstone)" for the required markers this checks. Runs run.mjs TWICE as
// a subprocess (mirroring the 06-validate-gate pattern) so the second
// invocation observes a warm EmailRenderer cache, even on a clean checkout
// where the first-ever invocation (here or from run-all.mjs) was a miss.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { inkyExample } from "../../bootstrap.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("09-transactional");
let failures = 0;

// EmailRenderer.render()'s cache-hit path returns { warnings: [] }
// unconditionally (see lib/email-renderer.mjs) — it never re-runs the CLI
// build on a hit, so it has no warnings to report, not because the
// template is actually warning-clean. Asserting "zero warnings" against a
// run that's all cache hits would therefore pass even if the templates
// were full of warnings, as long as a prior run had ever cached them. So:
// clear the cache first, run once COLD and assert zero warnings from THAT
// run (the only run that actually asks the CLI to build), then run again
// and confirm the second run is all cache hits.
const cacheDir = path.join(__dirname, "cache");
if (fs.existsSync(cacheDir)) {
  for (const f of fs.readdirSync(cacheDir)) {
    if (f.endsWith(".json")) fs.rmSync(path.join(cacheDir, f), { force: true });
  }
}

function runCapstone() {
  const result = spawnSync(process.execPath, [path.join(__dirname, "run.mjs")], { encoding: "utf-8" });
  return [result.status, `${result.stdout}${result.stderr}`];
}

const [firstExit, firstOutput] = runCapstone();
const [secondExit, secondOutput] = runCapstone();

if (firstExit !== 0 || secondExit !== 0) {
  console.error(`09-transactional: run.mjs exited non-zero (first=${firstExit}, second=${secondExit})\n${secondOutput}`);
  failures++;
}

const hitCount = (secondOutput.match(/hit \(served from cache\)/g) || []).length;
if (hitCount !== 3) {
  console.error(`09-transactional: expected 3 cache hits on the second run.mjs invocation, found ${hitCount}\n${secondOutput}`);
  failures++;
}

// Checked against the FIRST (cold) run's output, not the second (warm) run
// — a warm run always reports zero warnings regardless of template health
// (see the comment above), so it can't tell us anything about whether the
// templates are actually warning-clean.
const totalWarningsMatch = /total warnings:\s*(\d+)/.exec(firstOutput);
if (!totalWarningsMatch || Number(totalWarningsMatch[1]) !== 0) {
  console.error(`09-transactional: expected zero warnings across all three templates on the cold run, output:\n${firstOutput}`);
  failures++;
}

// Six output files: three emails, each .html + .txt.
for (const name of ["welcome", "receipt", "password-reset"]) {
  for (const ext of ["html", "txt"]) {
    const p = path.join(dist, `${name}.${ext}`);
    if (!fs.existsSync(p)) {
      console.error(`09-transactional: missing ${p}`);
      failures++;
    }
  }
}

// Receipt totals row: a "$"-amount inside the totals row specifically.
const receiptHtmlPath = path.join(dist, "receipt.html");
const receiptHtml = fs.existsSync(receiptHtmlPath) ? fs.readFileSync(receiptHtmlPath, "utf-8") : "";
const totalsRowMatch = /<tr class="totals-row"[^>]*>[\s\S]*?<\/tr>/.exec(receiptHtml);
if (!totalsRowMatch || !/\$[0-9]/.test(totalsRowMatch[0])) {
  console.error('09-transactional: expected a $-amount inside <tr class="totals-row">...</tr> in receipt.html');
  failures++;
}

if (failures > 0) process.exit(1);

console.log("09-transactional: ok");
