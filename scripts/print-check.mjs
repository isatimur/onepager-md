// Prove the print layout: render every example in every theme, on every paper, in the
// one-pager and leave-behind layouts. Print each to PDF in Chromium and require the right
// page count (1 and 2) with text at a readable size. Then check the social image fits
// at 1200 x 1500 px in every theme.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderSheet } from '../skills/onepager-md/scripts/lib/render.mjs';
import { validate } from '../skills/onepager-md/scripts/lib/validate.mjs';
import { PAPER_IDS, LAYOUTS, MIN_SCALE } from '../skills/onepager-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/onepager-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
const exDir = path.join(root, 'examples');
mkdirSync(outDir, { recursive: true });

const examples = readdirSync(exDir).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1300, height: 1600 } });
let failures = 0;
let total = 0;

async function check(name, html, expectPages, { pdf = true } = {}) {
  writeFileSync(path.join(outDir, `${name}.html`), html);
  await openCard(page, path.join(outDir, `${name}.html`));
  const info = await page.evaluate(() => ({
    fit: document.documentElement.dataset.fit,
    report: JSON.parse(document.documentElement.dataset.report || '[]'),
  }));
  let pages = expectPages;
  if (pdf) {
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    pages = countPdfPages(await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true }));
    await page.emulateMedia({ media: 'screen' });
  }
  const minScale = Math.min(...info.report.map((r) => r.scale));
  const ok = pages === expectPages && info.fit === 'ok' && info.report.length === expectPages && minScale >= MIN_SCALE;
  total++;
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} page${pages === 1 ? '' : 's'}, fit=${info.fit}, scale=${info.report.map((r) => r.scale).join('/')}${ok ? '' : ` cut=${info.report.map((r) => r.cut.join('+')).join('/')}`}`);
}

for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(exDir, file), 'utf8'));
  const { errors } = validate(doc, { baseDir: exDir });
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const base = path.basename(file, '.json');
  for (const theme of THEME_IDS) {
    for (const layout of ['onepager', 'leave-behind']) {
      for (const paper of PAPER_IDS) {
        await check(`${base}-${theme}-${layout}-${paper}`, renderSheet(doc, { theme, paper, layout, baseDir: exDir }), LAYOUTS[layout].pages);
      }
    }
    await check(`${base}-${theme}-social`, renderSheet(doc, { theme, layout: 'social', baseDir: exDir }), 1, { pdf: false });
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts fit their pages at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
