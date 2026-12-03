// Engine tests: validation, rendering, layouts, logos, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validate, LIMITS, REQUIRED, COUNTS, FIELDS } from '../skills/onepager-md/scripts/lib/validate.mjs';
import { renderSheet, renderPreview, LABELS } from '../skills/onepager-md/scripts/lib/render.mjs';
import { textDir, langDir, esc, monogram } from '../skills/onepager-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS, LAYOUT_IDS, SOCIAL } from '../skills/onepager-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/onepager-md/scripts/themes/index.mjs';
import { ICONS, ICON_IDS, iconSvg } from '../skills/onepager-md/scripts/lib/icons.mjs';
import { root, exDir, exampleFiles, loadExample, base } from './helpers.mjs';

const errs = (doc, opts) => validate(doc, opts).errors.join('\n');

test('there are at least five examples, every one valid, one in Portuguese, all five themes and three layouts in use', () => {
  assert.ok(exampleFiles.length >= 5);
  const docs = exampleFiles.map(loadExample);
  exampleFiles.forEach((f, i) => assert.deepEqual(validate(docs[i], { baseDir: exDir }).errors, [], f));
  assert.ok(docs.some((d) => /^pt/.test(d.lang)));
  assert.deepEqual([...new Set(docs.map((d) => d.theme))].sort(), [...THEME_IDS].sort());
  assert.deepEqual([...new Set(docs.map((d) => d.layout))].sort(), [...LAYOUT_IDS].sort());
});

test('examples invent no numbers, quotes or logos', () => {
  for (const f of exampleFiles) {
    const doc = loadExample(f);
    for (const p of doc.proof || []) assert.equal(p.kind, 'fact', `${f}: examples use facts only, never invented stats or quotes`);
  }
});

test('validate: a small valid document passes with no warnings about it', () => {
  const { errors } = validate(base());
  assert.deepEqual(errors, []);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  for (const key of REQUIRED) {
    const d = base();
    delete d[key];
    assert.match(errs(d), new RegExp(`"${key}" is required`), key);
  }
  assert.match(errs({ ...base(), colour: 'red' }), /unknown field "colour"/);
  assert.match(errs({ ...base(), name: '  ' }), /"name" is required and must be non-empty/);
  assert.match(errs({ ...base(), headline: 'x'.repeat(91) }), /91 characters; the limit is 90/);
  assert.match(errs({ ...base(), theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ ...base(), paper: 'a3' }), /"paper" is "a3"/);
  assert.match(errs({ ...base(), layout: 'poster' }), /"layout" is "poster"/);
  assert.match(errs({ ...base(), lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...base(), subhead: 5 }), /"subhead" must be text/);
  assert.match(errs([]), /one JSON object/);
  assert.match(errs(null), /one JSON object/);
});

test('validate: three to six features, each with a title and text and a known icon', () => {
  const [lo, hi] = COUNTS.features;
  const f = (n) => Array.from({ length: n }, (_, i) => ({ title: `T${i}`, text: `x${i}` }));
  assert.match(errs({ ...base(), features: f(lo - 1) }), /2 items; use 3 to 6/);
  assert.match(errs({ ...base(), features: f(hi + 1) }), /7 items; use 3 to 6/);
  assert.equal(errs({ ...base(), features: f(hi) }), '');
  assert.match(errs({ ...base(), features: 'x' }), /"features" must be a list/);
  assert.match(errs({ ...base(), features: [...f(2), { title: 'T' }] }), /features\[2\]\.text is required/);
  assert.match(errs({ ...base(), features: [...f(2), { title: 'T', text: 'x', icon: 'rocket' }] }), /icon is "rocket"/);
  assert.match(errs({ ...base(), features: [...f(2), { title: 'T', text: 'x', size: 1 }] }), /unknown field "size"/);
});

