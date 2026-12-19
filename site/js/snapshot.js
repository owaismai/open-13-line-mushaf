// A picture of the rows around the given word elements, redrawn on a canvas from the page's own elements (backgrounds, rules,
// text; the chosen elements outlined red), never a screen capture. Used by the app's problem reports (report.js, ARCHITECTURE 5bp)
// and the public reader's reports (web/open/, 5bw). Returns a JPEG data URL, or null for a scan page or a page not on screen.
// Glyphs of the fonts traced from the print (a page font's words and decor, the heading kit's band and basmalah: ARCHITECTURE
// 5co) are drawn from their own font at their em box: they have no width, or a width the text walk would place wrong (the kit's
// basmalah box came out empty: the review of 9 Nov 2026).
const GLYPHS = '.kit-g, .pf-decor, .pfg';
export async function snapshot(els, wholePage) {
  const pageEl = els[0]?.closest?.('.mpage') || wholePage || document.querySelector('#spread .mpage');
  if (!pageEl || pageEl.classList.contains('scan')) return null; // a picture of the print: no rows of ours to redraw
  const pr = pageEl.getBoundingClientRect();
  if (!pr.width || !pr.height) return null;
  let top = pr.top, bottom = pr.bottom;
  // the rows around the chosen words: their .ml rows, or on a page-font page their spans (each covers its row's band)
  const ml = [...new Set(els.map(e => e.closest?.('.ml')).filter(Boolean))];
  const rows = ml.length ? ml : els.filter(e => e.closest?.('.pfwrap'));
  if (rows.length) {
    const rr = rows.map(r => r.getBoundingClientRect()), rh = rr[0].height || 40;
    top = Math.max(pr.top, Math.min(...rr.map(r => r.top)) - rh); bottom = Math.min(pr.bottom, Math.max(...rr.map(r => r.bottom)) + rh);
  }
  const w = pr.width, h = bottom - top, scale = Math.min(2, 900 / w);
  const cv = document.createElement('canvas'); cv.width = Math.round(w * scale); cv.height = Math.round(h * scale);
  const g = cv.getContext('2d'); g.scale(scale, scale);
  const cs = getComputedStyle(pageEl);
  g.fillStyle = opaque(cs.backgroundColor) || opaque(getComputedStyle(document.body).backgroundColor) || '#fff'; g.fillRect(0, 0, w, h);
  const within = r => r.width > 0 && r.bottom > top && r.top < bottom;
  // backgrounds first (mistake colours, the ayah highlight bands), then rules, then the text
  for (const el of pageEl.querySelectorAll('.hl-band, .juz-band, .w, .rule')) {
    const r = el.getBoundingClientRect(); if (!within(r)) continue;
    const st = getComputedStyle(el), bg = opaque(st.backgroundColor, true);
    if (bg) { g.fillStyle = bg; g.fillRect(r.left - pr.left, r.top - top, r.width, r.height); }
    if (el.classList.contains('rule')) { g.fillStyle = st.borderTopColor || st.color; g.fillRect(r.left - pr.left, r.top - top, r.width, Math.max(1, r.height)); }
    if (els.includes(el)) { g.strokeStyle = '#d33'; g.lineWidth = 2; g.strokeRect(r.left - pr.left - 2, r.top - top - 2, r.width + 4, r.height + 4); }
  }
  for (const el of pageEl.querySelectorAll(GLYPHS)) {
    const st = getComputedStyle(el), fs = parseFloat(st.fontSize) || 0, text = el.textContent;
    if (!fs || !text || st.visibility === 'hidden' || st.display === 'none') continue;
    const r = el.getBoundingClientRect();
    g.save();
    g.font = `${st.fontStyle} ${st.fontWeight} ${fs}px ${st.fontFamily}`; g.fillStyle = st.color; g.direction = 'ltr';
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    const asc = g.measureText(text).fontBoundingBoxAscent ?? fs;
    const t = st.transform && st.transform !== 'none' ? new DOMMatrix(st.transform) : null; // fitOrnaments' stretch, origin 0 0
    g.translate(r.left - pr.left, r.top - top);
    if (t) g.scale(t.a, t.d);
    g.fillText(text, 0, asc);
    g.restore();
  }
  const walk = document.createTreeWalker(pageEl, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const text = n.nodeValue; if (!text || !text.trim()) continue;
    const el = n.parentElement, st = getComputedStyle(el);
    if (el.closest(GLYPHS + ', .pft')) continue; // .pft: a page font's text for screen readers, never seen
    if (st.visibility === 'hidden' || st.display === 'none') continue;
    range.selectNodeContents(n); const r = range.getBoundingClientRect(); if (!within(r)) continue;
    g.font = st.font || `${st.fontSize} ${st.fontFamily}`; g.fillStyle = st.color; g.direction = st.direction === 'ltr' ? 'ltr' : 'rtl';
    g.textAlign = 'right'; g.textBaseline = 'alphabetic';
    const m = g.measureText(text), asc = m.fontBoundingBoxAscent ?? m.actualBoundingBoxAscent ?? r.height * 0.75, desc = m.fontBoundingBoxDescent ?? 0;
    const y = r.top - top + (r.height - (asc + desc)) / 2 + asc;
    g.fillText(text, r.right - pr.left, y);
  }
  await new Promise(res => setTimeout(res, 0));
  return cv.toDataURL('image/jpeg', 0.72);
}
function opaque(c, any) {
  if (!c || c === 'transparent') return null;
  const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return c;
  const p = m[1].split(',').map(s => s.trim()); const a = p.length > 3 ? +p[3] : 1;
  if (a === 0) return null;
  return any || a === 1 ? c : `rgb(${p[0]},${p[1]},${p[2]})`;
}
