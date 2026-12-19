// The Open 13-line Mushaf reader (the user, 2 Nov 2026: "a quran reader published, and when you click on a word, you can report the
// word not looking correct, or click the side margin words like thuluth, nisf etc, or click a line, or click a ayah and then report
// its not looking correct, or anything missing"; ARCHITECTURE.md 5bw, docs/OPEN_MUSHAF_PROJECT.md).
// The pages are drawn by the app's own renderPage (../js/mushaf.js), so what people report is exactly what the app shows.
// No account, no Recite, no settings: read, tap, report. Reports go to /api/open/reports (server/api/openmushaf.js), which can
// mirror them to GitHub issues; "Open on GitHub" makes a pre-filled issue instead.
import cfg from './config.js';
import { renderPage, loadFont, FONTS, printedPage, fromPrinted } from '../js/mushaf.js';
import { snapshot } from '../js/snapshot.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { meta: null, pages: 0, page: 1, data: null, el: null, topics: null, repo: cfg.repo || '', reports: [], cache: new Map() };

// ---------- data ----------
async function getJson(u) { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.json(); }
const metaUrl = () => (cfg.data === 'static' ? `${cfg.dataBase}/meta.json` : '/api/meta');
function pageUrl(n) { return cfg.data === 'static' ? `${cfg.dataBase}/${cfg.mushaf}/${String(n).padStart(3, '0')}.json` : `/api/mushaf/${cfg.mushaf}/page/${n}`; }
function getPage(n) {
  if (!S.cache.has(n)) S.cache.set(n, getJson(pageUrl(n)).catch(e => { S.cache.delete(n); throw e; }));
  return S.cache.get(n);
}
const FALLBACK_TOPICS = [
  ['mushaf_shape', 'Letter shape looks different', 'word row ayah'], ['mushaf_marks', 'Harakah or sign wrong or misplaced', 'word row ayah'],
  ['mushaf_spacing', 'Spacing or width', 'word row ayah'], ['mushaf_linebreak', 'Line ends on a different word', 'word row ayah'],
  ['mushaf_margin', 'Margin mark wrong or missing', 'margin row ayah page'], ['mushaf_missing', 'Something missing', 'word row ayah margin heading page'],
  ['mushaf_extra', 'Something not in the print', 'word row ayah margin heading page'], ['mushaf_heading', 'Heading, frame or page number', 'heading row page'],
  ['mushaf_other', 'Other', 'word row ayah margin heading page'],
].map(([code, label, t]) => ({ code, label, note: '', targets: t.split(' ') }));
async function topics() {
  if (S.topics) return S.topics;
  if (cfg.reportApi) {
    try { const r = await getJson(cfg.reportApi.replace(/\/reports$/, '/topics')); S.topics = r.topics; if (!S.repo && r.repo) S.repo = r.repo; return S.topics; } catch { /* static copy or offline */ }
  }
  return (S.topics = FALLBACK_TOPICS);
}

// ---------- drawing ----------
function pageWidth() {
  const main = $('#om-main'), room = main.clientWidth - 16;
  return Math.max(300, Math.min(760, room));
}
async function show(n, { loc = null } = {}) {
  n = Math.max(1, Math.min(S.pages || 847, +n || 1));
  S.page = n;
  if (location.hash.split('?')[0] !== `#/p/${n}`) history.replaceState(null, '', `#/p/${n}${loc ? `?loc=${loc}` : ''}`);
  $('#om-goto').textContent = `Page ${printedPage(cfg.mushaf, n)}`;
  const pd = await getPage(n);
  if (S.page !== n) return;
  S.data = pd;
  draw();
  if (loc) for (const sp of S.el.querySelectorAll(`.w[data-loc="${loc}"]`)) sp.classList.add('om-flash');
  loadReports(n);
  for (const k of [n + 1, n - 1]) if (k >= 1 && k <= S.pages) getPage(k).catch(() => {});
}
function draw() {
  const spread = $('#om-spread'), main = $('#om-main');
  const once = w => { spread.innerHTML = ''; S.el = renderPage(spread, S.data, { fontId: 'hanafi', view: 'typeset', look: 'print', width: w, surahs: S.meta.surahs }).el; };
  let w = pageWidth();
  once(w);
  // the whole page on screen when there is room for it at a readable size (as the app's Whole page, 5k)
  const room = main.clientHeight - 12, tall = spread.offsetHeight;
  if (tall > room + 1) { const w2 = Math.floor(w * room / tall); if (w2 >= 300 && w2 < w) once(w2); }
  markReports();
}

