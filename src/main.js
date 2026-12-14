/* Orphan Rescue — interface (iframe). Parle à la sandbox (src/plugin.js) par messages.
 * Aucun appel réseau. Tous les textes viennent de src/i18n.js ; la sandbox ne renvoie que des codes. */
import './ui.css';
import { STORAGE_KEY, pickLang, createI18n } from './i18n.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const post = (m) => parent.postMessage(m, '*');

// ── Langue : choix mémorisé > langue du navigateur > anglais
const store = {
  get() { try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } },
  set(v) { try { localStorage.setItem(STORAGE_KEY, v); } catch (e) { /* stockage indisponible : le choix vaut pour cette session */ } },
};
let I = createI18n(pickLang(store.get(), navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]));
const t = (k, p) => I.t(k, p);
const h = (k, p) => I.h(k, p);

function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 3000); }
function download(name, text, mime) {
  const el = document.createElement('a');
  el.href = URL.createObjectURL(new Blob([text], { type: mime || 'application/json' }));
  el.download = name; el.click();
}
const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; };

// ── Appels à la sandbox : une réponse par (commande, id)
const waiters = new Map();
function ask(cmd, payload = {}, timeout = 180000) {
  return new Promise((resolve) => {
    const key = cmd + (payload.id ? ':' + payload.id : '');
    const timer = setTimeout(() => { waiters.delete(key); resolve({ error: 'no_response', params: { cmd } }); }, timeout);
    waiters.set(key, (m) => { clearTimeout(timer); resolve(m); });
    post({ cmd, ...payload });
  });
}
window.addEventListener('message', (e) => {
  const m = e.data;
  if (!m || !m.type) return;
  const key = m.type === 'error' ? m.cmd + (m.id ? ':' + m.id : '') : m.type + (m.id ? ':' + m.id : '');
  const w = waiters.get(key);
  if (!w) return;
  waiters.delete(key);
  w(m.type === 'error' ? { error: m.code || 'unexpected', params: { message: m.message } } : m);
});

// ── Textes décrits par des descripteurs : retraduits si la langue change
//    { k, p, sfx:[clés] }  clé + paramètres (+ suffixes)   { err: réponse }  code d'erreur de la sandbox
//    { pre }              préfixe littéral (« ✗ »)
const errText = (m) => t('err.' + m.error, m.params || {});
function descText(d) {
  if (!d) return '';
  let s = d.err ? errText(d.err) : d.k ? t(d.k, d.p || {}) : '';
  (d.sfx || []).forEach((k) => { s += t(k); });
  return (d.pre || '') + s;
}

// ── État
const S = {
  method: 'inplace', scope: 'page', saved: false, saveMsg: null, data: null, rows: [],
  built: new Set(), finished: new Set(), results: new Map(), outs: new Map(), previews: new Map(),
  busy: false, abort: false, before: null, undoOk: null,
};
const tagCls = { MATCH_UNIQUE: 'p', VARIANTE_OK: 'p', CHOIX_MANUEL: 'p', SOURCE_PROBABLE: 'w', MATCH_AMBIGU: 'w', VARIANTE_AMBIGUE: 'w', AUCUN_MATCH: 'f', VARIANTE_ABSENTE: 'f' };
const tagText = (st) => (I.has('tag.' + st) ? t('tag.' + st) : st);
const adviceText = (r) => (I.has('advice.' + r.status) ? t('advice.' + r.status) : (r.componentId ? t('report.ready') : ''));

// ── Statique : textes marqués data-i18n, titre, langue du document
function applyStatic() {
  document.documentElement.lang = I.lang;
  document.title = t('app.title');
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); });
  $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  $$('#lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === I.lang)));
  if (S.saveMsg) $('#save').textContent = t(S.saveMsg === 'ok' ? 'save.ok' : 'save.fail');
}
function setLang(code) {
  I = createI18n(code);
  store.set(I.lang);
  applyStatic();
  if (S.data) render();
}
$$('#lang button').forEach((b) => { b.onclick = () => setLang(b.dataset.l); });

