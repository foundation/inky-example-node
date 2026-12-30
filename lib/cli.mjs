/**
 * Subprocess wrapper around the `inky` CLI — the pipeline-dependent path
 * for this Node port (see README "Node exception"). When this port was
 * written the Node package had no `build`, so every example that needs
 * <layout src="...">, <include src="...">, or <link href="*.scss">
 * (02, 03, 04, 05, 08, 09, 10) shells out to `inky build` instead of
 * calling a library function. Since Inky 2.0.0-beta.13 the package has
 * `build`; these examples have not been ported to it yet.
 *
 * Command resolution: prefers the prebuilt release binary at
 * ../inky/target/release/inky (fast — no cargo overhead per call); falls
 * back to `cargo run -q -p inky-cli --release --manifest-path ../inky/Cargo.toml --`
 * if that binary hasn't been built yet. Document this in the README so a
 * reader never has to guess which one ran.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INKY_ROOT = path.resolve(__dirname, "../../inky");
const RELEASE_BIN = path.join(INKY_ROOT, "target/release/inky");
const CARGO_MANIFEST = path.join(INKY_ROOT, "Cargo.toml");

function resolveCommand() {
  if (fs.existsSync(RELEASE_BIN)) {
    return { cmd: RELEASE_BIN, prefixArgs: [] };
  }
  return {
    cmd: "cargo",
    prefixArgs: ["run", "-q", "-p", "inky-cli", "--release", "--manifest-path", CARGO_MANIFEST, "--"],
  };
}

function stripAnsi(s) {
  // eslint-disable-next-line no-control-regex
  return s.replace(/\x1b\[[0-9;]*m/g, "");
}

/** Pipeline warnings only (the CLI's "  warning: <msg>" lines) — distinct
 * from lint diagnostics (the CLI's "  warn <path> [rule] <msg>" lines,
 * which come from `validate`, not from the build pipeline itself). */
function parseWarnings(stderr) {
  return stderr
    .split("\n")
    .map(stripAnsi)
    .filter((line) => /^\s*warning:/.test(line))
    .map((line) => line.replace(/^\s*warning:\s*/, "").trim());
}

/**
 * Run `inky <args>`, optionally piping `input` to stdin and/or setting
 * `cwd` (stdin builds resolve base_path from the process cwd — see
 * crates/inky-cli/src/main.rs `cmd_build`'s None/stdin branch).
 * Returns { status, stdout, stderr }.
 */
export function run(args, { input, cwd } = {}) {
  const { cmd, prefixArgs } = resolveCommand();
  const result = spawnSync(cmd, [...prefixArgs, ...args], {
    input,
    cwd,
    encoding: "utf-8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) {
    throw new Error(`Failed to run inky CLI (${cmd}): ${result.error.message}`);
  }
  return result;
}

/**
 * Build a real file on disk. base_path is that file's own parent directory
 * (single-file CLI builds never take an explicit base-path flag — see
 * crates/inky-cli/src/builder.rs build_file — so the file's location IS
 * the base_path, exactly like passing __DIR__ to Inky::build() in PHP).
 *
 * options: { output, data (a JSON file path), hybrid, bulletproofButtons,
 * plainText, noInlineCss, columns, strict }
 */
export function buildFile(inputPath, options = {}) {
  const args = ["build", inputPath, ...buildFlags(options)];
  const result = run(args);
  if (result.status !== 0) {
    throw new Error(`inky build ${inputPath} failed (exit ${result.status}):\n${result.stderr}`);
  }
  return collectResult(result, options);
}

/**
 * Build from an in-memory source string via stdin, with base_path resolved
 * from `cwd` (see crates/inky-cli/src/main.rs: stdin builds use
 * `std::env::current_dir()` as base_path). Used where the source is
 * generated at call time (e.g. 04-theming's placeholder substitution, or
 * 10-twig-cms's per-recipient Twig/nunjucks render) rather than sitting on
 * disk already.
 *
 * NOTE: the CLI's stdin path does not support --plain-text (that only
 * writes a sibling .txt when the input is a real file with -o set — see
 * cmd_build's None branch in main.rs, which only ever calls
 * write_output(&built.html, ...) and never touches built.plain_text).
 * Use buildFile() with a real path if you need the .txt output.
 */
export function buildStdin(source, options = {}, cwd) {
  const args = ["build", ...buildFlags(options)];
  const result = run(args, { input: source, cwd });
  if (result.status !== 0) {
    throw new Error(`inky build (stdin) failed (exit ${result.status}):\n${result.stderr}`);
  }
  return collectResult(result, options);
}

function buildFlags(options) {
  const flags = [];
  if (options.output) flags.push("-o", options.output);
  if (options.columns) flags.push("--columns", String(options.columns));
  if (options.noInlineCss) flags.push("--no-inline-css");
  if (options.hybrid) flags.push("--hybrid");
  if (options.bulletproofButtons) flags.push("--bulletproof-buttons");
  if (options.plainText) flags.push("--plain-text");
  if (options.data) flags.push("--data", options.data);
  if (options.strict) flags.push("--strict");
  return flags;
}

function collectResult(result, options) {
  const warnings = parseWarnings(result.stderr);
  let html;
  if (options.output) {
    html = fs.readFileSync(options.output, "utf-8");
  } else {
    html = result.stdout;
  }
  let text;
  if (options.plainText && options.output) {
    const txtPath = options.output.replace(/\.html?$/i, ".txt");
    if (fs.existsSync(txtPath)) text = fs.readFileSync(txtPath, "utf-8");
  }
  return { html, text, warnings, stderr: result.stderr };
}