// ---------- what was tapped ----------
function rowOfY(y) {
  let best = null, d = Infinity;
  for (const r of S.el.querySelectorAll('.ml')) { const b = r.getBoundingClientRect(); const dd = y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0; if (dd < d) { d = dd; best = r; } }
  return best;
}
const lineOf = row => (row && row.dataset.line ? +row.dataset.line : null);
// every target the tap could mean, the most specific first
function targetsAt(ev) {
  const t = ev.target, out = [], page = S.page, printed = printedPage(cfg.mushaf, page);
  const label = t.closest('.mlabel');
  const word = !label && t.closest('.w[data-loc]');
  const row = t.closest('.ml') || (label ? rowOfY(label.getBoundingClientRect().top + 4) : null) || rowOfY(ev.clientY);
  const line = lineOf(row);
  if (label) {
    const kind = label.classList.contains('ruku') ? 'ruku mark' : label.classList.contains('juzname') ? 'juz name' : label.classList.contains('quarter') ? (label.textContent.replace(/^ع/, '').trim() || 'quarter mark') : 'margin mark';
    out.push({ type: 'margin', page, printed, line, label: kind, title: `Margin: ${kind}`, els: [label] });
  }
  if (word && word.classList.contains('end')) {
    const ayah = word.dataset.ayah;
    out.push({ type: 'ayah', page, printed, line, ayah, loc: word.dataset.loc, title: `Ayah ${ayah} (its number)`, els: [...S.el.querySelectorAll(`.w[data-ayah="${ayah}"]`)] });
  } else if (word) {
    const loc = word.dataset.loc, text = [...S.el.querySelectorAll(`.w[data-loc="${loc}"]`)].map(s => s.textContent).join('');
    out.push({ type: 'word', page, printed, line, loc, word: text, title: `Word ${loc}`, sub: text, els: [...S.el.querySelectorAll(`.w[data-loc="${loc}"]`)] });
  }
  const head = t.closest('.ml.surah, .ml.basmallah, .phdr, .pftr, .orn-frame .orn-band');
  if (head) {
    const what = head.classList.contains('surah') ? 'surah heading' : head.classList.contains('basmallah') ? 'basmalah' : head.classList.contains('phdr') ? 'page header' : head.classList.contains('pftr') ? 'page footer' : 'ornament';
    out.push({ type: 'heading', page, printed, line: head.classList.contains('ml') ? line : null, label: what, title: what[0].toUpperCase() + what.slice(1), els: [head] });
  }
  if (row && line && !row.classList.contains('surah') && !row.classList.contains('basmallah')) out.push({ type: 'row', page, printed, line, title: `Line ${line}`, els: [...row.querySelectorAll('.w')], box: row });
  if (word) {
    const ayah = word.dataset.ayah;
    if (ayah && !out.some(o => o.type === 'ayah')) out.push({ type: 'ayah', page, printed, line, ayah, title: `Ayah ${ayah}`, els: [...S.el.querySelectorAll(`.w[data-ayah="${ayah}"]`)] });
  }
  out.push({ type: 'page', page, printed, line, title: `The whole page${line ? ` (near line ${line})` : ''}`, els: [], box: S.el });
  return out;
}
function outline(target) {
  for (const e of document.querySelectorAll('.om-sel')) e.classList.remove('om-sel');
  if (!target) return;
  for (const e of target.box ? [target.box] : target.els) e.classList.add('om-sel');
}

