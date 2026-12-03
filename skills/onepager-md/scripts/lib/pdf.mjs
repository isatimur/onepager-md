// Optional exports: PDF, PNG and a fit report. These use Playwright only when it
// is already installed; the engine never depends on it.

import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** Find Playwright: PLAYWRIGHT_PATH, a local install, or a global one. Null when absent. */
export function findPlaywright() {
  const require = createRequire(path.join(process.cwd(), 'noop.js'));
  const globalModules = path.join(path.dirname(path.dirname(process.execPath)), 'lib', 'node_modules');
  const candidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    path.join(globalModules, 'playwright'),
    path.join(globalModules, '@playwright/cli/node_modules/playwright'),
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch {
      /* try the next one */
    }
  }
  return null;
}

/** Count pages in a PDF buffer. */
export function countPdfPages(buf) {
  return (buf.toString('latin1').match(/\/Type\s*\/Page(?![a-z])/g) || []).length;
}

const NEEDS_PLAYWRIGHT =
  'this needs Playwright, which is not installed. Open the HTML file in a browser and print to PDF ' +
  '(margins: none, background graphics: on), or run: npm i -D playwright && npx playwright install chromium';

/** Open an HTML file, wait for fonts and the fit script, and hand the page to fn. */
async function withPage(htmlFile, fn, { scale = 1, viewport = { width: 1300, height: 1600 } } = {}) {
  const pw = findPlaywright();
  if (!pw) throw new Error(NEEDS_PLAYWRIGHT);
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
    await page.goto(pathToFileURL(path.resolve(htmlFile)).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.documentElement.dataset.fit !== 'pending');
    const report = JSON.parse(await page.evaluate(() => document.documentElement.dataset.report || '[]'));
    return await fn(page, report);
  } finally {
    await browser.close();
  }
}

/** Sections to cut, in plain words, from a fit report. Empty when everything fits. */
export function cutAdvice(report) {
  const bad = report.filter((r) => !r.fits);
  if (!bad.length) return '';
  return bad
    .map((r) => `${r.sheet === 'page' ? 'the page' : `the ${r.sheet}`} is too full at the smallest readable size; cut or shorten: ${r.cut.join(', ') || 'the longest section'}`)
    .join('; ');
}

/** Measure how a rendered file fits its pages. */
export function measure(htmlFile) {
  return withPage(htmlFile, (_page, report) => report);
}

/** Print an HTML file to PDF at the page size from its @page rule. */
export function htmlToPdf(htmlFile, pdfFile) {
  return withPage(htmlFile, async (page, report) => {
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    const buf = await page.pdf({ path: pdfFile, preferCSSPageSize: true, printBackground: true });
    return { pages: countPdfPages(buf), report };
  });
}

/**
 * Save each sheet as a PNG. A social sheet is exactly 1200 x 1500 pixels.
 * Paper sheets are drawn at twice the pixel density, so print text stays sharp.
 * Returns the files written, in page order.
 */
export function htmlToPng(htmlFile, pngBase) {
  const social = /class="sheet [^"]*layout-social/.test(fs.readFileSync(htmlFile, 'utf8'));
  return withPage(
    htmlFile,
    async (page, report) => {
      const sheets = await page.$$('.sheet');
      const sides = await Promise.all(sheets.map((s) => s.getAttribute('data-side')));
      const files = [];
      for (let i = 0; i < sheets.length; i++) {
        const file = sheets.length === 1 ? `${pngBase}.png` : `${pngBase}-${sides[i]}.png`;
        await sheets[i].screenshot({ path: file });
        files.push(file);
      }
      return { files, report, social };
    },
    { scale: social ? 1 : 2 },
  );
}
