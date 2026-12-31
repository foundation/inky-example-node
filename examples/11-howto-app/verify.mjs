// Smoke test for 11-howto-app. See SUITE.md "11 — howto-app" for the
// required markers this checks.
import fs from "node:fs";
import path from "node:path";
import { inkyExample } from "../../bootstrap.mjs";

const dist = inkyExample("11-howto-app");
const files = ["welcome.html", "welcome.txt", "receipt.html", "receipt.txt", "campaign.html"];

for (const name of files) {
  if (!fs.existsSync(path.join(dist, name))) {
    console.error(`11-howto-app: missing ${name}. Run examples/11-howto-app/run.mjs first`);
    process.exit(1);
  }
}

const read = (name) => fs.readFileSync(path.join(dist, name), "utf-8");
const welcome = read("welcome.html");
const receipt = read("receipt.html");
const campaign = read("campaign.html");
let failures = 0;

// Every data tag is filled in.
for (const [name, html] of [["welcome.html", welcome], ["receipt.html", receipt]]) {
  for (const tag of ["{{", "{%"]) {
    if (html.includes(tag)) {
      console.error(`11-howto-app: found un-merged '${tag}' template syntax in ${name}`);
      failures++;
    }
  }

  // The theme file sets the primary color.
  if (!html.includes("#6f4e37")) {
    console.error(`11-howto-app: expected the theme color #6f4e37 in ${name} (theme.scss was not compiled in)`);
    failures++;
  }
}

for (const marker of ["NW-20931", "Sumatra Mandheling", "<title>Your receipt for order NW-20931</title>"]) {
  if (!receipt.includes(marker)) {
    console.error(`11-howto-app: expected "${marker}" in receipt.html`);
    failures++;
  }
}

if (!welcome.includes("Priya Patel")) {
  console.error('11-howto-app: expected the customer name "Priya Patel" in welcome.html');
  failures++;
}

for (const name of ["welcome.txt", "receipt.txt"]) {
  if (read(name).trim() === "") {
    console.error(`11-howto-app: ${name} is empty. The plain text part was not built`);
    failures++;
  }
}

// The body of the campaign is a string, and the layout puts the footer
// around it. The footer has the unsubscribe link.
const unsubscribeLink = /<a\b[^>]*href="https:\/\/northwindcoffee\.example\/unsubscribe\/abc123"[^>]*>\s*Unsubscribe\s*<\/a>/;
if (!unsubscribeLink.test(campaign)) {
  console.error("11-howto-app: expected the footer's unsubscribe link in campaign.html");
  failures++;
}

if (failures > 0) process.exit(1);

console.log("11-howto-app: ok");