// ---------- the report sheet ----------
let current = null;
async function openSheet(ev) {
  const all = targetsAt(ev);
  current = { all, target: all[0], topic: null };
  const tps = await topics();
  const sheet = $('#om-sheet');
  const render = () => {
    const t = current.target;
    outline(t);
    const offered = tps.filter(x => !x.targets || x.targets.includes(t.type));
    if (!offered.some(x => x.code === current.topic)) current.topic = null;
    sheet.innerHTML = `
      <div class="om-card">
        <h2 id="om-sheet-h">Report: not like the print</h2>
        <p class="om-small">Printed page ${t.printed} · our page ${t.page}${t.line ? ` · line ${t.line}` : ''}</p>
        <div class="om-group" role="radiogroup" aria-label="What is it about">
          ${all.map((x, i) => `<button class="om-chip${x === t ? ' on' : ''}" data-ti="${i}" role="radio" aria-checked="${x === t}">${esc(x.title)}${x.sub ? ` <span class="om-ar" dir="rtl">${esc(x.sub)}</span>` : ''}</button>`).join('')}
        </div>
        <h3>What is wrong?</h3>
        <div class="om-group" role="radiogroup" aria-label="What is wrong">
          ${offered.map(x => `<button class="om-chip${x.code === current.topic ? ' on' : ''}" data-topic="${x.code}" role="radio" aria-checked="${x.code === current.topic}" title="${esc(x.note || '')}">${esc(x.label)}</button>`).join('')}
        </div>
        <label class="om-field">Note <span class="om-small">(what the print has, e.g. "the print has ے here")</span>
          <textarea id="om-text" rows="3" maxlength="2000">${esc(current.text || '')}</textarea></label>
        <label class="om-field">Photo of the same place in your printed mushaf <span class="om-small">(optional, helps most)</span>
          <input id="om-photo" type="file" accept="image/*" capture="environment"></label>
        <details class="om-more"><summary>Your name or email (optional)</summary>
          <label class="om-field">Name, shown with the report <input id="om-name" maxlength="60" value="${esc(current.name || '')}"></label>
          <label class="om-field">Email, only so we can ask you; never published <input id="om-contact" type="email" maxlength="200" value="${esc(current.contact || '')}"></label>
        </details>
        <label class="om-agree"><input type="checkbox" id="om-public" ${current.agree ? 'checked' : ''}> This report (note, photo, name) is public, for everyone working on the mushaf.</label>
        <p class="om-err" id="om-err" hidden></p>
        <div class="om-actions">
          <button class="om-btn" id="om-cancel">Cancel</button>
          ${S.repo ? `<a class="om-btn" id="om-gh" target="_blank" rel="noopener">Open on GitHub</a>` : ''}
          ${cfg.reportApi ? `<button class="om-btn om-primary" id="om-send">Send report</button>` : ''}
        </div>
      </div>`;
    const keep = () => { current.text = $('#om-text').value; current.name = $('#om-name').value; current.contact = $('#om-contact').value; current.agree = $('#om-public').checked; };
    sheet.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => { keep(); current.target = all[+b.dataset.ti]; render(); });
    sheet.querySelectorAll('[data-topic]').forEach(b => b.onclick = () => { keep(); current.topic = b.dataset.topic; render(); });
    $('#om-cancel').onclick = closeSheet;
    const gh = $('#om-gh');
    if (gh) { const upd = () => { keep(); gh.href = issueUrl(current, tps); }; upd(); sheet.addEventListener('input', upd); gh.addEventListener('pointerdown', upd); }
    const send = $('#om-send');
    if (send) send.onclick = () => { keep(); submit(send, tps); };
  };
  render();
  sheet.hidden = false;
}
function closeSheet() { $('#om-sheet').hidden = true; outline(null); current = null; }
function where(t) {
  return t.type === 'word' ? `word ${t.loc}${t.word ? ` (${t.word})` : ''}` : t.type === 'ayah' ? `ayah ${t.ayah}` : t.type === 'row' ? `line ${t.line}`
    : t.type === 'margin' ? `margin mark "${t.label}"${t.line ? ` at line ${t.line}` : ''}` : t.type === 'heading' ? `${t.label}${t.line ? ` at line ${t.line}` : ''}` : 'the page';
}
function issueUrl(c, tps) {
  const t = c.target, tp = tps.find(x => x.code === c.topic);
  const title = `${tp ? tp.label : 'Not like the print'}: ${where(t)}, page ${t.page} (printed ${t.printed})`;
  const body = [`**What:** ${tp ? tp.label : '(choose)'}`, `**Where:** ${where(t)} · page ${t.page} (printed ${t.printed})${t.type !== 'row' && t.line ? `, line ${t.line}` : ''}`, '',
    c.text ? c.text : '_Describe what the printed mushaf has here; drag a photo of your printed page into this box._', '',
    `[Open this page in the reader](${location.origin}${location.pathname}#/p/${t.page}${t.loc ? `?loc=${t.loc}` : ''})`, '',
    '```json', JSON.stringify({ target: { type: t.type, page: t.page, printed: t.printed, line: t.line, loc: t.loc || null, ayah: t.ayah || null, label: t.label || null }, mushaf: cfg.mushaf }), '```'].join('\n');
  const q = new URLSearchParams({ title, body, labels: ['report', `target:${t.type}`].concat(tp ? [`topic:${tp.code.replace(/^mushaf_/, '')}`] : []).join(',') });
  return `https://github.com/${S.repo}/issues/new?${q}`;
}
async function photoData(file) {
  if (!file) return null;
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82);
}
async function submit(btn, tps) {
  const err = $('#om-err'); err.hidden = true;
  const fail = m => { err.textContent = m; err.hidden = false; btn.disabled = false; btn.textContent = 'Send report'; };
  const c = current; if (!c) return;
  if (!c.topic) return fail('Choose what is wrong.');
  if (c.topic === 'mushaf_other' && !c.text.trim()) return fail('Write what is wrong in the note.');
  if (!c.agree) return fail('Tick that the report is public.');
  btn.disabled = true; btn.textContent = 'Sending…';
  try {
    const t = c.target;
    outline(null);
    const shot = await snapshot(t.els.length ? t.els : [...(t.box || S.el).querySelectorAll('.w')].slice(0, 1), S.el).catch(() => null);
    outline(t);
    const photo = await photoData($('#om-photo').files[0]).catch(() => null);
    const body = {
      topic: c.topic, text: c.text, name: c.name || null, contact: c.contact || null, public: true, mushaf: cfg.mushaf,
      target: { type: t.type, page: t.page, printed: t.printed, line: t.line, loc: t.loc || null, ayah: t.ayah || null, label: t.label || null, word: t.word || null },
      screenshot: shot, photo,
      device: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio, ua: navigator.userAgent.slice(0, 200) },
    };
    const r = await fetch(cfg.reportApi, { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'hifz' }, body: JSON.stringify(body) });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) return fail(out.error || `Not sent (${r.status}).`);
    $('#om-sheet').innerHTML = `<div class="om-card"><h2>Thank you</h2><p>Report #${out.id} is in. It will be checked against the print${S.repo ? ` and tracked on <a href="https://github.com/${esc(S.repo)}/issues" target="_blank" rel="noopener">GitHub</a>` : ''}.</p><div class="om-actions"><button class="om-btn om-primary" id="om-ok">Done</button></div></div>`;
    $('#om-ok').onclick = closeSheet;
    loadReports(S.page);
  } catch (e) { fail('Not sent: ' + e.message); }
}

