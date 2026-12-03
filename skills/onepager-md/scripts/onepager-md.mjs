#!/usr/bin/env node
// onepager-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderSheet, renderPreview } from './lib/render.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER, LAYOUTS, LAYOUT_IDS, DEFAULT_LAYOUT } from './lib/papers.mjs';
import { ICON_IDS } from './lib/icons.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `onepager-md ${VERSION}: product notes to a one-page sales sheet

Usage:
  onepager-md validate <sheet.json>
  onepager-md render   <sheet.json> [--theme <id>] [--layout <id>] [--paper a4|letter] [--out sheet.html | --out-dir dir]
  onepager-md preview  <sheet.json> [--themes a,b] [--layout <id>] [--paper a4|letter] [--out previews.html]
  onepager-md fit      <sheet.json> [--theme <id>] [--layout <id>] [--paper a4|letter]   (needs Playwright)
  onepager-md pdf      <sheet.html> [--out sheet.pdf]                                    (needs Playwright)
  onepager-md png      <sheet.html> [--out sheet.png]                                    (needs Playwright)
  onepager-md themes | layouts | icons
  onepager-md help | --version

Themes:  ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Layouts: ${LAYOUT_IDS.join(', ')} (default ${DEFAULT_LAYOUT})
Paper:   ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER}); the social layout is 1200 x 1500 px
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const baseDir = path.dirname(path.resolve(file));
  const { errors, warnings } = validate(doc, { baseDir });
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return { doc, baseDir };
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: sheet.json -> sheet.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.(json|html?)$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function choices(args, doc) {
  return {
    theme: option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME,
    paper: option(args.paper, PAPER_IDS, 'paper') || doc.paper || DEFAULT_PAPER,
    layout: option(args.layout, LAYOUT_IDS, 'layout') || doc.layout || DEFAULT_LAYOUT,
  };
}

const describe = (report) =>
  report.map((r) => `${r.sheet === 'page' ? 'page' : r.sheet}: text at ${Math.round(r.scale * 100)}%${r.fits ? '' : ' (too full)'}`).join(', ');

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      checked(file);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const { doc, baseDir } = checked(file);
      const { theme, paper, layout } = choices(args, doc);
      let out = nextTo(file, '.html');
      if (typeof args.out === 'string') out = args.out;
      else if (typeof args['out-dir'] === 'string') out = path.join(args['out-dir'], path.basename(out));
      else if (args.out === true || args['out-dir'] === true) throw new UsageError('--out and --out-dir need a path.');
      write(out, renderSheet(doc, { theme, paper, layout, webfonts, baseDir }));
      const size = layout === 'social' ? '1200 x 1500 px' : PAPERS[paper].label;
      process.stdout.write(`wrote ${out}: ${LAYOUTS[layout].label}, theme ${theme}, ${size}\n`);
      return;
    }
    case 'preview': {
      const { doc, baseDir } = checked(file);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : THEME_IDS;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const { paper, layout } = choices(args, doc);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, paper, layout, webfonts, baseDir }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'fit': {
      const { doc, baseDir } = checked(file);
      const { theme, paper, layout } = choices(args, doc);
      const { measure, cutAdvice } = await import('./lib/pdf.mjs');
      const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'onepager-md-')), 'fit.html');
      fs.writeFileSync(tmp, renderSheet(doc, { theme, paper, layout, webfonts, baseDir }));
      const report = await measure(tmp);
      process.stdout.write(`${LAYOUTS[layout].label}, theme ${theme}: ${describe(report)}\n`);
      const advice = cutAdvice(report);
      if (advice) throw new Error(advice);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf, cutAdvice } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.pdf');
      const { pages, report } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}; ${describe(report)}\n`);
      const advice = cutAdvice(report);
      if (advice) throw new Error(advice);
      return;
    }
    case 'png': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPng, cutAdvice } = await import('./lib/pdf.mjs');
      const base = typeof args.out === 'string' ? args.out.replace(/\.png$/i, '') : nextTo(file, '');
      const { files, report } = await htmlToPng(file, base);
      process.stdout.write(`wrote ${files.join(', ')}; ${describe(report)}\n`);
      const advice = cutAdvice(report);
      if (advice) throw new Error(advice);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(11)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    case 'layouts': {
      for (const id of LAYOUT_IDS) process.stdout.write(`${id.padEnd(13)} ${LAYOUTS[id].label}: ${LAYOUTS[id].note}\n`);
      return;
    }
    case 'icons': {
      process.stdout.write(`${ICON_IDS.join('\n')}\n`);
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
