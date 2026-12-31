import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import inky from "@foundation/inky";

/**
 * Builds the emails of the app. One instance for the whole app.
 */
export class EmailRenderer {
  #emailsDir;
  #variables;

  /**
   * @param {string} emailsDir the folder with the .inky files (emails/src/emails)
   * @param {Record<string, string>} [variables] theme values from your settings, such as a brand color
   */
  constructor(emailsDir, variables = {}) {
    this.#emailsDir = emailsDir;
    this.#variables = variables;
  }

  /**
   * An email that is a file: render("receipt", {...}) builds receipt.inky.
   *
   * @param {string} name
   * @param {Record<string, unknown>} [data]
   */
  render(name, data = {}) {
    const file = path.join(this.#emailsDir, `${name}.inky`);
    if (!existsSync(file)) {
      throw new Error(`There is no email named '${name}'.`);
    }

    return this.#build(readFileSync(file, "utf8"), data);
  }

  /**
   * An email whose body is a string, such as text from your database.
   *
   * @param {string} body
   * @param {string} title
   * @param {Record<string, unknown>} [data]
   */
  renderBody(body, title, data = {}) {
    const layout = `<layout src="../layouts/default.html" title="${escapeAttribute(title)}">`;

    return this.#build(`${layout}\n${body}`, data);
  }

  #build(source, data) {
    const result = inky.build(source, {
      basePath: this.#emailsDir,
      data,
      variables: this.#variables,
      plain_text: true,
    });

    for (const warning of result.warnings) {
      console.warn(`Inky: ${warning}`);
    }

    return result;
  }
}

/** Makes a string safe inside a double-quoted HTML attribute. */
function escapeAttribute(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