test('validate: proof is only what the user gives, and a quote needs a name', () => {
  assert.equal(errs({ ...base(), proof: [{ kind: 'stat', value: '4,200', label: 'orders shipped' }, { kind: 'fact', text: 'Made in Porto' }, { kind: 'quote', text: 'Great.', by: 'Ana Costa', role: 'Owner' }] }), '');
  assert.match(errs({ ...base(), proof: [{ kind: 'quote', text: 'Great.' }] }), /a quote needs "by"/);
  assert.match(errs({ ...base(), proof: [{ kind: 'quote', text: 'Great.', by: '  ' }] }), /a quote needs "by"/);
  assert.match(errs({ ...base(), proof: [{ kind: 'stat', value: '9' }] }), /label is required/);
  assert.match(errs({ ...base(), proof: [{ kind: 'logo', text: 'x' }] }), /kind is "logo"/);
  assert.match(errs({ ...base(), proof: [{ kind: 'fact', text: 'x', by: 'y' }] }), /unknown field "by" for a fact/);
  assert.match(errs({ ...base(), proof: Array.from({ length: 5 }, () => ({ kind: 'fact', text: 'x' })) }), /5 items; the limit is 4/);
});

test('validate: pricing, cta, contact and qr', () => {
  assert.equal(errs({ ...base(), pricing: [{ name: 'Solo', price: 'Free', features: ['a', 'b'], featured: true }] }), '');
  assert.match(errs({ ...base(), pricing: [{ name: 'Solo' }] }), /pricing\[0\]\.price is required/);
  assert.match(errs({ ...base(), pricing: Array.from({ length: 4 }, () => ({ name: 'a', price: '1' })) }), /4 tiers; the limit is 3/);
  assert.match(errs({ ...base(), pricing: [{ name: 'a', price: '1', features: ['1', '2', '3', '4', '5'] }] }), /5 lines; the limit is 4/);
  assert.match(errs({ ...base(), cta: { label: 'Go', url: 'ftp://x.example' } }), /cta\.url must be a full web address/);
  assert.match(errs({ ...base(), cta: { label: 'Go', url: 'tidewell.example' } }), /cta\.url must be a full web address/);
  assert.match(errs({ ...base(), cta: { label: 'Go', url: `https://x.example/${'a'.repeat(200)}` } }), /bytes; the limit is 200/);
  assert.match(errs({ ...base(), cta: {} }), /cta\.label is required/);
  assert.match(errs({ ...base(), contact: { email: 'nope' } }), /does not look like an email/);
  assert.match(errs({ ...base(), contact: { fax: '1' } }), /unknown field "fax"/);
  assert.match(errs({ ...base(), qr: 'yes' }), /"qr" must be true or false/);
  assert.match(errs({ ...base(), qr: true, cta: { label: 'Go' } }), /needs cta\.url/);
});

test('validate: labels', () => {
  assert.equal(errs({ ...base(), labels: { pricing: 'Apoie a horta' } }), '');
  assert.match(errs({ ...base(), labels: { footer: 'x' } }), /labels: unknown field "footer"/);
  assert.match(errs({ ...base(), labels: { pricing: '' } }), /labels\.pricing is required and must be non-empty/);
});

test('validate: a logo must be an image file that exists, an https URL, or a data: image', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'onepager-logo-'));
  fs.writeFileSync(path.join(dir, 'logo.png'), Buffer.from('89504e470d0a1a0a', 'hex'));
  assert.equal(errs({ ...base(), logo: 'logo.png' }, { baseDir: dir }), '');
  assert.match(errs({ ...base(), logo: 'missing.png' }, { baseDir: dir }), /file missing\.png not found/);
  assert.match(errs({ ...base(), logo: 'logo.gif' }, { baseDir: dir }), /must be a \.png/);
  assert.equal(errs({ ...base(), logo: 'https://x.example/logo.svg' }), '');
  assert.equal(errs({ ...base(), logo: 'data:image/png;base64,iVBORw0KGgo=' }), '');
  assert.match(errs({ ...base(), logo: 5 }), /"logo" must be/);
  fs.writeFileSync(path.join(dir, 'big.png'), Buffer.alloc(301 * 1024));
  assert.match(errs({ ...base(), logo: 'big.png' }, { baseDir: dir }), /over 300 KB/);
});

