# onepager-md

[![CI](https://github.com/isatimur/onepager-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/onepager-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/onepager-md)](https://github.com/isatimur/onepager-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0d1013)](https://isatimur.github.io/onepager-md/)

Describe your product or company, get a one-page sales sheet you can print, send or hand out.

![A one-page sales sheet for a fictional inspection app, in the saas theme](site/shots/fieldnote.jpg)

onepager-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/onepager-md/

## What it does

- Turns what you tell your agent into a small JSON file, and the JSON into one print-ready HTML page.
- Three layouts: a one-pager (A4 or US Letter), a two-sided leave-behind, and a 1200 x 1500 social image.
- Fits the text to the page, never below 8 pt. If the page is still too full, it tells you what to cut.
- Five themes with their own type and layout: saas, industrial, nonprofit, editorial, startup.
- Never invents proof. Stats, quotes and facts appear only when you give them. A quote needs a name.
- Prints a QR code for your call to action, made on your machine.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF and PNG.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/onepager-md
/plugin install onepager-md@onepager-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/onepager-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/onepager-md render sheet.json --out sheet.html
```

## Ask your agent

> Make a one-pager for Fieldnote, our inspection app. Four features, three plans, a QR to the trial page.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show your sheet in every theme, so you can pick one.
5. Render the page, check that it fits, and open it for you to print.

## Themes

| | | |
| --- | --- | --- |
| ![saas](site/shots/theme-saas.jpg) **saas**: cool white, rounded cards | ![industrial](site/shots/theme-industrial.jpg) **industrial**: charcoal, hazard yellow | ![nonprofit](site/shots/theme-nonprofit.jpg) **nonprofit**: forest green, sunflower |
| ![editorial](site/shots/theme-editorial.jpg) **editorial**: big serif, hairline rules | ![startup](site/shots/theme-startup.jpg) **startup**: black and acid lime | |

More in [skills/onepager-md/references/themes.md](skills/onepager-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/onepager-md.mjs <command>`. Without one, use `npx github:isatimur/onepager-md <command>`.

```text
onepager-md validate <sheet.json>
onepager-md render   <sheet.json> [--theme saas|industrial|nonprofit|editorial|startup]
                     [--layout onepager|leave-behind|social] [--paper a4|letter] [--out sheet.html | --out-dir dir]
onepager-md preview  <sheet.json> [--themes a,b] [--out previews.html]
onepager-md fit      <sheet.json>      # only when Playwright is installed
onepager-md pdf      <sheet.html>      # only when Playwright is installed
onepager-md png      <sheet.html>      # only when Playwright is installed
onepager-md themes | layouts | icons
```

The input format is in [skills/onepager-md/references/schema.md](skills/onepager-md/references/schema.md) and [schema/onepager-md.schema.json](schema/onepager-md.schema.json). The five examples in [examples/](examples/) are fictional.

## Develop

```bash
npm install          # only for the jsQR test of the QR code
npm test             # engine, XSS, QR, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper x layout fits its pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

The QR encoder in `skills/onepager-md/scripts/lib/qr.mjs` comes from [menu-md](https://github.com/isatimur/menu-md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
