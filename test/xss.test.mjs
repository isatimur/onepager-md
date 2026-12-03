// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and layout;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSheet, renderPreview } from '../skills/onepager-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/onepager-md/scripts/themes/index.mjs';
import { LAYOUT_IDS } from '../skills/onepager-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<a href="javascript:alert(1)">x</a>',
  '&lt;script&gt; already escaped &amp; stays text',
];

const ALLOWED_TAGS = new Set(['html', 'head', 'meta', 'title', 'link', 'style', 'script', 'body', 'main', 'div', 'article', 'header', 'footer', 'section', 'figure', 'figcaption',
  'h1', 'h2', 'h3', 'p', 'ul', 'li', 'span', 'i', 'b', 'q', 'cite', 'img', 'svg', 'path', 'circle', 'rect']);

/** The only <script> is the fit script; no tag has an on* handler; no tag we did not write. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  const noCode = html.replace(/<style>[\s\S]*?<\/style>/, '<style></style>').replace(/<script>[\s\S]*?<\/script>/, '<script></script>').replace(/<link\b[^>]*>/g, '');
  for (const [tag, name] of [...noCode.matchAll(/<([a-z][a-z0-9]*)\b[^>]*>/gi)].map((m) => [m[0], m[1].toLowerCase()])) {
    assert.ok(ALLOWED_TAGS.has(name), `${label}: unexpected <${name}> in ${tag.slice(0, 80)}`);
    // Look at attribute names only: drop quoted values, which hold escaped text.
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  // We never write an href or a src that is not a data: image or the https logo.
  for (const [tag] of noCode.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\s(href|xlink:href|action|formaction)\s*=/i, `${label}: link attribute in ${tag.slice(0, 80)}`);
  }
  // Our own <img> is only ever the logo, and only from a data: URL here.
  for (const [tag] of noCode.matchAll(/<img\b[^>]*>/gi)) assert.match(tag, /^<img class="logo" src="data:image\//, `${label}: foreign <img> ${tag.slice(0, 80)}`);
}

/** A document with `attack` in the field a setter writes. */
const FIELDS = {
  name: (d, a) => (d.name = a),
  headline: (d, a) => (d.headline = a),
  subhead: (d, a) => (d.subhead = a),
  problem: (d, a) => (d.problem = a),
  solution: (d, a) => (d.solution = a),
  'feature title': (d, a) => (d.features[0].title = a),
  'feature text': (d, a) => (d.features[0].text = a),
  'feature icon': (d, a) => (d.features[0].icon = a),
  'stat': (d, a) => (d.proof = [{ kind: 'stat', value: a, label: a }]),
  'quote': (d, a) => (d.proof = [{ kind: 'quote', text: a, by: a, role: a }]),
  'fact': (d, a) => (d.proof = [{ kind: 'fact', text: a }]),
  'tier': (d, a) => (d.pricing = [{ name: a, price: a, note: a, features: [a], featured: true }]),
  'cta label': (d, a) => (d.cta.label = a),
  'cta url': (d, a) => (d.cta.url = a),
  'contact': (d, a) => (d.contact = { email: a, phone: a, web: a, address: a }),
  'labels': (d, a) => (d.labels = { problem: a, solution: a, features: a, pricing: a, contact: a }),
  'lang': (d, a) => (d.lang = a),
  'logo': (d, a) => (d.logo = a),
};

const fresh = () => ({
  name: 'N',
  headline: 'H',
  problem: 'P',
  solution: 'S',
  features: [{ title: 'a', text: 'b' }, { title: 'c', text: 'd' }, { title: 'e', text: 'f' }],
  pricing: [{ name: 'x', price: '1' }],
  contact: { email: 'a@b.example' },
  cta: { label: 'Go', url: 'https://x.example/' },
});

test('attack strings in every field, theme and layout are escaped', () => {
  for (const attack of ATTACKS) {
    for (const [field, set] of Object.entries(FIELDS)) {
      const doc = fresh();
      set(doc, attack);
      for (const theme of THEME_IDS) {
        for (const layout of LAYOUT_IDS) assertSafe(renderSheet(doc, { theme, layout }), `${field}/${theme}/${layout}: ${attack}`);
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSheet({ ...fresh(), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('a logo URL cannot break out of the src attribute', () => {
  const html = renderSheet({ ...fresh(), logo: 'https://x.example/a" onerror="alert(1)' });
  assert.match(html, /src="https:\/\/x\.example\/a&quot; onerror=&quot;alert\(1\)"/);
  assert.doesNotMatch(html.replace(/"[^"]*"/g, '""'), /\sonerror\s*=/);
});

test('a javascript: call-to-action URL is never shown or linked', () => {
  const html = renderSheet({ ...fresh(), cta: { label: 'Go', url: 'javascript:alert(1)' } });
  assert.doesNotMatch(html, /javascript:/i);
  assert.doesNotMatch(html, /class="qr-svg"/);
});

test('preview escapes too', () => {
  const doc = fresh();
  doc.name = ATTACKS[0];
  doc.headline = ATTACKS[1];
  doc.problem = ATTACKS[2];
  doc.features[1].title = ATTACKS[3];
  assertSafe(renderPreview(doc), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', 'javascript:', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      name: text(6), headline: text(12), subhead: text(10), problem: text(10), solution: text(10),
      features: [0, 1, 2].map(() => ({ title: text(4), text: text(8) })),
      proof: [{ kind: 'quote', text: text(8), by: text(3) }, { kind: 'stat', value: text(2), label: text(4) }],
      pricing: [{ name: text(3), price: text(3), note: text(4), features: [text(4)] }],
      cta: { label: text(4), url: `https://x.example/${text(4)}` },
      contact: { email: text(4), phone: text(3), web: text(3), address: text(5) },
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    const layout = LAYOUT_IDS[i % LAYOUT_IDS.length];
    try {
      assertSafe(renderSheet(doc, { theme, layout }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
