// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme, in the example's own layout
//   site/shots/<example>.jpg              each example in its own theme (and <example>-back.jpg for a leave-behind)
//   site/shots/theme-<theme>.jpg          the first example in every theme, for the themes gallery
//   site/sitemap.xml                      the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheet } from '../skills/onepager-md/scripts/lib/render.mjs';
import { validate } from '../skills/onepager-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/onepager-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/onepager-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exSrc = path.join(root, 'examples');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(exSrc).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const docs = {};
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(exSrc, file), 'utf8'));
  const { errors } = validate(doc, { baseDir: exSrc });
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[name] = doc;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderSheet(doc, { theme, baseDir: exSrc }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(
  pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`),
);
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1300, height: 1600 }, deviceScaleFactor: 1.5 });
  const first = path.basename(examples[0], '.json');
  const jobs = [];
  for (const name of Object.keys(docs)) jobs.push({ page: pages.find((p) => p.name === name && p.theme === (docs[name].theme || 'saas')), target: name });
  for (const theme of THEME_IDS) jobs.push({ page: pages.find((p) => p.name === first && p.theme === theme), target: `theme-${theme}` });
  for (const job of jobs) {
    await openCard(page, job.page.out);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${job.page.out}: the text does not fit the page`);
    const sheets = await page.$$('.sheet');
    for (let i = 0; i < sheets.length; i++) {
      const file = `${job.target}${i === 0 ? '' : '-back'}.jpg`;
      await sheets[i].screenshot({ path: path.join(shotDir, file), type: 'jpeg', quality: 86 });
      console.log(`shot site/shots/${file}`);
    }
  }
  await browser.close();
}