// ---------- what is already reported ----------
async function loadReports(n) {
  S.reports = [];
  if (!cfg.reportApi) return renderReps();
  try { const r = await getJson(`${cfg.reportApi}?page=${n}`); if (S.page === n) S.reports = r.reports || []; } catch { /* offline */ }
  markReports(); renderReps();
}
function markReports() {
  if (!S.el) return;
  for (const e of S.el.querySelectorAll('.om-rep')) e.classList.remove('om-rep');
  for (const r of S.reports) {
    const t = r.target || {};
    if (t.type === 'word' && t.loc) S.el.querySelectorAll(`.w[data-loc="${t.loc}"]`).forEach(e => e.classList.add('om-rep'));
    else if (t.type === 'ayah' && t.ayah) S.el.querySelectorAll(`.w.end[data-ayah="${t.ayah}"]`).forEach(e => e.classList.add('om-rep'));
    else if (t.type === 'row' && t.line) S.el.querySelector(`.ml[data-line="${t.line}"]`)?.classList.add('om-rep');
    else if (t.type === 'margin' && t.line) {
      const row = S.el.querySelector(`.ml[data-line="${t.line}"]`), rb = row?.getBoundingClientRect();
      const lab = rb && [...S.el.querySelectorAll('.mlabel')].find(l => { const b = l.getBoundingClientRect(), y = (b.top + b.bottom) / 2; return y >= rb.top - 2 && y <= rb.bottom + 2; });
      (lab || row)?.classList.add('om-rep');
    }
  }
}
function renderReps() {
  const b = $('#om-reps');
  b.hidden = !S.reports.length;
  b.textContent = `${S.reports.length} reported`;
  b.onclick = () => {
    const sheet = $('#om-sheet');
    sheet.innerHTML = `<div class="om-card"><h2>Reported on this page</h2><ul class="om-list">${S.reports.map(r => `<li><b>${esc(r.topic_label)}</b> · ${esc(where(r.target || {}))} <span class="om-small">${esc(r.status)}</span>${r.text ? `<br><span class="om-small">${esc(r.text.slice(0, 160))}</span>` : ''}${r.issue ? ` <a href="${esc(r.issue)}" target="_blank" rel="noopener">issue</a>` : ''}</li>`).join('')}</ul><div class="om-actions"><button class="om-btn om-primary" id="om-ok">Close</button></div></div>`;
    $('#om-ok').onclick = closeSheet; sheet.hidden = false;
  };
}