test('validate: warnings advise, they do not block', () => {
  const none = validate(base());
  assert.ok(none.warnings.some((w) => /no proof points/.test(w)));
  const noUrl = validate({ ...base(), cta: { label: 'Call us' } });
  assert.ok(noUrl.warnings.some((w) => /no QR code/.test(w)));
  const social = validate({ ...base(), layout: 'social', features: Array.from({ length: 6 }, (_, i) => ({ title: `T${i}`, text: 'x' })), pricing: [{ name: 'a', price: '1' }] });
  assert.ok(social.warnings.some((w) => /shows 4 features/.test(w)));
  assert.ok(social.warnings.some((w) => /leaves out pricing/.test(w)));
});

test('limits count characters, not UTF-16 units', () => {
  assert.equal(errs({ ...base(), name: '🌱'.repeat(60) }), '');
  assert.match(errs({ ...base(), name: '🌱'.repeat(61) }), /61 characters/);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/onepager-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/onepager-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/onepager-md.schema.json to skills/onepager-md/schema.json');
  const s = JSON.parse(a);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.properties.layout.enum, LAYOUT_IDS);
  assert.deepEqual(s.properties.features.items.properties.icon.enum, ICON_IDS);
  assert.deepEqual(s.required, REQUIRED);
  assert.deepEqual(Object.keys(s.properties), FIELDS);
  const p = s.properties;
  assert.equal(p.name.maxLength, LIMITS.name);
  assert.equal(p.headline.maxLength, LIMITS.headline);
  assert.equal(p.subhead.maxLength, LIMITS.subhead);
  assert.equal(p.problem.maxLength, LIMITS.problem);
  assert.equal(p.solution.maxLength, LIMITS.solution);
  assert.equal(p.features.minItems, COUNTS.features[0]);
  assert.equal(p.features.maxItems, COUNTS.features[1]);
  assert.equal(p.proof.maxItems, COUNTS.proof[1]);
  assert.equal(p.pricing.maxItems, COUNTS.pricing[1]);
  const ft = p.features.items.properties;
  assert.equal(ft.title.maxLength, LIMITS.feature.title);
  assert.equal(ft.text.maxLength, LIMITS.feature.text);
  const [stat, quote, fact] = p.proof.items.oneOf.map((o) => o.properties);
  assert.equal(stat.value.maxLength, LIMITS.stat.value);
  assert.equal(stat.label.maxLength, LIMITS.stat.label);
  assert.equal(quote.text.maxLength, LIMITS.quote.text);
  assert.equal(quote.by.maxLength, LIMITS.quote.by);
  assert.equal(quote.role.maxLength, LIMITS.quote.role);
  assert.equal(fact.text.maxLength, LIMITS.fact.text);
  assert.deepEqual(p.proof.items.oneOf[1].required, ['kind', 'text', 'by']);
  const tier = p.pricing.items.properties;
  assert.equal(tier.name.maxLength, LIMITS.tier.name);
  assert.equal(tier.price.maxLength, LIMITS.tier.price);
  assert.equal(tier.note.maxLength, LIMITS.tier.note);
  assert.equal(tier.features.maxItems, LIMITS.tier.features);
  assert.equal(p.cta.properties.label.maxLength, LIMITS.cta.label);
  for (const [k, max] of Object.entries(LIMITS.contact)) assert.equal(p.contact.properties[k].maxLength, max, k);
  for (const k of Object.keys(p.labels.properties)) assert.equal(p.labels.properties[k].maxLength, LIMITS.label, k);
});

