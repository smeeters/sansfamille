import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createI18n, DICT, pickLang } from '../src/i18n.js';
import { scoreName, makeEntry, confidenceFor } from '../src/match.js';
import { toBase64 } from '../src/util.js';

const read = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('i18n : mêmes clés en EN et FR, mêmes {paramètres}', () => {
  const ph = (v) => [...JSON.stringify(v).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  const en = Object.keys(DICT.en), fr = Object.keys(DICT.fr);
  assert.deepEqual(en.filter((k) => !fr.includes(k)), []);
  assert.deepEqual(fr.filter((k) => !en.includes(k)), []);
  for (const k of en) {
    const a = typeof DICT.en[k] === 'object' ? DICT.en[k].other : DICT.en[k];
    const b = typeof DICT.fr[k] === 'object' ? DICT.fr[k].other : DICT.fr[k];
    assert.equal(ph(a), ph(b), k);
  }
});
test('i18n : codes du sandbox et clés de l’interface existent', () => {
  const plugin = read('src/plugin.js'), main = read('src/main.js');
  const codes = new Set([...plugin.matchAll(/fail\('(\w+)'/g)].map((m) => m[1]).concat([...plugin.matchAll(/error: '(\w+)'/g)].map((m) => m[1])));
  for (const c of codes) assert.ok(DICT.en['err.' + c], 'err.' + c);
  for (const m of plugin.matchAll(/why: '(\w+)'/g)) assert.ok(DICT.en['problem.' + m[1]], 'problem.' + m[1]);
  for (const m of main.matchAll(/\bt\('([\w.]*\w)'/g)) assert.ok(DICT.en[m[1]], m[1]);
  for (const m of main.matchAll(/\bh\('([\w.]+)'/g)) assert.ok(DICT.en[m[1]], m[1]);
  for (const m of main.matchAll(/k: '([\w.]*\w)'/g)) assert.ok(DICT.en[m[1]], m[1]);
  const html = read('index.html');
  for (const m of html.matchAll(/data-i18n(?:-title|-aria)?="([\w.]+)"/g)) assert.ok(DICT.en[m[1]], m[1]);
});
test('detectLang', () => {
  assert.equal(pickLang(null, ['de']), 'en');
  assert.equal(pickLang(null, ['fr-FR', 'en']), 'fr');
  assert.equal(pickLang('en', ['fr']), 'en');
  assert.equal(pickLang('xx', []), 'en');
});
test('nombres, pluriels, échappement', () => {
  const fr = createI18n('fr'), en = createI18n('en');
  assert.equal(en.num(1234.5), '1,234.5'); assert.equal(fr.num(1234.5).replace(/\s/g, ' '), '1 234,5');
  assert.equal(en.t('bar.ready', { n: 2 }), '2 ready'); assert.equal(fr.t('bar.ready', { n: 2 }), '2 prêtes');
  assert.equal(fr.t('toast.deleted', { n: 1 }).startsWith('1 orphelin supprimé'), true);
  assert.ok(en.h('sum.line', { page: 'a<b', scope: 'x' }).includes('a&lt;b'));
});
test('titres', () => {
  assert.equal(DICT.en['app.title'], 'Orphan Rescue');
  assert.equal(DICT.fr['app.title'], 'Reconnecter composant orphelin');
  assert.ok(!/V\d/.test(read('index.html').split('</header>')[0]));
});
test('match : score et confiance', () => {
  assert.ok(scoreName('Buttons / Button / Primary', makeEntry('Buttons', 'Button / Primary')) >= 0.9);
  assert.ok(scoreName('Zzz', makeEntry('Buttons', 'Button')) < 0.55);
  assert.equal(confidenceFor(0.9, 5, 5), 'medium'); assert.equal(confidenceFor(0.9, 5, 9), 'low');
});
test('toBase64 = Buffer', () => {
  const b = new Uint8Array(1000).map((_, i) => (i * 7) % 256);
  assert.equal(toBase64(b), Buffer.from(b).toString('base64'));
});
test('build : manifest v2, chemins relatifs, .nojekyll', () => {
  const m = JSON.parse(read('docs/manifest.json'));
  assert.equal(m.version, 2); assert.equal(m.code, 'plugin.js'); assert.equal(m.icon, 'icon.png');
  assert.ok(!/https?:/.test(JSON.stringify(m)));
  for (const f of ['docs/plugin.js', 'docs/index.html', 'docs/icon.png', 'docs/.nojekyll', 'docs/fonts/jersey-10-latin-400-normal.woff2']) assert.ok(fs.existsSync(new URL('../' + f, import.meta.url)), f);
  const html = read('docs/index.html');
  assert.ok(!/(src|href)="\//.test(html) && !/https?:\/\//.test(html));
  const css = fs.readdirSync(new URL('../docs/assets', import.meta.url)).filter((f) => f.endsWith('.css')).map((f) => read('docs/assets/' + f)).join('');
  assert.ok(!/url\(\s*\//.test(css) && !/https?:/.test(css));
  assert.ok(!fs.readdirSync(new URL('../docs', import.meta.url)).some((f) => /plugin-v\d/.test(f)));
});
test('plugin.js : sans import/export, évalué avec un penpot simulé', () => {
  const code = read('docs/plugin.js');
  assert.ok(!/^\s*(import|export)\s/m.test(code));
  const calls = { open: null, handler: null, posted: [] };
  const penpot = {
    ui: { open: (...a) => { calls.open = a; }, sendMessage: (m) => calls.posted.push(m), onMessage: (f) => { calls.handler = f; } },
    currentPage: { name: 'P', root: { children: [], findAll: () => [] }, getShapeById: () => null },
    selection: [], library: { connected: [], local: { components: [] } }, currentFile: {}, on() {},
  };
  const ctx = vm.createContext({ penpot, console, setTimeout, clearTimeout, Promise, Intl, Math, JSON, Date, Uint8Array, Set, Map, Object, Array, String, Number, RegExp, Error });
  vm.runInContext(code, ctx);                      // équivalent d'un eval restreint
  assert.deepEqual(calls.open.slice(0, 2), ['Orphan Rescue', 'index.html']);
  assert.equal(typeof calls.handler, 'function');
  calls.handler({ cmd: 'swap', id: 'nope', componentId: 'x' });
  return new Promise((r) => setTimeout(() => {
    const err = calls.posted.find((m) => m.error || m.type === 'error' || m.ok === false);
    assert.ok(calls.posted.length > 0, JSON.stringify(calls.posted));
    r();
  }, 300));
});
test('README : version = package.json', () => {
  const v = JSON.parse(read('package.json')).version;
  for (const f of ['README.md', 'README.en.md']) { assert.ok(fs.existsSync(new URL('../' + f, import.meta.url)), f); assert.ok(read(f).includes(v), f); assert.ok(read(f).includes('https://smeeters.github.io/sansfamille/manifest.json')); }
});
