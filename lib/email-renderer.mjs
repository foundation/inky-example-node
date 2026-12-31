/**
 * EmailRenderer — Node port of src/EmailRenderer.php.
 *
 * A small production-shaped wrapper around build() of the npm package
 * `@foundation/inky`: one theme, one template directory, optional shell
 * caching. Same contract shape as the PHP original: constructed with
 * templateDir/themePath/cacheDir; render(template, data, options) merges
 * data, resolves the theme, and caches the built shell. Warnings are the
 * `warnings` of the build result, written to this process's own stderr; a
 * cache HIT returns an empty warnings array (documented below, exactly
 * like the PHP original — it never re-runs the build on a hit, so it has
 * nothing new to report).
 *
 * render() gives build() the theme-injected source as a string, with
 * templateDir as `basePath`. So the layout/include/link paths resolve
 * against templateDir, exactly like Inky::build($source, templateDir) does
 * in the PHP binding. The build runs in process and writes no file.
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { build } from "@foundation/inky";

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
   * Twig-compatible syntax, via the `data` option of build()). Warnings go
   * to stderr; a failed build throws.
   *
   * `data` always goes to the build, also when it is empty. Inky fills in
   * the {{ }} tags only when the options have `data`, and an empty object
   * counts. Without it the tags would stay in the email as text. null and
   * undefined become {}.
   *
   * @param {string} template bare filename relative to templateDir
   * @param {object} data merge data
   * @param {object} options extra build options (plain_text defaults true)
   */
  render(template, data = {}, options = {}) {
    const source = fs.readFileSync(path.join(this.#templateDir, template), "utf-8");

    const href = this.#relativeThemeHref();
    const injected = this.#injectThemeLink(source, href);

    const buildOptions = { plain_text: true, ...options, data: data ?? {} };

    let cachePath = null;
    if (this.#cacheDir) {
      const themeContents = fs.readFileSync(this.#themePath, "utf-8");
      const cacheKeyPayload = injected + "|" + themeContents + "|" + JSON.stringify(buildOptions);
      const key = crypto.createHash("sha256").update(cacheKeyPayload).digest("hex");
      cachePath = path.join(this.#cacheDir, `${key}.json`);
      if (fs.existsSync(cachePath)) {
        const hit = JSON.parse(fs.readFileSync(cachePath, "utf-8"));
        return { html: hit.html, text: hit.text, warnings: [] };
      }
    }

    const { html, text, warnings } = build(injected, { ...buildOptions, basePath: this.#templateDir });

    for (const warning of warnings) {
      process.stderr.write(`warning: ${warning}\n`);
    }

    if (cachePath) {
      fs.mkdirSync(this.#cacheDir, { recursive: true });
      fs.writeFileSync(cachePath, JSON.stringify({ html, text }));
    }

    return { html, text, warnings };
  }

  /**
   * Splice a `<link rel="stylesheet" href="...">` for the renderer's theme
   * into the raw template source, before it goes to the build. Ported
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
