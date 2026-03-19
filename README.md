# Inky Example: Node.js

A minimal example showing how to use the [Inky](https://github.com/foundation/inky) email framework from Node.js via the `inky-wasm` package.

> Requires Inky v2. See [installation instructions](https://github.com/foundation/inky).

## Quick Start

```bash
npm install
npm run build
```

## File Structure

```
src/emails/welcome.inky    Source template
data/welcome.json           Sample merge data
dist/                       Built output (generated)
build.js                    Build script
send.js                     Email sending example
```

## Building

`npm run build` transforms the Inky template into email-safe HTML with CSS inlined, generates a merged version with sample data, and creates a plain text version.

## Sending

Edit `send.js` with your SMTP credentials, then:

```bash
npm run send
```

The example uses [nodemailer](https://nodemailer.com/). Install it with `npm install nodemailer`.

## Customizing

- Edit `src/emails/welcome.inky` to change the template
- Edit `data/welcome.json` to change merge data
- Add more templates and data files as needed

## Documentation

- [Getting Started](https://github.com/foundation/inky/blob/develop/docs/getting-started.md)
- [Component Reference](https://github.com/foundation/inky/blob/develop/docs/components.md)
- [Language Bindings](https://github.com/foundation/inky/blob/develop/docs/bindings.md)
