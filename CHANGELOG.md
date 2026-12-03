# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `onepager-md` for Claude Code, Cursor, Codex and other agents. It asks for missing details, writes a JSON file, validates it, shows theme previews and renders the sheet.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `fit`, `pdf`, `png`, `themes`, `layouts` and `icons`. `fit`, `pdf` and `png` use Playwright when it is installed.
- Three layouts: a one-pager (A4 or US Letter), a two-sided leave-behind, and a 1200 x 1500 social image.
- Auto-fit with a readable minimum (8 pt body text on paper). When a page is still too full, the CLI names the sections to cut.
- Five themes: `saas`, `industrial`, `nonprofit`, `editorial` and `startup`.
- Sixteen built-in SVG feature icons, and a monogram when there is no logo.
- Proof points only as the user gives them. A quote needs the name of the person who said it.
- QR code for the call to action, made offline. The encoder comes from [menu-md](https://github.com/isatimur/menu-md) and is tested against the jsQR decoder.
- Section headings in English, Portuguese, Spanish, French and German, with overrides for any other language.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Five fictional examples, one in Portuguese.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/onepager-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/onepager-md/releases/tag/v0.1.0
