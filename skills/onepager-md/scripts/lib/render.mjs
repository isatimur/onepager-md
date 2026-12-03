// Render a one-pager document to one self-contained HTML file.
// The output is print-ready: @page matches the paper, and a small inline
// script fits the text to each page (data-fit="ok" on <html>, or "overflow"
// with the names of the sections to cut in data-report).

import fs from 'node:fs';
import path from 'node:path';
import { esc, langDir, monogram } from './text.mjs';
import { PAPERS, DEFAULT_PAPER, SOCIAL, LAYOUT_IDS, DEFAULT_LAYOUT, MIN_SCALE } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { iconSvg } from './icons.mjs';
import { qrSvg } from './qr.mjs';
import { isWebUrl, logoKind, MAX_LOGO_BYTES } from './validate.mjs';

const MAX_SCALE = 1.12;

export const LABELS = {
  en: { problem: 'The problem', solution: 'What we do', features: 'What you get', pricing: 'Pricing', contact: 'Get in touch' },
  pt: { problem: 'O problema', solution: 'O que fazemos', features: 'O que recebe', pricing: 'Preços', contact: 'Fale connosco' },
  es: { problem: 'El problema', solution: 'Qué hacemos', features: 'Qué obtienes', pricing: 'Precios', contact: 'Contacto' },
  fr: { problem: 'Le problème', solution: 'Ce que nous faisons', features: 'Ce que vous obtenez', pricing: 'Tarifs', contact: 'Contact' },
  de: { problem: 'Das Problem', solution: 'Was wir tun', features: 'Das bekommen Sie', pricing: 'Preise', contact: 'Kontakt' },
};

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#dedcd7;min-height:100vh;padding:40px 16px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.stage{display:flex;flex-wrap:wrap;gap:40px;justify-content:center;align-items:flex-start}
.unit{position:relative;flex:none}
.unit.pv{width:calc(var(--w) * var(--k));height:calc(var(--h) * var(--k))}
.unit.pv .sheet{transform:scale(var(--k));transform-origin:0 0}
.sheet{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  font-size:calc(var(--base) * var(--scale,1));line-height:1.4;font-family:var(--fb);color:var(--ink);background:var(--bg);
  overflow-wrap:anywhere;box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.18);--px:2.6em}
