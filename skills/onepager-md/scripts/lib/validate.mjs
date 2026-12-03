// Validate a one-pager document. Zero dependencies: this mirrors
// schema/onepager-md.schema.json, and test/engine.test.mjs keeps the two in step.

import fs from 'node:fs';
import path from 'node:path';
import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, LAYOUT_IDS } from './papers.mjs';
import { ICON_IDS } from './icons.mjs';
import { charCount } from './text.mjs';

export const LIMITS = {
  name: 60,
  headline: 90,
  subhead: 200,
  problem: 320,
  solution: 320,
  feature: { title: 40, text: 130 },
  stat: { value: 12, label: 50 },
  quote: { text: 200, by: 60, role: 60 },
  fact: { text: 80 },
  tier: { name: 30, price: 24, note: 60, feature: 50, features: 4 },
  cta: { label: 40, url: 200 },
  contact: { email: 80, phone: 40, web: 80, address: 100 },
  label: 30,
};
export const COUNTS = { features: [3, 6], proof: [0, 4], pricing: [0, 3] };
export const REQUIRED = ['name', 'headline', 'solution', 'features', 'cta'];
export const FIELDS = ['$schema', 'name', 'logo', 'headline', 'subhead', 'problem', 'solution', 'features', 'proof', 'pricing', 'cta', 'contact', 'qr', 'labels', 'theme', 'paper', 'layout', 'lang'];
export const LABEL_KEYS = ['problem', 'solution', 'features', 'pricing', 'contact'];
export const PROOF_KINDS = ['stat', 'quote', 'fact'];

const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const LOGO_FILE = /\.(png|jpe?g|svg|webp)$/i;
const LOGO_DATA = /^data:image\/(png|jpeg|svg\+xml|webp);base64,[A-Za-z0-9+/=]+$/;
export const MAX_LOGO_BYTES = 300 * 1024;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string' && v.trim() !== '';

