// The QR encoder comes from menu-md (https://github.com/isatimur/menu-md).
// It is checked against an independent decoder, jsQR (a dev dependency).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { qrMatrix, qrSvg } from '../skills/onepager-md/scripts/lib/qr.mjs';
import { renderSheet } from '../skills/onepager-md/scripts/lib/render.mjs';
import { base } from './helpers.mjs';

let jsQR = null;
try {
  jsQR = (await import('jsqr')).default;
} catch {
  /* jsqr not installed: the decode tests skip */
}

function decode(matrix, scale = 4) {
  const quiet = 4;
  const n = (matrix.length + quiet * 2) * scale;
  const px = new Uint8ClampedArray(n * n * 4).fill(255);
  matrix.forEach((row, y) => row.forEach((dark, x) => {
    if (!dark) return;
    for (let dy = 0; dy < scale; dy++) {
      for (let dx = 0; dx < scale; dx++) {
        const i = (((y + quiet) * scale + dy) * n + (x + quiet) * scale + dx) * 4;
        px[i] = px[i + 1] = px[i + 2] = 0;
      }
    }
  }));
  return jsQR(px, n, n);
}

const SAMPLES = [
  'https://x.co',
  'https://fieldnote.example/start',
  'https://isatimur.github.io/onepager-md/examples/fieldnote-saas.html',
  'https://hortaviva.example/voluntariado?origem=folheto&ref=ação',
  `https://onepager.example/${'a'.repeat(120)}`,
  `https://onepager.example/${'b'.repeat(170)}`,
];

for (const text of SAMPLES) {
  test(`QR decodes back to the same text (${text.length} chars)`, { skip: !jsQR && 'jsqr not installed' }, () => {
    const result = decode(qrMatrix(text));
    assert.ok(result, 'decoder found no QR code');
    assert.equal(result.data, text);
  });
}

test('QR picks the smallest version that fits', () => {
  assert.equal(qrMatrix('https://x.co').length, 21); // version 1
  assert.equal(qrMatrix(`https://onepager.example/${'b'.repeat(170)}`).length, 57); // version 10
});

test('QR rejects text longer than version 10 holds', () => {
  assert.throws(() => qrMatrix('x'.repeat(214)), /too long/);
});

test('QR SVG has a quiet zone and a light tile', () => {
  const svg = qrSvg('https://x.co');
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.includes('viewBox="0 0 29 29"'));
  assert.ok(svg.includes('fill="#fff"'));
});

test('the sheet carries a QR code for cta.url, and none without it or with qr:false', () => {
  assert.match(renderSheet(base()), /class="qr-svg"/);
  assert.doesNotMatch(renderSheet({ ...base(), qr: false }), /class="qr-svg"/);
  const noUrl = { ...base(), cta: { label: 'Call us' } };
  assert.doesNotMatch(renderSheet(noUrl), /class="qr-svg"/);
});
