/**
 * 10 — twig-cms
 *
 * See the header comment in emails/newsletter.inky.njk for the full CMS-
 * integrator explanation of Order A vs. Order B and why <raw> is
 * load-bearing here (not just defense-in-depth, as in 03-data-merge), plus
 * two narrower quirks found empirically while building this example. This
 * file builds both orders against the same 3 recipients, asserts
 * recipient 1 comes out the same document either way (see the comment
 * above that check for exactly what "the same" means and why), and times
 * both paths.
 *
 * Engine substitution: the CMS in SUITE.md's own framing is Twig-based
 * (Total CMS); this Node port uses nunjucks, the closest Jinja-family
 * templating engine available in the Node ecosystem — no change to the
 * LESSON (order, <raw>, `inline_css: false`), only to which engine plays
 * "the CMS's own templating engine" role. Both builds below call build()
 * of the npm package `@foundation/inky`, in process.
 *
 * emails/ is this capstone's self-contained base_path — the same
 * base-root convention as 09-transactional's EmailRenderer tree (one
 * root, layouts/themes/includes underneath, everything root-relative, no
 * traversal outside it — see emails/layouts/main.html for the resolution
 * rule). Both build() calls below pass emails/ as `basePath`.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "@foundation/inky";
import nunjucks from "nunjucks";
import { inkyExample } from "../../bootstrap.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = inkyExample("10-twig-cms");
const emailsDir = path.join(__dirname, "emails");

// autoescape stays on. In both orders nunjucks fills in the values and
// Inky gets no `data`, and Inky does not escape a value that it did not
// fill in. So the escaping of nunjucks is the only one: a name such as
// "<b>Ada" shows as text and adds no markup. (Inky's own `data` merge
// escapes every value too, see 03-data-merge.) This template inserts no
// trusted HTML, so it needs no `safe` filter. The SAME nunjucks
// environment renders in both orders; only the ORDER of nunjucks vs. inky
// differs between them.
const env = new nunjucks.Environment(new nunjucks.FileSystemLoader(emailsDir), { autoescape: true });

// Genuinely nunjucks-only: inky's own `data` merge (MiniJinja) has no
// mechanism for user-registered filters. `|upper` in the template proves
// ordinary Jinja-family syntax works; this filter proves real engine
// extensibility that `data` alone cannot reach.
env.addFilter("loyalty_badge", (tier) => {
  if (tier === "gold") return "Gold roaster";
  if (tier === "silver") return "Silver roaster";
  return "Roaster";
});

// The template supplies the "$" as static text before the price variable.
const products = [
  { name: "Colombia Huila, 12oz", price: "17.00" },
  { name: "Guatemala Antigua, 12oz", price: "18.50" },
  { name: "Decaf House Blend, 12oz", price: "15.00" },
];

const recipients = [
  { first_name: "Marcus", tier: "gold" },
  { first_name: "Priya", tier: "silver" },
  { first_name: "Devon", tier: "bronze" },
];

function newsletterContext(recipient) {
  return {
    subscriber: recipient,
    products,
    shop_url: "https://northwindcoffee.example/shop",
  };
}

const rawSource = fs.readFileSync(path.join(emailsDir, "newsletter.inky.njk"), "utf-8");

// `inline_css: false` in BOTH builds below is load-bearing, not cosmetic —
// see the comment above Order B's build call for why. There is no `data`
// option in either build: nunjucks fills in the values.
const buildOptions = { basePath: emailsDir, inline_css: false };

// The first build in a new process takes longer, because the engine
// starts. Build once before the clocks start, so that both orders are
// timed alike.
build(rawSource, buildOptions);

// --- Order A: nunjucks first, then a full inky build, once PER RECIPIENT ---
const startA = process.hrtime.bigint();
const orderAOutputs = [];
for (const recipient of recipients) {
  const rendered = env.render("newsletter.inky.njk", newsletterContext(recipient));
  const { html } = build(rendered, buildOptions);
  orderAOutputs.push(html);
}
const durationA = Number(process.hrtime.bigint() - startA) / 1_000_000;

// --- Order B: inky ONCE (the shell), then nunjucks per recipient ----------
const startB = process.hrtime.bigint();
// No `data` option: nunjucks' {{ }} and {% %} pass through untouched (same
// no-op behavior as 03-data-merge without data merge). The <raw>-wrapped
// loop is the part that would otherwise be corrupted by HTML5 table
// foster-parenting — see the header comment in newsletter.inky.njk.
//
// `inline_css: false` here (and, to match, in Order A above too) works around
// a real inky-core limitation found while building this example: <raw>
// only protects its content from the FIRST HTML5 parse (component
// transform). CSS inlining runs a SEPARATE parse over that transform's
// output, and at shell-build time the reinjected loop is still literal
// {% for %}/{% endfor %} text sitting beside a <tr> inside <tbody> — which
// that second parse foster-parents out of the table, same failure mode as
// skipping <raw> entirely, just one stage later. Turning off per-tag
// inlining (framework CSS stays on, so the compiled theme still ships as a
// <style> block) sidesteps the second parse and keeps both orders
// byte-comparable. inline_css: true remains fine for templates whose data
// is always fully merged before inky ever runs (09-transactional); it's
// specifically the survives-the-build, fill-in-later shape here that
// needs this.
const { html: shell } = build(rawSource, buildOptions);
// Compile the shell once too. renderString() would compile it again for
// each recipient, and that takes about as long as an Inky build.
const shellTemplate = nunjucks.compile(shell, env);
const orderBOutputs = [];
for (const recipient of recipients) {
  orderBOutputs.push(shellTemplate.render(newsletterContext(recipient)));
}
const durationB = Number(process.hrtime.bigint() - startB) / 1_000_000;

recipients.forEach((_, i) => {
  const n = i + 1;
  fs.writeFileSync(path.join(dist, `order-a-${n}.html`), orderAOutputs[i]);
  fs.writeFileSync(path.join(dist, `order-b-${n}.html`), orderBOutputs[i]);
});

// The correctness claim: recipient 1 must be the same document either way
// inky and nunjucks are ordered. Investigated a real, reproducible
// divergence here while building this example: inky's pipeline-level
// cleanup passes (break_long_lines / collapse_closing_tags in inky-core's
// pipeline.rs) insert or fold newlines around every
// <table>/<tbody>/<tr>/<td>/<th> tag, unconditionally, on whatever
// document is in front of them at the moment they run. In Order A that's
// the FULLY-EXPANDED 3-row document (nunjucks ran first), so all 3 rows
// get normalized together in one pass. In Order B it's the ONE-ROW shell
// (inky ran first, before nunjucks had anything to expand) — that single
// row gets normalized once, and then nunjucks' blind per-recipient text
// repetition duplicates it verbatim, with no further inky pass afterward
// to reconcile the seams between copies. The row boundaries can end up
// whitespace-differently-normalized between the two orders as a result —
// a genuine engine-level finding (see SUITE.md's "10-twig-cms: engine-level
// findings" subsection), not something papered over here.
//
// It's ALSO exactly the whitespace inky-core's own break_long_lines
// comment calls out as safe to disturb: "Whitespace between table elements
// ... is ignored by email clients." So the comparison below normalizes
// only that — collapsing runs of whitespace strictly BETWEEN a closing
// '>' and the next '<' — before comparing. Any real content or structural
// difference (attributes, text, tag order, row count) still fails this
// check; only inter-tag padding is treated as insignificant, on inky's own
// authority. dist/ still holds the RAW, un-normalized output from both
// orders so the actual whitespace diff can be inspected directly.
function collapseInsignificantTableWhitespace(html) {
  return html.replace(/>\s+</g, "><");
}

const normalizedA = collapseInsignificantTableWhitespace(orderAOutputs[0]);
const normalizedB = collapseInsignificantTableWhitespace(orderBOutputs[0]);
const identical = normalizedA === normalizedB;
console.log(
  `recipient 1 identical between orders (ignoring inter-tag whitespace): ${identical ? "yes" : "NO — DIVERGENCE"}`,
);
if (!identical) {
  console.error("10-twig-cms: order-a-1.html and order-b-1.html diverged — see dist/10-twig-cms/ for a diff");
  process.exit(1);
}

console.log(`orderA: ${durationA.toFixed(2)} ms, orderB: ${durationB.toFixed(2)} ms (shell built once)`);