/** True when a string is an http or https URL. */
export function isWebUrl(s) {
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

/** How a logo string is read: 'data', 'url' or 'file'. */
export function logoKind(logo) {
  if (LOGO_DATA.test(logo)) return 'data';
  if (/^https?:\/\//i.test(logo)) return 'url';
  return 'file';
}

/**
 * Check a document. Returns { errors, warnings }; errors block rendering.
 * Pass { baseDir } to check that a logo file exists next to the JSON.
 */
export function validate(doc, { baseDir } = {}) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };

  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) err(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  for (const key of REQUIRED) {
    if (doc[key] === undefined) err(`"${key}" is required`);
  }

  /** A text field: must be text, non-empty when required, within its limit. */
  const text = (where, value, max, required = false) => {
    if (value === undefined) {
      if (required) err(`${where} is required`);
      return;
    }
    if (typeof value !== 'string') return err(`${where} must be text`);
    if (required && value.trim() === '') return err(`${where} is required and must be non-empty text`);
    if (charCount(value) > max) err(`${where} has ${charCount(value)} characters; the limit is ${max}`);
  };

  text('"name"', doc.name, LIMITS.name, true);
  text('"headline"', doc.headline, LIMITS.headline, true);
  text('"subhead"', doc.subhead, LIMITS.subhead);
  text('"problem"', doc.problem, LIMITS.problem);
  text('"solution"', doc.solution, LIMITS.solution, true);
  if (doc.$schema !== undefined && typeof doc.$schema !== 'string') err('"$schema" must be text');

  // Logo
  if (doc.logo !== undefined) {
    if (typeof doc.logo !== 'string' || doc.logo.trim() === '') err('"logo" must be a file name, an https URL or a data: image');
    else {
      const kind = logoKind(doc.logo);
      if (kind === 'file') {
        if (!LOGO_FILE.test(doc.logo)) err('"logo" must be a .png, .jpg, .svg or .webp file, an https URL, or a data: image');
        else if (baseDir) {
          const file = path.resolve(baseDir, doc.logo);
          if (!fs.existsSync(file)) err(`"logo" file ${doc.logo} not found next to the JSON file`);
          else if (fs.statSync(file).size > MAX_LOGO_BYTES) err(`"logo" file ${doc.logo} is over ${MAX_LOGO_BYTES / 1024} KB; use a smaller image`);
        }
      }
    }
  }

  // Features
  if (doc.features !== undefined) {
    if (!Array.isArray(doc.features)) err('"features" must be a list');
    else {
      const [lo, hi] = COUNTS.features;
      if (doc.features.length < lo || doc.features.length > hi) err(`"features" has ${doc.features.length} items; use ${lo} to ${hi}`);
      doc.features.forEach((f, i) => {
        const at = `features[${i}]`;
        if (!isObj(f)) return err(`${at} must be an object with a title and text`);
        for (const k of Object.keys(f)) if (!['title', 'text', 'icon'].includes(k)) err(`${at}: unknown field "${k}" (allowed: title, text, icon)`);
        text(`${at}.title`, f.title, LIMITS.feature.title, true);
        text(`${at}.text`, f.text, LIMITS.feature.text, true);
        if (f.icon !== undefined && !ICON_IDS.includes(f.icon)) err(`${at}.icon is "${f.icon}"; use one of: ${ICON_IDS.join(', ')}`);
      });
    }
  }

  // Proof: only what the user gives. Quotes need a name.
  if (doc.proof !== undefined) {
    if (!Array.isArray(doc.proof)) err('"proof" must be a list');
    else {
      if (doc.proof.length > COUNTS.proof[1]) err(`"proof" has ${doc.proof.length} items; the limit is ${COUNTS.proof[1]}`);
      doc.proof.forEach((p, i) => {
        const at = `proof[${i}]`;
        if (!isObj(p)) return err(`${at} must be an object`);
        if (!PROOF_KINDS.includes(p.kind)) return err(`${at}.kind is "${p.kind}"; use one of: ${PROOF_KINDS.join(', ')}`);
        const allowed = { stat: ['kind', 'value', 'label'], quote: ['kind', 'text', 'by', 'role'], fact: ['kind', 'text'] }[p.kind];
        for (const k of Object.keys(p)) if (!allowed.includes(k)) err(`${at}: unknown field "${k}" for a ${p.kind} (allowed: ${allowed.slice(1).join(', ')})`);
        if (p.kind === 'stat') {
          text(`${at}.value`, p.value, LIMITS.stat.value, true);
          text(`${at}.label`, p.label, LIMITS.stat.label, true);
        } else if (p.kind === 'quote') {
          text(`${at}.text`, p.text, LIMITS.quote.text, true);
          if (!isText(p.by)) err(`${at}: a quote needs "by", the person who said it. Leave the quote out if you cannot name them`);
          else text(`${at}.by`, p.by, LIMITS.quote.by);
          text(`${at}.role`, p.role, LIMITS.quote.role);
        } else text(`${at}.text`, p.text, LIMITS.fact.text, true);
      });
    }
  }

  // Pricing
  if (doc.pricing !== undefined) {
    if (!Array.isArray(doc.pricing)) err('"pricing" must be a list');
    else {
      if (doc.pricing.length > COUNTS.pricing[1]) err(`"pricing" has ${doc.pricing.length} tiers; the limit is ${COUNTS.pricing[1]}`);
      doc.pricing.forEach((t, i) => {
        const at = `pricing[${i}]`;
        if (!isObj(t)) return err(`${at} must be an object with a name and a price`);
        for (const k of Object.keys(t)) if (!['name', 'price', 'note', 'features', 'featured'].includes(k)) err(`${at}: unknown field "${k}" (allowed: name, price, note, features, featured)`);
        text(`${at}.name`, t.name, LIMITS.tier.name, true);
        text(`${at}.price`, t.price, LIMITS.tier.price, true);
        text(`${at}.note`, t.note, LIMITS.tier.note);
        if (t.featured !== undefined && typeof t.featured !== 'boolean') err(`${at}.featured must be true or false`);
        if (t.features !== undefined) {
          if (!Array.isArray(t.features)) err(`${at}.features must be a list of short lines`);
          else {
            if (t.features.length > LIMITS.tier.features) err(`${at}.features has ${t.features.length} lines; the limit is ${LIMITS.tier.features}`);
            t.features.forEach((f, j) => text(`${at}.features[${j}]`, f, LIMITS.tier.feature, true));
          }
        }
      });
    }
  }

  // Call to action and contact
  if (doc.cta !== undefined) {
    if (!isObj(doc.cta)) err('"cta" must be an object with a label');
    else {
      for (const k of Object.keys(doc.cta)) if (!['label', 'url'].includes(k)) err(`cta: unknown field "${k}" (allowed: label, url)`);
      text('cta.label', doc.cta.label, LIMITS.cta.label, true);
      if (doc.cta.url !== undefined) {
        if (typeof doc.cta.url !== 'string' || !isWebUrl(doc.cta.url)) err('cta.url must be a full web address that starts with https:// or http://');
        else if (Buffer.byteLength(doc.cta.url) > LIMITS.cta.url) err(`cta.url is ${Buffer.byteLength(doc.cta.url)} bytes; the limit is ${LIMITS.cta.url} so the QR code stays easy to scan`);
      }
    }
  }
  if (doc.contact !== undefined) {
    if (!isObj(doc.contact)) err('"contact" must be an object (email, phone, web, address)');
    else {
      for (const k of Object.keys(doc.contact)) if (!(k in LIMITS.contact)) err(`contact: unknown field "${k}" (allowed: ${Object.keys(LIMITS.contact).join(', ')})`);
      for (const [k, max] of Object.entries(LIMITS.contact)) text(`contact.${k}`, doc.contact[k], max);
      if (typeof doc.contact.email === 'string' && !EMAIL.test(doc.contact.email)) err(`contact.email "${doc.contact.email}" does not look like an email address`);
    }
  }
  if (doc.qr !== undefined) {
    if (typeof doc.qr !== 'boolean') err('"qr" must be true or false');
    else if (doc.qr && !(isObj(doc.cta) && doc.cta.url)) err('"qr": true needs cta.url, the address the code opens');
  }

  // Labels (headings in the sheet's language)
  if (doc.labels !== undefined) {
    if (!isObj(doc.labels)) err(`"labels" must be an object (${LABEL_KEYS.join(', ')})`);
    else {
      for (const k of Object.keys(doc.labels)) if (!LABEL_KEYS.includes(k)) err(`labels: unknown field "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
      for (const k of LABEL_KEYS) text(`labels.${k}`, doc.labels[k], LIMITS.label, true && doc.labels[k] !== undefined);
    }
  }

  // Look and format
  for (const [key, ids] of [['theme', THEME_IDS], ['paper', PAPER_IDS], ['layout', LAYOUT_IDS]]) {
    if (doc[key] === undefined) continue;
    if (typeof doc[key] !== 'string') err(`"${key}" must be text`);
    else if (!ids.includes(doc[key])) err(`"${key}" is "${doc[key]}"; use one of: ${ids.join(', ')}`);
  }
  if (doc.lang !== undefined) {
    if (typeof doc.lang !== 'string') err('"lang" must be text');
    else if (!LANG.test(doc.lang)) err(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-PT" or "ar"`);
  }

  // Warnings: advice, not blockers.
  if (errors.length === 0) {
    if (!doc.proof || doc.proof.length === 0) warnings.push('no proof points. That is fine. Add stats, quotes or facts only when you have real ones; the skill never invents them.');
    if (!doc.cta.url) warnings.push('cta has no url, so the sheet has no QR code. Add cta.url to print one.');
    if (doc.layout === 'social') {
      if (doc.features.length > 4) warnings.push(`the social layout shows 4 features; the last ${doc.features.length - 4} will not appear.`);
      if (doc.pricing?.length) warnings.push('the social layout leaves out pricing. Use "onepager" or "leave-behind" to show it.');
    }
    const words = [doc.headline, doc.subhead, doc.problem, doc.solution, ...doc.features.flatMap((f) => [f.title, f.text])].filter(Boolean).join(' ');
    if (doc.layout !== 'leave-behind' && doc.layout !== 'social' && charCount(words) > 1500) {
      warnings.push(`the text runs to ${charCount(words)} characters; on one page it may shrink. Try "layout": "leave-behind" or cut the longest sections.`);
    }
  }
  return { errors, warnings };
}