// ---------- about ----------
function about() {
  const sheet = $('#om-sheet');
  const gh = S.repo ? `https://github.com/${esc(S.repo)}` : null;
  sheet.innerHTML = `<div class="om-card"><h2>Open 13-line Mushaf</h2>
    <p>The 13-line Indo-Pak mushaf typeset as Unicode text, so apps can search it, highlight words and follow recitation, while every page looks like the printed mushaf: the same lines, the same letter shapes, the same marks in the margin.</p>
    <p>It is a work in progress. Where a page here differs from your printed mushaf, tap the spot and report it. Each report is checked against the print and fixed in the open data, never by editing the Quran text.</p>
    <p class="om-small">Text, word data and layout: Quranic Universal Library (qul.tarteel.ai) and Quran.com. Layout modelled on the Taj Company 13-line print. Font: Indopak Nastaleeq (QuranWBW), adjusted to the print with the Quran.com team's permission. Made by Mikroserv, created by Owais Moosagie.</p>
    ${gh ? `<p><a href="${gh}" target="_blank" rel="noopener">The project on GitHub</a> · <a href="${gh}/issues" target="_blank" rel="noopener">all reports</a></p>` : ''}
    <div class="om-actions"><button class="om-btn om-primary" id="om-ok">Read</button></div></div>`;
  $('#om-ok').onclick = () => { closeSheet(); history.replaceState(null, '', `#/p/${S.page}`); };
  sheet.hidden = false;
}

// ---------- navigation ----------
function gotoPrompt() {
  const v = prompt('Printed page number, or surah:ayah (e.g. 2:255)', String(printedPage(cfg.mushaf, S.page)));
  if (!v) return;
  const m = /^\s*(\d{1,3})\s*:\s*(\d{1,3})\s*$/.exec(v);
  if (m) return gotoAyah(+m[1], +m[2]);
  const n = parseInt(v, 10); if (n) show(fromPrinted(cfg.mushaf, n));
}
async function gotoAyah(s, a) {
  if (cfg.data === 'api') {
    try { const r = await getJson(`/api/mushaf/${cfg.mushaf}/locate?loc=${s}:${a}:1`); return show(r.page, { loc: `${s}:${a}:1` }); } catch { /* fall through */ }
  }
  const idx = S.meta.ayahPages; // static copy: meta.json carries the first page of each ayah
  const p = idx && idx[`${s}:${a}`]; if (p) show(p, { loc: `${s}:${a}:1` }); else alert('Not found');
}
function route() {
  const h = location.hash;
  if (h.startsWith('#/about')) return about();
  const m = /^#\/p\/(\d+)(?:\?loc=([\d:]+))?/.exec(h);
  show(m ? +m[1] : S.page, { loc: m && m[2] });
}

async function start() {
  for (const [id, f] of Object.entries(cfg.fonts || {})) if (FONTS[id]) Object.assign(FONTS[id], f);
  const [meta] = await Promise.all([getJson(metaUrl()), loadFont('hanafi')]);
  S.meta = meta;
  S.pages = (meta.mushafs || []).find(m => m.id === cfg.mushaf)?.pages || 847;
  topics();
  $('#om-next').onclick = () => show(S.page + 1);
  $('#om-prev').onclick = () => show(S.page - 1);
  $('#om-goto').onclick = gotoPrompt;
  $('#om-spread').addEventListener('click', ev => { if (ev.target.closest('.mpage')) openSheet(ev); });
  $('#om-sheet').addEventListener('click', ev => { if (ev.target.id === 'om-sheet') closeSheet(); });
  addEventListener('keydown', ev => {
    if (ev.key === 'Escape') closeSheet();
    if (!$('#om-sheet').hidden || ev.target.closest('input, textarea')) return;
    if (ev.key === 'ArrowLeft') show(S.page + 1); else if (ev.key === 'ArrowRight') show(S.page - 1);
  });
  // a swipe right = the next page (a right-to-left book, as in the app, 5j)
  let x0 = null;
  $('#om-main').addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  $('#om-main').addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70) show(S.page + (dx > 0 ? 1 : -1)); }, { passive: true });
  let rt = null;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => S.data && draw(), 150); });
  addEventListener('hashchange', route);
  route();
}
start().catch(e => { $('#om-spread').innerHTML = `<p class="om-err">Could not load the mushaf: ${esc(e.message)}</p>`; });
