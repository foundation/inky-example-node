// Smoke test for 10-twig-cms. See SUITE.md "10 — twig-cms" for the
// required markers this checks.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { inkyExample } from "../../bootstrap.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("10-twig-cms");
let failures = 0;

const result = spawnSync(process.execPath, [path.join(__dirname, "run.mjs")], { encoding: "utf-8" });
const output = `${result.stdout}${result.stderr}`;

if (result.status !== 0) {
  console.error(`10-twig-cms: run.mjs exited ${result.status}\n${output}`);
  failures++;
}

// All six outputs exist.
for (const order of ["a", "b"]) {
  for (let n = 1; n <= 3; n++) {
    const p = path.join(dist, `order-${order}-${n}.html`);
    if (!fs.existsSync(p)) {
      console.error(`10-twig-cms: missing ${p}`);
      failures++;
    }
  }
}

// Recipient 1: the correctness claim. Compared with insignificant inter-tag
// whitespace normalized (">\s+<" -> "><") — the same whitespace inky-core's
// own break_long_lines comment calls out as not affecting rendering. See
// run.mjs's own comment above this same check for the full explanation of
// why a raw byte comparison doesn't hold and what the normalization does
// (and does not) paper over.
const normalize = (html) => html.replace(/>\s+</g, "><");
const a1Path = path.join(dist, "order-a-1.html");
const b1Path = path.join(dist, "order-b-1.html");
const a1 = fs.existsSync(a1Path) ? fs.readFileSync(a1Path, "utf-8") : "";
const b1 = fs.existsSync(b1Path) ? fs.readFileSync(b1Path, "utf-8") : "";
if (a1 === "" || b1 === "" || normalize(a1) !== normalize(b1)) {
  console.error("10-twig-cms: order-a-1.html and order-b-1.html are not equal (ignoring inter-tag whitespace)");
  failures++;
}

// Timing lines printed.
if (!/orderA:\s*[\d.]+\s*ms,\s*orderB:\s*[\d.]+\s*ms \(shell built once\)/.test(output)) {
  console.error(`10-twig-cms: expected an 'orderA: X ms, orderB: Y ms (shell built once)' line, got:\n${output}`);
  failures++;
}

// No un-rendered nunjucks syntax in any final output.
for (const f of fs.readdirSync(dist)) {
  if (!/^order-.*\.html$/.test(f)) continue;
  const html = fs.readFileSync(path.join(dist, f), "utf-8");
  if (html.includes("{{")) {
    console.error(`10-twig-cms: found un-rendered '{{' in ${f}`);
    failures++;
  }
}

if (failures > 0) process.exit(1);

console.log("10-twig-cms: ok");
