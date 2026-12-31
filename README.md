# Inky Example Suite: Node.js

Eleven runnable, numbered examples showing how to use the [Inky](https://github.com/foundation/inky)
email framework from Node.js — from the smallest possible transform up to a
transactional-email capstone and a nunjucks/Total-CMS-style integration.

This is the Node.js port of the [PHP reference suite](../inky-example-php)
(see its [`SUITE.md`](../inky-example-php/SUITE.md) for the full,
language-neutral porting spec that both suites implement against). The same
ten examples, against the same required output markers, exist here.
Example 11 is the app of the how-to page
[Inky with Node.js](https://github.com/foundation/inky/blob/develop/docs/node.md).

> Requires Inky v2. See the main [inky](https://github.com/foundation/inky) repo.

## How the examples call Inky

Every example calls the npm package
[`@foundation/inky`](https://www.npmjs.com/package/@foundation/inky) in
process. The package has the Inky engine as one WebAssembly file. There is
nothing to compile, and no example runs the `inky` command line tool.

- **`build(html, options)`**: examples **02, 03, 04, 05, 07, 08, 09, 10
  and 11**. `build` takes the template as a string. It reads
  `<layout src="...">`, `<include src="...">` and `<link href="*.scss">`
  from `basePath`, a directory on disk, and gives the same email as
  `inky build`. Its options have the same names as in the other languages:
  `data`, `plain_text`, `inline_css`, `hybrid`, `bulletproof_buttons`.
- **`transform(html)`**: example **01**.
- **`validate(html)`**: example **06**.
- **`migrateWithDetails(html)`**: example **07**.

Two examples put `build` in a class. Example 09 uses
`lib/email-renderer.mjs`, a renderer with a cache. Example 11 uses the
smaller `EmailRenderer` of the how-to page, in its own folder. Both always
pass `data` to `build`, also when it is empty. Inky fills in the `{{ }}`
tags only when the options have `data`.

See [Inky with Node.js](https://github.com/foundation/inky/blob/develop/docs/node.md)
for the how-to, and the
[Node.js section of Language Bindings](https://github.com/foundation/inky/blob/develop/docs/bindings.md#nodejs)
for every function of the package.

The required output markers are those of SUITE.md, unchanged. They are
about the files in `dist/NN-name/`.

## Requirements

- Node.js >= 18
- `@foundation/inky` 2.0.0-beta.14 (installed via `npm install`). Inky 2 is
  in beta, and npm's `latest` tag is still an older beta, so `package.json`
  names the exact version. In your own app, install the newest beta with
  `npm install @foundation/inky@beta`.
- `nunjucks` (installed via `npm install`) — used only by example 10, as
  the closest Jinja-family templating engine to Twig available in the Node
  ecosystem (Total CMS's own engine is Twig; there's no Twig-for-Node)

You need no Rust toolchain, no `inky` command and no checkout of the Inky
repo.

## 60-second quick start

```bash
git clone https://github.com/foundation/inky-example-node.git
cd inky-example-node
npm install
npm run examples     # runs every examples/*/run.mjs, writes dist/
npm run verify       # same, plus greps every output for its required markers
```

`npm run verify` prints `ok` for all eleven examples. Output lands in
`dist/NN-name/` (gitignored).

## Run against a local Inky checkout

This is for work on Inky itself. Check out the Inky repo beside this one,
as `../inky`, and build its Node package there with `bin/build-node.sh`.
Then:

```bash
npm install --no-save ../inky/bindings/node
npm run verify
```

The first command puts a link to the checkout at
`node_modules/@foundation/inky`. `--no-save` leaves `package.json` and
`package-lock.json` as they are. The first line of `npm run examples` and
`npm run verify` says which Inky is in use:

```
Inky 2.0.0-beta.14 from ../inky/bindings/node
```

To go back to the published package, run `npm install`.

## The eleven examples

| # | Name | Teaches | Calls |
|---|------|---------|-------|
| [01-quickstart](examples/01-quickstart) | quickstart | The smallest possible thing Inky does: `transform()` turns a `<button>` into table markup, no layout or data involved. | `transform` |
| [02-build-pipeline](examples/02-build-pipeline) | build-pipeline | The full build pipeline in one call: shared layout + includes + a linked SCSS theme, all resolved and inlined. | `build` |
| [03-data-merge](examples/03-data-merge) | data-merge | Merging JSON data into a template: variables, a conditional, and a loop rendered as real `<tr>` rows. | `build` (`data`) |
| [04-theming](examples/04-theming) | theming | Building the identical template twice with a different linked SCSS theme each time. | `build` (source from a string) |
| [05-plain-text](examples/05-plain-text) | plain-text | Deriving a plain-text alternative alongside the HTML for multipart transactional email. | `build` (`plain_text`) |
| [06-validate-gate](examples/06-validate-gate) | validate-gate | Using `validate()` as a pre-send CI gate: block on errors, let warnings through. | `validate` |
| [07-migrate](examples/07-migrate) | migrate | Upgrading a v1 Inky template to v2 syntax programmatically, with a reviewable change report. | `migrateWithDetails` + `build` |
| [08-outlook-hybrid](examples/08-outlook-hybrid) | outlook-hybrid | Building for Outlook desktop: hybrid column layout, bulletproof VML buttons, `<outlook>`/`<not-outlook>` branching. | `build` (`hybrid`, `bulletproof_buttons`) |
| [09-transactional](examples/09-transactional) | transactional (capstone) | A real three-email transactional set (welcome, receipt, password reset) built through `EmailRenderer`, a small production-shaped service class. | `build` (via `lib/email-renderer.mjs`) |
| [10-twig-cms](examples/10-twig-cms) | twig-cms | Integrating Inky into a Jinja-family-templated CMS (nunjucks standing in for Twig): both valid processing orders, timed, plus the one `<raw>` rule that makes the fast path safe. | `build` + nunjucks |
| [11-howto-app](examples/11-howto-app) | howto-app | The app of the how-to page [Inky with Node.js](https://github.com/foundation/inky/blob/develop/docs/node.md): its Northwind Coffee email project and its `EmailRenderer` class, with an email from a file and an email from a string. | `build` (via its own `EmailRenderer`) |

Run any single example directly, e.g. `node examples/03-data-merge/run.mjs`
— every `run.mjs` is a self-contained, top-to-bottom tutorial with comments
at each decision point.

## For Total CMS / CMS integrators

If you're wiring Inky into a Jinja-family-templated CMS (Total CMS's own
engine is Twig; this port substitutes nunjucks since there's no Node Twig
binding), start at [09-transactional](examples/09-transactional) to see the
production-shaped `EmailRenderer` wrapper (`lib/email-renderer.mjs`), then
read [10-twig-cms](examples/10-twig-cms) for the CMS-specific question:
should the templating engine or Inky run first? Both orders are
implemented, timed, and proven to agree — see that example's `run.mjs` and
`emails/newsletter.inky.njk` header comment for the full trade-off,
including the one `<raw>`-plus-`inline_css: false` rule that makes the
faster, build-once-per-template order safe. nunjucks runs with its
escaping on (`autoescape: true`). Inky's own `data` merge escapes every
value too.

## Layout

```
package.json           scripts: examples / verify / send; @foundation/inky and nunjucks dependencies
bootstrap.mjs           dist-dir helper (inkyExample()) shared by every run.mjs
lib/email-renderer.mjs  EmailRenderer — Node port of src/EmailRenderer.php (example 09)
shared/                 brand layout, includes, SCSS themes used by examples 02-05 and 08
examples/NN-name/       one directory per example: run.mjs (tutorial) + verify.mjs (smoke test)
dist/                   build output (generated, gitignored)
run-all.mjs             runs every example (npm run examples / verify)
send.mjs                multipart send demo reading example 05's output
```

Examples 09 and 10 each ship their own self-contained `emails/` tree
(`emails/layouts/`, `emails/themes/`, `emails/includes/`) instead of
referencing `shared/` — see SUITE.md's "two fixture conventions" for why.
Example 11 has the email project of the how-to page in `emails/`, in the
shape that `inky init` makes, and the page's `EmailRenderer` in
`src/mail/email-renderer.js`.

## Porting deviations from the PHP reference (report these, don't hide them)

- **10-twig-cms** substitutes **nunjucks** for Twig (no Twig binding exists
  for Node); the template file is `newsletter.inky.njk`, not
  `newsletter.inky.twig`. The lesson (Order A vs. Order B, `<raw>` as
  load-bearing rather than defense-in-depth, `inline_css: false`) is
  unchanged — only the templating engine playing "the CMS's own engine"
  role differs. Nunjucks' syntax for everything this template uses ({{ }},
  {% if %}, {% for %}, `{%- -%}` whitespace control, `{# #}` comments,
  custom filters) is Jinja-compatible with Twig, so the template reads the
  same either way.

## Documentation

- [`../inky-example-php/SUITE.md`](../inky-example-php/SUITE.md) — the
  language-neutral porting spec (the Stage C contract) this suite
  implements
- [Inky with Node.js](https://github.com/foundation/inky/blob/develop/docs/node.md)
- [Getting Started](https://github.com/foundation/inky/blob/develop/docs/getting-started.md)
- [Component Reference](https://github.com/foundation/inky/blob/develop/docs/components.md)
- [Language Bindings](https://github.com/foundation/inky/blob/develop/docs/bindings.md)
