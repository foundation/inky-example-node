/**
 * 11 — howto-app
 *
 * The app of the how-to page "Inky with Node.js":
 * https://github.com/foundation/inky/blob/develop/docs/node.md
 *
 * This folder has the same files as the page:
 *
 *   emails/                      the Northwind Coffee email project
 *     src/emails/                one file for each email
 *     src/layouts/default.html   the page around every email
 *     src/partials/              the header and the footer
 *     src/styles/theme.scss      the look of every email
 *     data/                      sample data, one file for each email
 *   src/mail/email-renderer.js   the EmailRenderer class of the page
 *
 * EmailRenderer here is the small class of the page. It is not the
 * renderer of example 09 (lib/email-renderer.mjs), which also has a cache
 * and puts the theme in.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inkyExample } from "../../bootstrap.mjs";
import { EmailRenderer } from "./src/mail/email-renderer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("11-howto-app");

// One renderer for the whole app. It gets the folder with the .inky files.
// Every path in a template is relative to this folder, so the layout is
// "../layouts/default.html" in every file.
const renderer = new EmailRenderer(path.join(__dirname, "emails/src/emails"));

// An email that is a file. The data comes from emails/data/, the same
// sample files that `inky serve` uses for the preview. In an app the data
// comes from your own code.
for (const name of ["welcome", "receipt"]) {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, `emails/data/${name}.json`), "utf-8"));

  // render() returns the HTML and the plain text part. A send gives both
  // to the mail library.
  const result = renderer.render(name, data);

  fs.writeFileSync(path.join(dist, `${name}.html`), result.html);
  fs.writeFileSync(path.join(dist, `${name}.txt`), result.text);

  console.log(
    `${name}: ${Buffer.byteLength(result.html)} bytes of HTML, ${Buffer.byteLength(result.text)} bytes of text`,
  );
}

// An email that is not a file. The body is a string, such as a newsletter
// that a person writes in an admin screen. renderBody() puts the layout
// around it, so it gets the theme, the header and the footer of every
// other email. Build a body this way only when you trust its author.
const body = `<row>
  <column>
    <h1>Hi {{ first_name }}</h1>
    <p>The autumn roast is here. We have 200 bags.</p>
    <button href="https://northwindcoffee.example/shop/autumn">See the roast</button>
  </column>
</row>`;

const campaign = renderer.renderBody(body, "Autumn roast", {
  first_name: "Priya",
  unsubscribe_url: "https://northwindcoffee.example/unsubscribe/abc123",
});

fs.writeFileSync(path.join(dist, "campaign.html"), campaign.html);

console.log(`campaign: ${Buffer.byteLength(campaign.html)} bytes of HTML`);