.top,.cta{flex:none}
.body{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;gap:1.2em;padding:1.5em var(--px) 1.3em}
.body>section{flex:none}
.hd{display:flex;align-items:center;gap:.8em}
.logo{display:block;height:2.5em;width:auto;max-width:10em;object-fit:contain}
.mono{display:grid;place-items:center;flex:none;width:2.5em;height:2.5em;font-weight:700;font-size:1em;letter-spacing:.02em;line-height:1}
.nm{font-size:1.05em;font-weight:700;line-height:1.15}
.hero h1{font-size:calc(var(--h1) * var(--h1k,1));line-height:var(--h1lh,1.05);text-wrap:balance}
.hero .sub{font-size:calc(var(--subs,1.15em) * var(--h1k,1));line-height:1.4;max-width:34em;text-wrap:pretty}
.lab{font-size:.74em;font-weight:700;text-transform:uppercase;letter-spacing:.14em;margin-bottom:.55em}
.story{display:grid;grid-template-columns:1fr 1fr;gap:1.8em}
.story.solo{grid-template-columns:1fr}
.story p{font-size:1em;line-height:1.5;text-wrap:pretty}
.fl{list-style:none;display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));gap:1.1em 1.4em}
.fl.n4{--cols:2}
.f h3{font-size:1.02em;line-height:1.2;margin-bottom:.3em}
.f p{font-size:.88em;line-height:1.42}
.ic{display:grid;place-items:center;width:2.3em;height:2.3em;margin-bottom:.6em}
.ic-svg{width:1.35em;height:1.35em;display:block}
.num{font-style:normal;font-weight:700;font-size:.95em;font-variant-numeric:tabular-nums}
.pf{list-style:none;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:1.2em}
.p-stat b{display:block;font-size:2em;line-height:1;font-weight:700;font-variant-numeric:tabular-nums}
.p-stat span{display:block;font-size:.82em;margin-top:.35em;line-height:1.3}
.p-quote q{display:block;font-size:.98em;line-height:1.4;quotes:"\\201C" "\\201D"}
.p-quote cite{display:block;font-size:.8em;font-style:normal;margin-top:.5em}
.p-fact{font-size:.95em;font-weight:600;line-height:1.3}
.tiers{list-style:none;display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:.9em}
.tier{padding:.9em 1em}
.tn{font-size:.95em;line-height:1.2}
.tp{font-size:1.7em;font-weight:700;line-height:1.1;margin:.2em 0 .1em;font-variant-numeric:tabular-nums}
.tnote{font-size:.8em;line-height:1.3}
.tf{list-style:none;margin-top:.6em;font-size:.82em;line-height:1.35}
.tf li{padding-inline-start:1.1em;position:relative}
.tf li::before{content:"";position:absolute;inset-inline-start:0;top:.55em;width:.5em;height:.14em;background:currentColor}
.tf li+li{margin-top:.25em}
.cta{display:flex;align-items:center;gap:1.6em;padding:1.2em var(--px) 1.5em}
.cta .go{min-width:0}
.btn{display:inline-block;font-weight:700;font-size:1.1em;line-height:1.2;padding:.6em 1.1em}
.url{display:block;margin-top:.5em;font-size:.85em;word-break:break-all}
.contact{list-style:none;font-size:.85em;line-height:1.5;margin-inline-start:auto;min-width:0}
.contact .lab{margin-bottom:.35em}
.qr{flex:none;display:block;width:5.6em;height:5.6em;margin-inline-start:0}
.contact+.qr,.go+.qr{margin-inline-start:auto}
.contact~.qr{margin-inline-start:0}
.layout-leave-behind.side-front{--h1k:1.3}
.layout-leave-behind.side-front .story{grid-template-columns:1fr;gap:1.6em;align-content:center}
.layout-leave-behind.side-front .story p{font-size:1.32em;line-height:1.42}
.layout-leave-behind.side-front .body{justify-content:space-around}
.layout-leave-behind.side-back .body{justify-content:flex-start}
.layout-leave-behind.side-back .features{flex:1 1 auto;display:flex;flex-direction:column}
.layout-leave-behind.side-back .fl{--cols:2;gap:1.5em 1.8em;flex:1 1 auto;grid-auto-rows:1fr}
.layout-leave-behind.side-back .pricing{flex:none}
.layout-leave-behind.side-back .f p{font-size:.95em}
.layout-leave-behind.side-back .ic{width:2.6em;height:2.6em}
.layout-leave-behind.side-back .back-head{padding-bottom:.2em}
.layout-social{--px:3em;--h1k:1.55;--subs:1.2em}
.layout-social .fl,.layout-social .fl.n4{--cols:2;gap:1.4em 1.8em}
.layout-social .f p{font-size:.92em}
.layout-social .story p{font-size:1.18em}
.layout-social .qr{width:6.5em;height:6.5em}
.fit-warn{position:absolute;inset-inline:0;top:-26px;font:600 12px/1.2 system-ui,sans-serif;color:#9b1c1c;background:#fde8e8;border:1px solid #f3b4b4;padding:4px 8px;border-radius:4px}
.pvname{margin-top:10px;font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c;text-align:center}
.pvname span{color:#5f6368;font-weight:400}
.pvcol{display:flex;flex-direction:column;align-items:center;gap:6px}
.pvrow{display:flex;gap:14px}
@media print{
  html,body{width:var(--page-w)}
  body{background:none;padding:0;min-height:0}
  .stage{display:block}
  .unit{break-after:page;page-break-after:always}
  .unit:last-child{break-after:auto;page-break-after:auto}
  .sheet{box-shadow:none}
  .fit-warn{display:none}
}`;

// Fit each sheet: try the largest text scale that still fits, then step down to the
// readable minimum. If it still overflows, name the sections that run past the page.
const FIT_SCRIPT = `(function(){var MIN=${MIN_SCALE},MAX=${MAX_SCALE};
function fit(){var report=[],bad=0;document.querySelectorAll('.sheet').forEach(function(s,i){var b=s.querySelector('.body');if(!b)return;
function over(){return b.scrollHeight>b.clientHeight+1}
var sc=parseFloat(s.getAttribute('data-max'))||MAX,ok=false;for(;sc>=MIN-1e-6;sc=Math.round((sc-0.02)*100)/100){s.style.setProperty('--scale',String(sc));if(!over()){ok=true;break}}
var cut=[];if(!ok){sc=MIN;s.style.setProperty('--scale',String(sc));bad++;b.querySelectorAll(':scope>[data-sec]').forEach(function(e){if(e.offsetTop+e.offsetHeight>b.clientHeight+1)cut.push(e.getAttribute('data-sec'))});}
s.setAttribute('data-scale',String(sc));s.setAttribute('data-cut',cut.join(','));
var u=s.parentNode,w=u.querySelector('.fit-warn');if(w)w.remove();
if(!ok){w=document.createElement('div');w.className='fit-warn';w.textContent='Too full at the smallest readable size. Cut: '+cut.join(', ');u.appendChild(w)}
report.push({sheet:s.getAttribute('data-side')||'page',scale:sc,fits:ok,cut:cut})});
document.documentElement.setAttribute('data-report',JSON.stringify(report));
document.documentElement.setAttribute('data-fit',bad?'overflow':'ok')}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit)})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function pickLayout(id) {
  if (!LAYOUT_IDS.includes(id)) throw new Error(`unknown layout "${id}"; use one of: ${LAYOUT_IDS.join(', ')}`);
  return id;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', webp: 'image/webp' };

/** The src for the logo image, or null. A file is read from baseDir and inlined. */
function logoSrc(logo, baseDir) {
  if (typeof logo !== 'string' || !logo.trim()) return null;
  const kind = logoKind(logo);
  if (kind === 'data') return logo;
  if (kind === 'url') return isWebUrl(logo) ? logo : null;
  const ext = path.extname(logo).slice(1).toLowerCase();
  if (!MIME[ext] || !baseDir) return null;
  try {
    const file = path.resolve(baseDir, logo);
    if (fs.statSync(file).size > MAX_LOGO_BYTES) return null;
    return `data:${MIME[ext]};base64,${fs.readFileSync(file).toString('base64')}`;
  } catch {
    return null;
  }
}

const has = (v) => typeof v === 'string' && v.trim() !== '';
const arr = (v) => (Array.isArray(v) ? v : []);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const text = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '');

/** Strip the protocol so the address reads well on paper. */
const shortUrl = (u) => String(u).replace(/^https?:\/\//i, '').replace(/\/$/, '');

function ctx(doc, theme, opts) {
  const lang = has(doc.lang) ? doc.lang : 'en';
  const base = LABELS[String(lang).toLowerCase().split('-')[0]] || LABELS.en;
  const labels = { ...base, ...Object.fromEntries(Object.entries(obj(doc.labels)).filter(([, v]) => has(v))) };
  const cta = obj(doc.cta);
  const url = isWebUrl(cta.url) ? cta.url : null;
  let qr = '';
  if (url && doc.qr !== false) {
    try {
      qr = qrSvg(url, { dark: theme.qr?.dark || '#111', light: theme.qr?.light || '#fff' });
    } catch {
      qr = '';
    }
  }
  return { doc, theme, labels, cta, url, qr, src: logoSrc(doc.logo, opts.baseDir), contact: obj(doc.contact) };
}

const dirAttr = ' dir="auto"';

function header(c) {
  const mark = c.src ? `<img class="logo" src="${esc(c.src)}" alt="">` : `<span class="mono" aria-hidden="true">${esc(monogram(c.doc.name))}</span>`;
  return `<div class="hd">${mark}<span class="nm"${dirAttr}>${esc(text(c.doc.name))}</span></div>`;
}

function hero(c) {
  return `<div class="hero"><h1${dirAttr}>${esc(text(c.doc.headline))}</h1>${has(c.doc.subhead) ? `<p class="sub"${dirAttr}>${esc(c.doc.subhead)}</p>` : ''}</div>`;
}

function story(c) {
  const d = c.doc;
  const parts = [];
  if (has(d.problem)) parts.push(`<div class="problem"><h2 class="lab"${dirAttr}>${esc(c.labels.problem)}</h2><p${dirAttr}>${esc(d.problem)}</p></div>`);
  parts.push(`<div class="solution"><h2 class="lab"${dirAttr}>${esc(c.labels.solution)}</h2><p${dirAttr}>${esc(text(d.solution))}</p></div>`);
  return `<section class="story${parts.length === 1 ? ' solo' : ''}" data-sec="story">${parts.join('')}</section>`;
}

function features(c, { limit = 6, heading = false } = {}) {
  const list = arr(c.doc.features).filter((f) => f && typeof f === 'object').slice(0, limit);
  const items = list
    .map((f, i) => {
      const svg = iconSvg(f.icon);
      const mark = svg || `<i class="num">${String(i + 1).padStart(2, '0')}</i>`;
      return `<li class="f"><span class="ic">${mark}</span><h3${dirAttr}>${esc(text(f.title))}</h3><p${dirAttr}>${esc(text(f.text))}</p></li>`;
    })
    .join('');
  return `<section class="features" data-sec="features">${heading ? `<h2 class="lab"${dirAttr}>${esc(c.labels.features)}</h2>` : ''}<ul class="fl n${list.length}">${items}</ul></section>`;
}

function proof(c, limit = 4) {
  const list = arr(c.doc.proof).filter((p) => p && typeof p === 'object').slice(0, limit);
  if (!list.length) return '';
  const items = list
    .map((p) => {
      if (p.kind === 'stat') return `<li class="p-stat"><b${dirAttr}>${esc(text(p.value))}</b><span${dirAttr}>${esc(text(p.label))}</span></li>`;
      if (p.kind === 'quote') {
        const who = [p.by, p.role].filter(has).map(esc).join(', ');
        return `<li class="p-quote"><q${dirAttr}>${esc(text(p.text))}</q><cite${dirAttr}>${who}</cite></li>`;
      }
      return `<li class="p-fact"${dirAttr}>${esc(text(p.text))}</li>`;
    })
    .join('');
  return `<section class="proof" data-sec="proof"><ul class="pf n${list.length}">${items}</ul></section>`;
}

function pricing(c) {
  const list = arr(c.doc.pricing).filter((t) => t && typeof t === 'object');
  if (!list.length) return '';
  const items = list
    .map((t) => {
      const feats = arr(t.features).length ? `<ul class="tf">${arr(t.features).map((f) => `<li${dirAttr}>${esc(text(f))}</li>`).join('')}</ul>` : '';
      return `<li class="tier${t.featured === true ? ' featured' : ''}"><h3 class="tn"${dirAttr}>${esc(text(t.name))}</h3><p class="tp"${dirAttr}>${esc(text(t.price))}</p>${has(t.note) ? `<p class="tnote"${dirAttr}>${esc(t.note)}</p>` : ''}${feats}</li>`;
    })
    .join('');
  return `<section class="pricing" data-sec="pricing"><h2 class="lab"${dirAttr}>${esc(c.labels.pricing)}</h2><ul class="tiers" style="--n:${list.length}">${items}</ul></section>`;
}

function cta(c, { contact = true, qr = true } = {}) {
  const go = `<div class="go"><span class="btn"${dirAttr}>${esc(text(c.cta.label))}</span>${c.url ? `<span class="url" dir="ltr">${esc(shortUrl(c.url))}</span>` : ''}</div>`;
  const k = c.contact;
  const lines = ['email', 'phone', 'web', 'address'].filter((n) => has(k[n])).map((n) => `<li class="c-${n}"${n === 'address' ? dirAttr : ' dir="ltr"'}>${esc(k[n])}</li>`);
  const block = contact && lines.length ? `<ul class="contact"><li class="lab"${dirAttr}>${esc(c.labels.contact)}</li>${lines.join('')}</ul>` : '';
  const code = qr && c.qr ? `<div class="qr" role="img" aria-label="QR code for ${esc(shortUrl(c.url))}">${c.qr}</div>` : '';
  return `<footer class="cta" data-sec="contact">${go}${block}${code}</footer>`;
}

function sheet(c, { layout, side, paper, inner }) {
  const w = layout === 'social' ? `${SOCIAL.w}px` : `${paper.w}mm`;
  const h = layout === 'social' ? `${SOCIAL.h}px` : `${paper.h}mm`;
  const base = layout === 'social' ? '20.5px' : `${(10 * paper.w / 210).toFixed(3)}pt`;
  const cls = ['sheet', `theme-${c.theme.id}`, `layout-${layout}`, side ? `side-${side}` : ''].filter(Boolean).join(' ');
  const max = layout === 'leave-behind' ? 1.3 : MAX_SCALE;
  return `<article class="${cls}" data-side="${side || 'page'}" data-max="${max}" style="--w:${w};--h:${h};--base:${base}">${inner}</article>`;
}

/** The sheets of one document: one for onepager and social, two for leave-behind. */
function sheets(c, layout, paper) {
  if (layout === 'leave-behind') {
    const front = `<div class="top">${header(c)}${hero(c)}</div><div class="body">${story(c)}${proof(c)}</div>${cta(c, { contact: false, qr: false })}`;
    const back = `<div class="top back-head">${header(c)}</div><div class="body">${features(c, { heading: true })}${pricing(c)}</div>${cta(c)}`;
    return [
      sheet(c, { layout, side: 'front', paper, inner: front }),
      sheet(c, { layout, side: 'back', paper, inner: back }),
    ];
  }
  if (layout === 'social') {
    const inner = `<div class="top">${header(c)}${hero(c)}</div><div class="body">${story({ ...c, doc: { ...c.doc, problem: '' } })}${features(c, { limit: 4 })}${proof(c, 3)}</div>${cta(c, { contact: false })}`;
    return [sheet(c, { layout, paper, inner })];
  }
  const inner = `<div class="top">${header(c)}${hero(c)}</div><div class="body">${story(c)}${features(c)}${proof(c)}${pricing(c)}</div>${cta(c)}`;
  return [sheet(c, { layout, paper, inner })];
}

function pageSize(layout, paper) {
  return layout === 'social' ? `${SOCIAL.w}px ${SOCIAL.h}px` : `${paper.w}mm ${paper.h}mm`;
}

function page({ doc, themes, layout, paper, body, webfonts }) {
  const lang = has(doc.lang) ? doc.lang : 'en';
  const pw = layout === 'social' ? `${SOCIAL.w}px` : `${paper.w}mm`;
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(text(doc.name))}: ${esc(text(doc.headline))}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${pageSize(layout, paper)};margin:0}
:root{--page-w:${pw}}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

function resolve(doc, { theme, paper, layout }) {
  const l = pickLayout(layout || doc.layout || DEFAULT_LAYOUT);
  return { t: pickTheme(theme || doc.theme || DEFAULT_THEME), p: pickPaper(paper || doc.paper || DEFAULT_PAPER), l };
}

/** Render one document. Options override the document's theme, paper and layout. */
export function renderSheet(doc, { theme, paper, layout, webfonts = true, baseDir } = {}) {
  const { t, p, l } = resolve(doc, { theme, paper, layout });
  const c = ctx(doc, t, { baseDir });
  const body = `<main class="stage">${sheets(c, l, p).map((s) => `<div class="unit">${s}</div>`).join('\n')}</main>`;
  return page({ doc, themes: [t], layout: l, paper: p, body, webfonts });
}

/** Render the same document in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, layout, webfonts = true, baseDir } = {}) {
  const list = themes.map(pickTheme);
  const { p, l } = resolve(doc, { paper, layout });
  const widthPx = l === 'social' ? SOCIAL.w : (p.w * 96) / 25.4;
  const heightPx = l === 'social' ? SOCIAL.h : (p.h * 96) / 25.4;
  const k = ((l === 'leave-behind' ? 300 : 380) / widthPx).toFixed(4);
  const body = `<main class="stage">${list
    .map((t) => {
      const c = ctx(doc, t, { baseDir });
      const units = sheets(c, l, p)
        .map((s) => `<div class="unit pv" style="--k:${k};--w:${widthPx.toFixed(1)}px;--h:${heightPx.toFixed(1)}px">${s}</div>`)
        .join('');
      return `<figure class="pvcol"><div class="pvrow">${units}</div><figcaption class="pvname">${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`;
    })
    .join('\n')}</main>`;
  return page({ doc, themes: list, layout: l, paper: p, body, webfonts });
}
