/**
 * EmailRenderer — Node port of src/EmailRenderer.php.
 *
 * A small production-shaped wrapper around the `inky` CLI's build command:
 * one theme, one template directory, optional shell caching. Same contract
 * shape as the PHP original: constructed with templateDir/themePath/
 * cacheDir; render(template, data, options) merges data, resolves the
 * theme, and caches the built shell. Warnings are the CLI's pipeline
 * warnings (its "warning: ..." stderr lines — see lib/cli.mjs), written to
 * this process's own stderr; a cache HIT returns an empty warnings array
 * (documented below, exactly like the PHP original — it never re-runs the
 * build on a hit, so it has nothing new to report).
 *
 * Because this port has no in-process build() call to hand a source string
 * to (see README "Node exception"), render() writes the theme-injected
 * source to a temp file INSIDE templateDir (so the CLI's single-file
 * base_path — the file's own parent directory — resolves layout/include/
 * link paths against templateDir, exactly like Inky::build($source,
 * templateDir) does in the PHP binding) and reads back the CLI's -o output.
 * The temp files are cleaned up in a finally block either way.
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { buildFile } from "./cli.mjs";

export class EmailRenderer {
  #templateDir;
  #themePath;
  #cacheDir;

  constructor(templateDir, themePath, cacheDir = null) {
    this.#templateDir = templateDir;
    this.#themePath = themePath;
    this.#cacheDir = cacheDir;
  }

  /**
   * Build one template. `data` is merged into the template (MiniJinja,
   * Twig-compatible syntax, via the CLI's --data flag). Warnings go to
   * stderr; a CLI failure throws.
   *
   * @param {string} template bare filename relative to templateDir
   * @param {object} data merge data
   * @param {object} options extra build options (plainText defaults true)
   */
  render(template, data = {}, options = {}) {
    const source = fs.readFileSync(path.join(this.#templateDir, template), "utf-8");

    const href = this.#relativeThemeHref();
    const injected = this.#injectThemeLink(source, href);

    const buildOptions = { plainText: true, ...options };
    const hasData = data && Object.keys(data).length > 0;

    let cachePath = null;
    if (this.#cacheDir) {
      const themeContents = fs.readFileSync(this.#themePath, "utf-8");
      const cacheKeyPayload =
        injected + "|" + themeContents + "|" + JSON.stringify({ ...buildOptions, data: hasData ? data : undefined });
      const key = crypto.createHash("sha256").update(cacheKeyPayload).digest("hex");
      cachePath = path.join(this.#cacheDir, `${key}.json`);
      if (fs.existsSync(cachePath)) {
        const hit = JSON.parse(fs.readFileSync(cachePath, "utf-8"));
        return { html: hit.html, text: hit.text, warnings: [] };
      }
    }

    const tmpName = `.tmp-render-${crypto.randomBytes(8).toString("hex")}`;
    const tmpInput = path.join(this.#templateDir, `${tmpName}.inky`);
    const tmpOutput = path.join(this.#templateDir, `${tmpName}.out.html`);
    const tmpOutputTxt = tmpOutput.replace(/\.html$/, ".txt");
    let tmpData = null;

    fs.writeFileSync(tmpInput, injected);
    if (hasData) {
      tmpData = path.join(os.tmpdir(), `${tmpName}.json`);
      fs.writeFileSync(tmpData, JSON.stringify(data));
    }

    try {
      const { html, text, warnings } = buildFile(tmpInput, {
        output: tmpOutput,
        data: tmpData,
        plainText: true,
      });

      for (const warning of warnings) {
        process.stderr.write(`warning: ${warning}\n`);
      }

      if (cachePath) {
        fs.mkdirSync(this.#cacheDir, { recursive: true });
        fs.writeFileSync(cachePath, JSON.stringify({ html, text }));
      }

      return { html, text, warnings };
    } finally {
      for (const f of [tmpInput, tmpOutput, tmpOutputTxt, tmpData]) {
        if (f) fs.rmSync(f, { force: true });
      }
    }
  }

  /**
   * Splice a `<link rel="stylesheet" href="...">` for the renderer's theme
   * into the raw template source, before it goes to the CLI build. Ported
   * directly from EmailRenderer.php's injectThemeLink() — same three cases,
   * same priority order, same reasoning (a naive `</head>` str_replace does
   * nothing for a layout-based template, because inky-core's process_layout
   * discards everything before the <layout> tag; content placed immediately
   * after that tag flows into the layout's <yield> slot, and inky-core's
   * SCSS extractor scans the whole resolved document, not just <head>, so
   * inserting right after <layout ...> is both sufficient and safe).
   */
  #injectThemeLink(source, href) {
    const link = `<link rel="stylesheet" href="${href}">`;

    const layoutMatch = /<layout\s[^>]*>/i.exec(source);
    if (layoutMatch) {
      const insertAt = layoutMatch.index + layoutMatch[0].length;
      return source.slice(0, insertAt) + `\n${link}` + source.slice(insertAt);
    }

    if (source.includes("</head>")) {
      return source.replace("</head>", `${link}\n</head>`);
    }

    return `${link}\n${source}`;
  }

  #relativeThemeHref() {
    const themeReal = fs.realpathSync(this.#themePath);
    const dirReal = fs.realpathSync(this.#templateDir);
    if (themeReal.startsWith(dirReal + path.sep)) {
      return themeReal.slice(dirReal.length + 1);
    }
    return EmailRenderer.#relativePath(dirReal, themeReal);
  }

  static #relativePath(from, to) {
    const fromParts = from.replace(/\/$/, "").split("/");
    const toParts = to.split("/");
    while (fromParts.length && toParts.length && fromParts[0] === toParts[0]) {
      fromParts.shift();
      toParts.shift();
    }
    return "../".repeat(fromParts.length) + toParts.join("/");
  }
}