$$('#scope button').forEach((b) => b.onclick = () => {
  S.scope = b.dataset.s;
  $$('#scope button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
});
$$('#method button').forEach((b) => b.onclick = () => {
  S.method = b.dataset.m;
  $$('#method button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $('#carefulRow').hidden = S.method === 'inplace';
  if (S.data) { renderBar(); }
});
$('#scan').onclick = () => doScan();
$('#save').onclick = async () => {
  $('#save').disabled = true;
  const r = await ask('save', { label: t('save.label') });
  $('#save').disabled = false; S.saved = !!r.ok;
  S.saveMsg = r.ok ? 'ok' : 'fail';
  $('#save').textContent = t(r.ok ? 'save.ok' : 'save.fail');
};
const careful = () => $('#careful').checked;

// ── Confirmation préalable : 1er clic = armer, 2e clic (dans les 6 s) = exécuter
function armed(btn, labelKey, fn) {
  btn.onclick = () => {
    if (btn.dataset.armed) { clearTimeout(btn._t); delete btn.dataset.armed; btn.textContent = btn.dataset.label; fn(); return; }
    btn.dataset.label = btn.textContent; btn.dataset.armed = '1'; btn.textContent = t(labelKey);
    btn._t = setTimeout(() => { delete btn.dataset.armed; btn.textContent = btn.dataset.label; }, 6000);
  };
}

async function doScan() {
  if (S.busy) return;
  $('#scan').disabled = true; $('#scan').textContent = t('btn.scanning');
  const d = await ask('scan', { scope: S.scope });
  $('#scan').disabled = false; $('#scan').textContent = t('btn.scan');
  if (d.error) return toast('⚠ ' + errText(d));
  if (!S.before) S.before = { roots: d.summary.orphanRoots, nodes: d.summary.orphanNodes, instances: d.summary.instances };
  S.data = d; S.rows = d.rows; S.built = new Set(); S.finished = new Set();
  S.outs = new Map(); S.previews = new Map();
  render();
}

// ── Rendu
function render() {
  const s = S.data.summary;
  const sum = $('#sum'); sum.hidden = false;
  const delta = S.before && S.before.roots !== s.orphanRoots ? ` <span class="pill p">${esc(t('sum.roots', { from: S.before.roots, to: s.orphanRoots }))}</span>` : '';
  const scopeTxt = t(s.scope === 'selection' ? 'scope.selection.full' : 'scope.page.full');
  const detail = [t('stat.targeted', { n: s.inScope })].concat(s.probable ? [t('stat.toConfirm', { n: s.probable })] : []).join(', ');
  sum.innerHTML = `<div class="sm">${h('sum.line', { page: { html: '<b>' + esc(s.page) + '</b>' }, scope: scopeTxt })}${delta}</div>
    <div class="sm">${esc(libsLine(s))}</div>
    <div class="stats">
      <div class="stat"><b>${I.num(s.instances)}</b><span>${esc(t('stat.instances'))}</span></div>
      <div class="stat"><b>${I.num(s.orphanRoots)}</b><span>${esc(t('stat.roots'))}</span></div>
      <div class="stat"><b>${I.num(s.orphanNodes)}</b><span>${esc(t('stat.nodes'))}</span></div>
      <div class="stat"><b>${I.num(s.ready)}</b><span>${esc(t('stat.ready', { detail }))}</span></div>
    </div>`;
  renderBar();
  const groups = new Map();
  S.rows.forEach((r) => { if (!groups.has(r.name)) groups.set(r.name, []); groups.get(r.name).push(r); });
  const list = $('#list'); list.innerHTML = '';
  if (!S.rows.length) { list.innerHTML = `<div class="card sm">${esc(t('list.empty'))}</div>`; renderReport(); return; }
  const wrap = document.createElement('div'); wrap.className = 'row'; wrap.style.flexDirection = 'column'; wrap.style.alignItems = 'stretch';
  for (const [name, rows] of groups) {
    const g = document.createElement('div'); g.className = 'group'; g.dataset.group = name;
    const ready = rows.filter((r) => r.componentId).length;
    g.innerHTML = `<div class="ghead"><b class="grow">${esc(name)}</b><span class="pill n">${I.num(rows.length)}</span>
      <button class="btn sm" data-group ${ready ? '' : 'disabled'}>${esc(t('group.reconnect', { n: ready }))}</button></div>`;
    armed(g.querySelector('[data-group]'), 'confirm.ask', () => runBuild(rows.filter((r) => r.componentId).map((r) => r.id)));
    rows.forEach((r) => g.appendChild(rowEl(r)));
    wrap.appendChild(g);
  }
  list.appendChild(wrap);
  S.rows.forEach((r) => paintRow(r.id));
  renderReport();
}

function libsLine(s) {
  const L = s.libraries || [];
  return L.length ? t('sum.libs', { list: L.map((l) => `${l.name} (${I.num(l.components)})`).join(', ') }) : t('sum.libs.none');
}
const diffText = (x) => (x.field === 'structure'
  ? t('diff.structure', { path: x.path || '/' })
  : t('diff.value', { path: x.path || '/', field: x.field, orphan: x.orphan, variant: x.variant }));

function candHtml(r) {
  const vi = r.variantInfo;
  let out = '';
  if (vi) out += `<div class="sm">${esc(t(vi.chosen ? 'cand.variants.exact' : 'cand.variants.closest', { n: vi.variants }))}</div>`;
  if (vi && !vi.chosen) {
    out += (vi.best || []).map((b) => `<div class="cand"><div><b>${esc(t('cand.diffs', { n: b.n }))}</b> · ${esc(Object.entries(b.props || {}).map(([k, v]) => k + '=' + v).join(' · '))}${(b.diffs || []).map((x) => '<br>• ' + esc(diffText(x))).join('')}</div><button class="btn ghost sm" data-variant="${esc(b.id)}">${esc(t('cand.useVariant'))}</button></div>`).join('');
  }
  if (!r.componentId && (r.candidates || []).length) {
    out += `<div class="sm">${esc(t('cand.possible'))}</div>` + r.candidates.map((c) => `<div class="cand"><div class="meta"><b>${esc(c.name)}</b><span class="pill ${c.confidence === 'medium' ? 'w' : 'n'}">${esc(t('cand.confidence', { score: I.pct(c.score / 100), level: t('conf.' + c.confidence) }))}</span></div>
      <div>${esc(t('cand.library', { library: c.library }))}${c.nodes != null ? esc(t('cand.nodes', { orphan: c.orphanNodes, source: c.nodes })) : ''}</div>
      <button class="btn ghost sm" data-source="${esc(c.compId)}">${esc(t('cand.useSource'))}</button></div>`).join('');
  }
  if (out) out += `<div class="msg">${esc(t('cand.manualHint'))}</div>`;
  return out;
}

function rowEl(r) {
  const d = document.createElement('div'); d.className = 'item'; d.id = 'row-' + r.id;
  const can = !!r.componentId;
  d.innerHTML = `<div class="row"><span class="pill ${tagCls[r.status] || 'n'}">${esc(tagText(r.status))}</span>${r.library ? `<span class="sm">${esc(r.library)}</span>` : ''}</div>
    ${candHtml(r)}
    ${can ? '' : `<div class="acts"><button class="btn ghost sm" data-pick>${esc(t('pick.btn'))}</button></div><div class="sm">${esc(t('pick.hint'))}</div>`}
    <div class="acts">
      <button class="btn ghost sm" data-a="preview" ${can ? '' : 'disabled'}>${esc(t('row.preview'))}</button>
      <button class="btn sm" data-a="build" ${can ? '' : 'disabled'}>${esc(t('row.reconnect'))}</button>
      <button class="text-btn" data-a="harvest">${esc(t('row.values'))}</button>
    </div>
    <div class="acts" data-conf hidden>
      <button class="btn danger sm" data-a="commit">${esc(t('row.commit'))}</button>
      <button class="btn ghost sm" data-a="cancel">${esc(t('row.cancel'))}</button>
    </div>
    <div data-prev hidden></div>
    <div class="msg" data-out hidden></div>`;
  d.querySelectorAll('[data-variant]').forEach((b) => b.onclick = () => {
    r.componentId = b.dataset.variant; r.status = 'CHOIX_MANUEL';
    d.replaceWith(rowEl(r)); paintRow(r.id); renderBar(); renderReport();
  });
  d.querySelectorAll('[data-pick]').forEach((b) => b.onclick = async () => {
    b.disabled = true;
    const m = await ask('rematchSel', { id: r.id });
    if (m.error) { b.disabled = false; return toast('⚠ ' + errText(m)); }
    r.status = m.status; r.componentId = m.componentId; r.variantInfo = m.variantInfo; r.library = m.library || m.componentName;
    if (m.componentId) r.candidates = [];
    d.replaceWith(rowEl(r)); paintRow(r.id); renderBar(); renderReport();
  });
  d.querySelectorAll('[data-source]').forEach((b) => b.onclick = async () => {
    b.disabled = true; b.textContent = t('cand.analyzing');
    const m = await ask('rematch', { id: r.id, compId: b.dataset.source });
    if (m.error) { b.disabled = false; b.textContent = t('cand.useSource'); return toast('⚠ ' + errText(m)); }
    r.status = m.status; r.componentId = m.componentId; r.variantInfo = m.variantInfo; r.library = m.library;
    if (m.componentId) r.candidates = [];
    d.replaceWith(rowEl(r)); paintRow(r.id); renderBar(); renderReport();
  });
  d.querySelectorAll('[data-a]').forEach((b) => {
    if (b.dataset.a === 'build') armed(b, 'confirm.ask', () => rowAction(r, 'build'));
    else b.onclick = () => rowAction(r, b.dataset.a);
  });
  return d;
}
const rowNode = (id) => document.querySelector('#row-' + CSS.escape(id));

/** Message d'une ligne : mémorisé comme descripteur, repeint à chaque rendu (changement de langue compris). */
function setOut(id, kind, desc, detail) { S.outs.set(id, { kind, desc, detail }); paintOut(id); }
function paintOut(id) {
  const o = S.outs.get(id), el = rowNode(id)?.querySelector('[data-out]');
  if (!o || !el) return;
  el.hidden = false; el.className = 'msg ' + (o.kind || '');
  el.innerHTML = esc(descText(o.desc)) + (o.detail ? `<details><summary>${esc(t('details'))}</summary><pre>` + esc(typeof o.detail === 'string' ? o.detail : JSON.stringify(o.detail, null, 1)) + '</pre></details>' : '');
}
function showConf(id, on) { const c = rowNode(id)?.querySelector('[data-conf]'); if (c) c.hidden = !on; }
function paintRow(id) {
  if (S.outs.has(id)) paintOut(id);
  if (S.previews.has(id)) paintPreview(id);
  if (S.method === 'replace' && S.built.has(id) && careful()) showConf(id, true);
}

async function rowAction(r, a) {
  if (a === 'build') return runBuild([r.id]);
  if (a === 'preview') return showPreview(r);
  if (a === 'harvest') {
    const m = await ask('harvest', { id: r.id });
    if (!m.data) return setOut(r.id, 'ko', { k: 'row.noValues' });
    return download(t('file.values') + '-' + r.id + '.json', JSON.stringify(m.data, null, 2));
  }
  if (a === 'commit') return commitIds([r.id]);
  if (a === 'cancel') return cancelIds([r.id]);
}

// ── Aperçu avant / après
async function showPreview(r) {
  S.previews.set(r.id, { running: true }); paintPreview(r.id);
  const m = await ask('preview', { id: r.id, componentId: r.componentId });
  S.previews.set(r.id, { m }); paintPreview(r.id);
}
const problemText = (p) => (p.path || '/') + ' : ' + t('problem.' + p.why, { name: p.name });
function lineText(l) {
  const layer = l.layer ? ' (' + l.layer + ')' : '';
  const token = l.token ? t('lines.token') : '';
  switch (l.code) {
    case 'kept_icon': return t('kept_icon', { name: l.name });
    case 'kept_text': return t('kept_text', { text: l.text });
    case 'kept_font_size': return t('kept_font_size', { size: l.size });
    case 'kept_fill': return t('kept_fill', { layer, token });
    case 'kept_stroke': return t('kept_stroke', { layer, token });
    case 'kept_visibility': return t('kept_visibility', { layer, state: t(l.hidden ? 'lines.hidden' : 'lines.visible') });
    case 'kept_opacity': return t('kept_opacity', { layer, value: I.num(l.value) });
    default: return l.code;
  }
}
function paintPreview(id) {
  const box = rowNode(id)?.querySelector('[data-prev]'), p = S.previews.get(id); if (!box || !p) return;
  box.hidden = false;
  if (p.running) { box.innerHTML = `<div class="msg">${esc(t('preview.running'))}</div>`; return; }
  const m = p.m;
  if (m.error) { box.innerHTML = `<div class="msg ko">✗ ${esc(errText(m))}</div>`; return; }
  const img = (src, label) => `<figure><figcaption>${esc(label)}</figcaption><div class="frame">${src ? `<img alt="${esc(label)}" src="${src}">` : `<span class="none">${esc(t('preview.noExport'))}</span>`}</div></figure>`;
  const lines = (m.lines || []).map((l) => `<li>${esc(lineText(l))}</li>`).join('') + (m.problems || []).map((q) => `<li class="ko">${esc(problemText(q))}</li>`).join('');
  box.innerHTML = `<div class="imgs">${img(m.before, t('preview.before'))}${img(m.after, t('preview.after'))}</div>
    <ul class="lines">${lines || `<li>${esc(t('preview.none'))}</li>`}</ul>
    ${(m.problems || []).length ? `<div class="msg ko">${esc(t('preview.problems'))}</div>` : ''}`;
}

// ── Reconnexion : une racine à la fois, interruptible, arrêt à la première erreur
const okDesc = (inplace, m) => ({
  k: inplace ? 'run.ok.inplace' : 'run.ok.replace', p: { n: m.appliedCount },
  sfx: [].concat(inplace && m.idChanged ? ['suffix.idChanged'] : [], m.orderMatches ? [] : ['suffix.checkOrder'], m.sizeOk ? [] : ['suffix.sizeDiffers']),
});
async function runBuild(ids) {
  if (S.busy) return;
  const todo = ids.filter((id) => !S.built.has(id) && !S.finished.has(id));
  if (!todo.length) return;
  S.busy = true; S.abort = false; renderBar();
  const inplace = S.method === 'inplace';
  if (inplace && !S.saved) {
    toast(t('run.saving'));
    const sv = await ask('save', { label: t('save.label') }); S.saved = !!sv.ok;
    if (!sv.ok) { S.busy = false; renderBar(); return toast(t('run.saveFailed')); }
  }
  // un seul « Ctrl+Z » annule tout le lot, quand l'API le permet
  if (inplace) { const u = await ask('undoBegin'); S.undoOk = !!u.ok; }
  const done = [];
  for (const id of todo) {
    if (S.abort) { toast(t('run.interrupted')); break; }
    const r = S.rows.find((x) => x.id === id);
    if (!r || !r.componentId) continue;
    setOut(id, '', { k: inplace ? 'run.progress.inplace' : 'run.progress.replace' });
    const m = await ask(inplace ? 'swap' : 'build', { id, componentId: r.componentId });
    const { type, id: _i, ...rest } = m;
    const rec = (status, detail) => S.results.set(id, { id, name: r.name, source: r.library, method: inplace ? 'inplace' : 'replace', status, detail });
    const failDesc = () => (m.error ? { pre: '✗ ', err: m } : m.noteCode ? { pre: '✗ ', k: 'note.' + m.noteCode } : { pre: '✗ ', k: 'generic.failure' });
    if (inplace) {
      if (m.swapped && m.ok) {
        S.finished.add(id); done.push(id);
        setOut(id, 'ok', okDesc(true, m), rest);
        rec('done', m.sizeOk ? null : { k: 'detail.sizeDiffers' });
      } else {
        if (m.swapped) S.finished.add(id);
        setOut(id, 'ko', failDesc(), rest); rec('failed', failDesc());
        toast(m.needsUndo ? t('toast.stopUndo') : t('toast.stoppedFirstError'));
        break;
      }
    } else if (m.built && m.ok) {
      S.built.add(id); done.push(id);
      if (careful()) showConf(id, true);
      setOut(id, 'ok', okDesc(false, m), rest);
      rec('done', null);
    } else {
      setOut(id, 'ko', failDesc(), rest); rec('failed', failDesc());
      if (todo.length > 1) { toast(t('toast.stoppedFirstError')); break; }
    }
  }
  if (inplace) await ask('undoEnd');
  S.busy = false;
  const hv = await ask('harvestAll');
  if (hv.data && Object.keys(hv.data).length) download(t('file.values') + '-' + stamp() + '.json', JSON.stringify(hv.data, null, 2));
  if (!inplace && done.length && !careful()) await commitIds(done);
  else if (!inplace && done.length) toast(t('toast.hiddenWaiting', { n: done.length }));
  else if (inplace && done.length) toast(t('toast.inplaceDone', { n: done.length }) + t(S.undoOk ? 'toast.undoAll' : 'toast.undoSteps'));
  renderBar(); renderReport();
}

async function commitIds(ids) {
  const good = ids.filter((id) => S.built.has(id));
  if (!good.length) return;
  S.busy = true; renderBar();
  const m = await ask('commitMany', { ids: good });
  S.busy = false;
  let n = 0;
  (m.results || []).forEach((x) => {
    if (x.requested) { n++; S.built.delete(x.id); S.finished.add(x.id); showConf(x.id, false); setOut(x.id, 'ok', { k: 'commit.deleted' }); }
    else setOut(x.id, 'ko', { pre: '✗ ', err: x });
  });
  if (m.error) toast('⚠ ' + errText(m));
  renderBar(); renderReport();
  if (n) toast(t('toast.deleted', { n }));
}
async function cancelIds(ids) {
  const good = ids.filter((id) => S.built.has(id));
  if (!good.length) return;
  const m = await ask('cancelMany', { ids: good });
  (m.results || []).forEach((x) => {
    if (x.removed) { S.built.delete(x.id); S.results.delete(x.id); showConf(x.id, false); setOut(x.id, '', { k: 'cancel.done' }); }
    else if (x.error) setOut(x.id, 'ko', { pre: '✗ ', err: x });
  });
  renderBar(); renderReport();
}

// ── Barre de lot
function renderBar() {
  const bar = $('#bar');
  if (!S.data) { bar.hidden = true; return; }
  bar.hidden = false;
  const ip = S.method === 'inplace';
  const ready = S.rows.filter((r) => r.componentId && !S.built.has(r.id) && !S.finished.has(r.id)).length;
  const built = S.built.size;
  bar.innerHTML = `<div class="row"><b class="grow">${esc(t('bar.title'))}</b><span class="pill ${ready ? 'p' : 'n'}">${esc(t('bar.ready', { n: ready }))}</span>${ip ? `<span class="pill ${S.finished.size ? 'p' : 'n'}">${esc(t('bar.done', { n: S.finished.size }))}</span>` : `<span class="pill ${built ? 'w' : 'n'}">${esc(t('bar.pending', { n: built }))}</span>`}</div>
    <div class="acts row">
      <button class="btn" id="b-build" ${ready && !S.busy ? '' : 'disabled'}>${esc(t('bar.reconnect', { n: ready }))}</button>
      ${S.busy ? `<button class="btn warn" id="b-stop">${esc(t('bar.stop'))}</button>` : ''}
      ${ip ? '' : `<button class="btn danger" id="b-commit" ${built && !S.busy ? '' : 'disabled'}>${esc(t('bar.commit', { n: built }))}</button>
      <button class="btn ghost" id="b-cancel" ${built && !S.busy ? '' : 'disabled'}>${esc(t('bar.cancel'))}</button>`}
    </div>
    <div class="sm">${esc(t(ip ? 'bar.note.inplace' : 'bar.note.replace'))}</div>`;
  armed($('#b-build'), 'bar.confirm', () => runBuild(S.rows.filter((r) => r.componentId).map((r) => r.id)));
  if (S.busy) $('#b-stop').onclick = () => { S.abort = true; $('#b-stop').disabled = true; $('#b-stop').textContent = t('bar.stopping'); };
  if (!ip) { $('#b-commit').onclick = () => commitIds([...S.built]); $('#b-cancel').onclick = () => cancelIds([...S.built]); }
}

// ── Rapport : reconnectées, échecs, éléments non reconnectés (clés JSON stables, textes dans la langue de l'interface)
function reportData() {
  const res = [...S.results.values()];
  const out = (x) => ({ id: x.id, name: x.name, source: x.source || null, method: x.method, detail: descText(x.detail) });
  const notDone = S.rows
    .filter((r) => !S.finished.has(r.id) && !S.built.has(r.id) && !res.some((x) => x.id === r.id))
    .map((r) => ({ id: r.id, name: r.name, statusCode: r.status, status: tagText(r.status), action: adviceText(r) }));
  return {
    language: I.lang, date: new Date().toISOString(), page: S.data?.summary.page ?? null,
    scope: S.scope, method: S.method,
    counters: { before: S.before, after: S.data ? { roots: S.data.summary.orphanRoots, nodes: S.data.summary.orphanNodes, instances: S.data.summary.instances } : null },
    reconnected: res.filter((x) => x.status === 'done').map(out),
    failed: res.filter((x) => x.status === 'failed').map(out),
    notReconnected: notDone,
  };
}
function reportText(d) {
  const L = [t('rt.title'), t('rt.header', { page: d.page, scope: t(d.scope === 'selection' ? 'scope.selection.full' : 'scope.page.full'), method: t('method.' + d.method + '.name') }), t('rt.date', { date: I.date(d.date) }), ''];
  L.push(t('rt.done', { n: d.reconnected.length })); d.reconnected.forEach((x) => L.push(`  - ${x.name}${x.detail ? ' : ' + x.detail : ''}`));
  L.push('', t('rt.failed', { n: d.failed.length })); d.failed.forEach((x) => L.push(`  - ${x.name} : ${x.detail}`));
  L.push('', t('rt.notDone', { n: d.notReconnected.length })); d.notReconnected.forEach((x) => L.push(`  - ${x.name} [${x.status}] ${x.action}`));
  return L.join('\n');
}
function renderReport() {
  const box = $('#report');
  if (!S.data) { box.hidden = true; return; }
  const d = reportData();
  box.hidden = false;
  const li = (a, f) => a.length ? '<ul class="rep-list">' + a.slice(0, 12).map(f).join('') + (a.length > 12 ? `<li>${esc(t('report.more', { n: a.length - 12 }))}</li>` : '') + '</ul>' : '';
  box.innerHTML = `<div class="row"><b class="grow">${esc(t('report.title'))}</b><span class="pill p">${esc(t('report.done', { n: d.reconnected.length }))}</span><span class="pill ${d.failed.length ? 'f' : 'n'}">${esc(t('report.failed', { n: d.failed.length }))}</span><span class="pill ${d.notReconnected.length ? 'w' : 'n'}">${esc(t('report.notDone', { n: d.notReconnected.length }))}</span></div>
    ${d.failed.length ? `<div class="sm">${esc(t('report.failures'))}</div>` + li(d.failed, (x) => `<li><b>${esc(x.name)}</b> : ${esc(x.detail)}</li>`) : ''}
    ${d.notReconnected.length ? `<div class="sm">${esc(t('report.notReconnected'))}</div>` + li(d.notReconnected, (x) => `<li><b>${esc(x.name)}</b> [${esc(x.status)}] ${esc(x.action)}</li>`) : ''}
    <div class="acts row"><button class="btn ghost sm" id="r-txt">${esc(t('report.dlTxt'))}</button><button class="btn ghost sm" id="r-json">${esc(t('report.dlJson'))}</button></div>`;
  $('#r-txt').onclick = () => download(t('file.report') + '-' + stamp() + '.txt', reportText(reportData()), 'text/plain');
  $('#r-json').onclick = () => download(t('file.report') + '-' + stamp() + '.json', JSON.stringify(reportData(), null, 2));
}

applyStatic();
