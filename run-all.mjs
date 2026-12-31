// Runs every example in examples/*/run.mjs, in order.
// --verify additionally checks each example's required output markers.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { version } from "@foundation/inky";
import { ROOT } from "./bootstrap.mjs";

const verify = process.argv.includes("--verify");
let failures = 0;

// Say which Inky the examples use: the published package in node_modules,
// or a local checkout that node_modules links to (see the README).
const inkyDir = path.dirname(createRequire(import.meta.url).resolve("@foundation/inky"));
console.log(`Inky ${version()} from ${path.relative(ROOT, inkyDir)}`);

const examplesDir = path.join(ROOT, "examples");
const names = fs
  .readdirSync(examplesDir)
  .filter((n) => fs.statSync(path.join(examplesDir, n)).isDirectory())
  .sort();

for (const name of names) {
  const script = path.join(examplesDir, name, "run.mjs");
  if (!fs.existsSync(script)) continue;

  console.log(`\n=== ${name} ===`);
  const result = spawnSync(process.execPath, [script], { stdio: "inherit" });

  // 06 demonstrates a failing gate on purpose; its run.mjs manages its own
  // exit codes when given explicit argv paths, but the no-args suite-runner
  // path always exits 0 (see that example's run.mjs header comment).
  if (result.status !== 0 && name !== "06-validate-gate") {
    console.error(`FAILED: ${name} (exit ${result.status})`);
    failures++;
    continue;
  }

  if (verify) {
    const check = path.join(examplesDir, name, "verify.mjs");
    if (fs.existsSync(check)) {
      const vresult = spawnSync(process.execPath, [check], { stdio: "inherit" });
      if (vresult.status !== 0) {
        console.error(`VERIFY FAILED: ${name}`);
        failures++;
      }
    }
  }
}

process.exit(failures === 0 ? 0 : 1);