test('render: the right pages for each layout, at the right size, with theme CSS and the fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const p = PAPERS[paper];
      const one = renderSheet(base(), { theme, paper, layout: 'onepager' });
      assert.match(one, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((one.match(/<article class="sheet /g) || []).length, 1);
      assert.match(one, new RegExp(`class="sheet theme-${theme} layout-onepager"`));
      const two = renderSheet(base(), { theme, paper, layout: 'leave-behind' });
      assert.equal((two.match(/<article class="sheet /g) || []).length, 2);
      assert.match(two, /side-front/);
      assert.match(two, /side-back/);
    }
    const social = renderSheet(base(), { theme, layout: 'social' });
    assert.match(social, new RegExp(`@page\\{size:${SOCIAL.w}px ${SOCIAL.h}px;margin:0\\}`));
    assert.match(social, new RegExp(`--w:${SOCIAL.w}px;--h:${SOCIAL.h}px`));
  }
  const html = renderSheet(base());
  assert.match(html, /data-fit="pending"/);
  assert.match(html, /<title>Tidewell: Coffee, roasted the week you drink it\.<\/title>/);
  assert.match(html, /MIN=0\.8/);
});

test('render: options override the document; unknown values throw', () => {
  assert.match(renderSheet({ ...base(), theme: 'startup' }), /class="sheet theme-startup /);
  assert.match(renderSheet({ ...base(), theme: 'startup' }, { theme: 'editorial' }), /class="sheet theme-editorial /);
  assert.match(renderSheet({ ...base(), layout: 'social' }), /layout-social/);
  assert.match(renderSheet({ ...base(), layout: 'social' }, { layout: 'onepager' }), /layout-onepager/);
  assert.throws(() => renderSheet(base(), { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSheet(base(), { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderSheet(base(), { layout: 'poster' }), /unknown layout/);
  assert.doesNotMatch(renderSheet(base(), { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSheet(base()), /fonts\.googleapis/);
});

test('render: optional parts appear only when given, and nothing is invented', () => {
  const html = renderSheet(base());
  assert.doesNotMatch(html, /class="proof"/);
  assert.doesNotMatch(html, /class="pricing"/);
  assert.doesNotMatch(html, /class="contact"/);
  assert.doesNotMatch(html, /class="p-quote"|class="p-stat"/);
  assert.doesNotMatch(html, /class="problem"/);
  const full = renderSheet({
    ...base(),
    problem: 'A problem.',
    proof: [{ kind: 'stat', value: '12', label: 'cafes' }, { kind: 'quote', text: 'Good.', by: 'Ana Costa', role: 'Owner' }, { kind: 'fact', text: 'Fact.' }],
    pricing: [{ name: 'Bag', price: '9', featured: true }],
    contact: { email: 'a@b.example' },
  });
  for (const cls of ['problem', 'proof', 'pricing', 'contact', 'p-stat', 'p-quote', 'p-fact', 'tier featured']) assert.match(full, new RegExp(`class="${cls}`), cls);
  assert.match(full, /<cite dir="auto">Ana Costa, Owner<\/cite>/);
});

test('render: features show their icon, or their number when there is none', () => {
  const html = renderSheet(base());
  assert.equal((html.match(/<i class="num">/g) || []).length, 1);
  assert.match(html, /<i class="num">01<\/i>/);
  assert.equal((html.match(/class="ic-svg"/g) || []).length, 2);
});

test('render: social shows the first four features and no pricing', () => {
  const six = { ...base(), features: Array.from({ length: 6 }, (_, i) => ({ title: `Feat${i}`, text: 'x' })), pricing: [{ name: 'a', price: '1' }] };
  const html = renderSheet(six, { layout: 'social' });
  assert.equal((html.match(/<li class="f">/g) || []).length, 4);
  assert.doesNotMatch(html, /class="pricing"/);
});

test('render: the logo is inlined from a file, or falls back to a monogram', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'onepager-logo-'));
  fs.writeFileSync(path.join(dir, 'mark.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1"/></svg>');
  const withLogo = renderSheet({ ...base(), logo: 'mark.svg' }, { baseDir: dir });
  assert.match(withLogo, /<img class="logo" src="data:image\/svg\+xml;base64,/);
  assert.doesNotMatch(withLogo, /class="mono"/);
  const missing = renderSheet({ ...base(), logo: 'nope.svg' }, { baseDir: dir });
  assert.match(missing, /class="mono"[^>]*>TI</);
  assert.match(renderSheet(base()), /class="mono" aria-hidden="true">TI</);
  assert.equal(monogram('Lindqvist & Partners'), 'LP');
  assert.equal(monogram('Associação Horta Viva'), 'AH');
  assert.equal(monogram('Lumo'), 'LU');
  assert.equal(monogram('東京工房'), '東京');
});

test('render: section labels follow the language, and the user can override them', () => {
  for (const lang of Object.keys(LABELS)) {
    const html = renderSheet({ ...base(), lang, problem: 'P' });
    assert.match(html, new RegExp(`>${esc(LABELS[lang].problem)}<`), lang);
  }
  assert.match(renderSheet({ ...base(), lang: 'pt-PT', problem: 'P' }), /O problema/);
  assert.match(renderSheet({ ...base(), lang: 'sv', problem: 'P' }), /The problem/);
  assert.match(renderSheet({ ...base(), lang: 'sv', problem: 'P', labels: { problem: 'Problemet' } }), />Problemet</);
});

test('preview: one figure per theme, with labels, for any layout', () => {
  const html = renderPreview(base());
  assert.equal((html.match(/<figure class="pvcol">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base(), { themes: ['startup'] }).match(/<figure/g) || []).length, 1);
  assert.equal((renderPreview(base(), { layout: 'leave-behind', themes: ['saas'] }).match(/<article/g) || []).length, 2);
  assert.match(renderPreview(base(), { layout: 'social', themes: ['saas'] }), /layout-social/);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = {
    name: 'مخبز النهر',
    headline: 'خبز طازج كل صباح',
    solution: 'نخبز يوميا ونوصل إلى بابك.',
    features: [{ title: 'طازج', text: 'من الفرن إلى الباب.' }, { title: 'سريع', text: 'خلال ساعة.' }, { title: 'بسيط', text: 'اطلب بنقرة.' }],
    cta: { label: 'اطلب الآن', url: 'https://nahr.example/order' },
    lang: 'ar',
  };
  assert.deepEqual(validate(ar).errors, []);
  const html = renderSheet(ar);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 dir="auto">خبز طازج كل صباح<\/h1>/);
  const jp = renderSheet({ ...ar, lang: 'ja', name: '東京工房', headline: '手仕事のパンを毎朝。', solution: '毎日焼いてお届けします。' });
  assert.match(jp, /<h1 dir="auto">手仕事のパンを毎朝。<\/h1>/);
  assert.match(jp, /<html lang="ja" dir="ltr"/);
  const ru = renderSheet({ ...ar, lang: 'ru', name: 'Пекарня', headline: 'Свежий хлеб каждое утро' });
  assert.match(ru, /Свежий хлеб каждое утро/);
  assert.match(renderSheet({ ...ar, lang: 'pt-PT', name: 'Associação Horta Viva' }), /Associação Horta Viva/);
});

test('every theme has an id, label, mood, fonts, a QR colour and CSS scoped to itself', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2, `${id}.fonts`);
    assert.ok(t.qr?.dark && t.qr?.light, `${id}.qr`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  const fonts = THEME_IDS.map((id) => THEMES[id].fonts[0]);
  assert.equal(new Set(fonts).size, THEME_IDS.length, 'each theme has its own headline font');
});

test('icons: every id draws something, unknown ids draw nothing', () => {
  assert.ok(ICON_IDS.length >= 16);
  for (const id of ICON_IDS) assert.match(iconSvg(id), /^<svg .*<(path|circle|rect)/, id);
  assert.equal(iconSvg('rocket'), '');
  assert.equal(iconSvg('constructor'), '');
  assert.equal(iconSvg(undefined), '');
  assert.equal(Object.keys(ICONS).length, ICON_IDS.length);
});
