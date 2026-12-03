// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { VERSION } from '../skills/onepager-md/scripts/onepager-md.mjs';
import { root, exDir, base } from './helpers.mjs';

const CLI = path.join(root, 'cli', 'onepager-md.mjs');
const ENGINE = path.join(root, 'skills', 'onepager-md', 'scripts', 'onepager-md.mjs');
const example = path.join(exDir, 'fieldnote.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'onepager-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.match(r.stdout, /npx|onepager-md render/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
  assert.match(run(['layouts']).stdout, /leave-behind/);
  assert.match(run(['icons']).stdout, /bolt/);
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { ...base(), name: '', theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  assert.match(bad.stderr, /unknown field "extra"/);
  const broken = run(['validate', write('broken.json', '{ "name": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(base()))]);
  assert.equal(bom.status, 0, bom.stderr);
  const noName = run(['validate', write('quote.json', { ...base(), proof: [{ kind: 'quote', text: 'Great.' }] })]);
  assert.equal(noName.status, 1);
  assert.match(noName.stderr, /a quote needs "by"/);
});

test('validate prints warnings to stderr and still exits 0', () => {
  const r = run(['validate', write('plain.json', base())]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: no proof points/);
});

test('validate checks that the logo file exists next to the JSON', () => {
  const bad = run(['validate', write('logo.json', { ...base(), logo: 'nope.png' })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /not found next to the JSON file/);
});

test('render writes the HTML file; theme, layout and paper flags apply; the logo is inlined', () => {
  const out = path.join(tmp, 'out', 'sheet.html');
  const r = run(['render', example, '--theme', 'editorial', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /One-pager, theme editorial, US Letter/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="sheet theme-editorial layout-onepager"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.match(html, /<img class="logo" src="data:image\/svg\+xml;base64,/);
  const lb = path.join(tmp, 'lb.html');
  assert.match(run(['render', example, '--layout', 'leave-behind', '--out', lb]).stdout, /Leave-behind/);
  assert.equal((fs.readFileSync(lb, 'utf8').match(/<article/g) || []).length, 2);
  const social = path.join(tmp, 'social.html');
  assert.match(run(['render', example, '--layout', 'social', '--out', social]).stdout, /1200 x 1500 px/);
});

test('render defaults the output next to the input, and --out-dir picks a folder', () => {
  const input = write('note.json', base());
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
  const r = run(['render', input, '--out-dir', path.join(tmp, 'folder')]);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(tmp, 'folder', 'note.html')));
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'saas,startup', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--layout', 'poster']).status, 2);
  assert.equal(run(['pdf']).status, 2);
  assert.equal(run(['png']).status, 2);
});

test('pdf and png of a missing file exit 1 with a clear message', () => {
  for (const cmd of ['pdf', 'png']) {
    const r = run([cmd, 'nope.html']);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /no such file/);
  }
});
