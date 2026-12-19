// The printed mushaf's ornaments, drawn by us as SVG (the user, 31 Oct 2026, ARCHITECTURE.md 5bo): the cover page before
// page 1, the decorated opening spread (al-Fatihah, al-Baqarah 2:1-5), every surah heading as the 13-line Taj print draws
// it (a beaded band with the surah's number, name, makki / madani and order of revelation, its ayahs and rukus in end
// cartouches; the basmalah under a cusped arch with arabesque corners) and the dua for completing the Quran after an-Nas.
// Matched by measurement to the archive.org 13-line print (13LineQuran, reference only: no image from it is ever served or
// committed; the pictures here are our own paths). Black ink on the page's paper (currentColor / var(--paper)), so dark
// mode needs no filter. Nothing here is Quran text that Recite, search or word counts see: no .w spans, no data-loc.
import { FONTS } from './mushaf.js';

import { faceLoaded } from './faces.js'; // the heading kit's face, loaded with the page data (api.js getPage)
const URDU = '۰۱۲۳۴۵۶۷۸۹';
export const toUrdu = n => String(n).replace(/\d/g, d => URDU[d]);
const f2 = v => (Math.round(v * 100) / 100).toString();

// The surah names as the print writes them after سُوْرَةُ (vowelled, the Indo-Pak names: 17 بنی اسرآءیل, 40 المؤمن, 41 حٰمٓ
// السجدة, 76 الدهر, 94 الم نشرح, read from the print's headings; 31 Oct 2026). Display only.
export const SURAH_NAMES = ['',
  'الْفَاتِحَةِ', 'الْبَقَرَةِ', 'اٰلِ عِمْرٰنَ', 'النِّسَآءِ', 'الْمَآئِدَةِ', 'الْاَنْعَامِ', 'الْاَعْرَافِ', 'الْاَنْفَالِ', 'التَّوْبَةِ', 'یُوْنُسَ',
  'هُوْدٍ', 'یُوْسُفَ', 'الرَّعْدِ', 'اِبْرٰهِیْمَ', 'الْحِجْرِ', 'النَّحْلِ', 'بَنِیْۤ اِسْرَآءِیْلَ', 'الْكَهْفِ', 'مَرْیَمَ', 'طٰهٰ',
  'الْاَنْبِیَآءِ', 'الْحَجِّ', 'الْمُؤْمِنُوْنَ', 'النُّوْرِ', 'الْفُرْقَانِ', 'الشُّعَرَآءِ', 'النَّمْلِ', 'الْقَصَصِ', 'الْعَنْكَبُوْتِ', 'الرُّوْمِ',
  'لُقْمٰنَ', 'السَّجْدَةِ', 'الْاَحْزَابِ', 'سَبَاٍ', 'فَاطِرٍ', 'یٰسٓ', 'الصّٰٓفّٰتِ', 'صٓ', 'الزُّمَرِ', 'الْمُؤْمِنِ',
  'حٰمٓ السَّجْدَةِ', 'الشُّوْرٰی', 'الزُّخْرُفِ', 'الدُّخَانِ', 'الْجَاثِیَةِ', 'الْاَحْقَافِ', 'مُحَمَّدٍ', 'الْفَتْحِ', 'الْحُجُرٰتِ', 'قٓ',
  'الذّٰرِیٰتِ', 'الطُّوْرِ', 'النَّجْمِ', 'الْقَمَرِ', 'الرَّحْمٰنِ', 'الْوَاقِعَةِ', 'الْحَدِیْدِ', 'الْمُجَادَلَةِ', 'الْحَشْرِ', 'الْمُمْتَحِنَةِ',
  'الصَّفِّ', 'الْجُمُعَةِ', 'الْمُنٰفِقُوْنَ', 'التَّغَابُنِ', 'الطَّلَاقِ', 'التَّحْرِیْمِ', 'الْمُلْكِ', 'الْقَلَمِ', 'الْحَآقَّةِ', 'الْمَعَارِجِ',
  'نُوْحٍ', 'الْجِنِّ', 'الْمُزَّمِّلِ', 'الْمُدَّثِّرِ', 'الْقِیٰمَةِ', 'الدَّهْرِ', 'الْمُرْسَلٰتِ', 'النَّبَاِ', 'النّٰزِعٰتِ', 'عَبَسَ',
  'التَّكْوِیْرِ', 'الْاِنْفِطَارِ', 'الْمُطَفِّفِیْنَ', 'الْاِنْشِقَاقِ', 'الْبُرُوْجِ', 'الطَّارِقِ', 'الْاَعْلٰی', 'الْغَاشِیَةِ', 'الْفَجْرِ', 'الْبَلَدِ',
  'الشَّمْسِ', 'الَّیْلِ', 'الضُّحٰی', 'اَلَمْ نَشْرَحْ', 'التِّیْنِ', 'الْعَلَقِ', 'الْقَدْرِ', 'الْبَیِّنَةِ', 'الزِّلْزَالِ', 'الْعٰدِیٰتِ',
  'الْقَارِعَةِ', 'التَّكَاثُرِ', 'الْعَصْرِ', 'الْهُمَزَةِ', 'الْفِیْلِ', 'قُرَیْشٍ', 'الْمَاعُوْنِ', 'الْكَوْثَرِ', 'الْكٰفِرُوْنَ', 'النَّصْرِ',
  'اللَّهَبِ', 'الْاِخْلَاصِ', 'الْفَلَقِ', 'النَّاسِ'];

// The dua printed after an-Nas (print page 848), read word by word from the print, its four lines as printed. Not Quran text.
export const DUA_TITLE = 'دُعَاءُ خَاتِمَةِ الْقُرْاٰنِ الْعَظِیْمِ';
export const DUA_LINES = [
  'اَللّٰهُمَّ اٰنِسْ وَحْشَتِیْ فِیْ قَبْرِیْ   اَللّٰهُمَّ ارْحَمْنِیْ بِالْقُرْاٰنِ الْعَظِیْمِ',
  'وَاجْعَلْهُ لِیْ اِمَامًا وَّنُوْرًا وَّهُدًی وَّرَحْمَةً   اَللّٰهُمَّ ذَكِّرْنِیْ',
  'مِنْهُ مَا نَسِیْتُ وَعَلِّمْنِیْ مِنْهُ مَا جَهِلْتُ وَارْزُقْنِیْ تِلَاوَتَهٗ اٰنَآءَ',
  'اللَّیْلِ وَاٰنَآءَ النَّهَارِ وَاجْعَلْهُ لِیْ حُجَّةً یَّا رَبَّ الْعَالَمِیْنَ',
];
// The cover's writing, read from the print's cover: the top cartouche (17:9) and the medallion (17:105).
export const COVER_TOP = 'اِنَّ هٰذَا الْقُرْاٰنَ یَهْدِیْ لِلَّتِیْ هِیَ اَقْوَمُ';
export const COVER_MEDALLION = ['وَبِالْحَقِّ اَنْزَلْنٰهُ', 'وَبِالْحَقِّ نَزَلَ'];
export const COVER_BOTTOM = 'GOLDNET Hifz';

// Proportions measured on the print (px of its 473 px pages; see ARCHITECTURE.md 5bo)
export const OPENING = {
  lh: 0.0932,      // a text row, of the page width (the print: 41.5 px rows in a 303 px text block, the block 0.74 of the lattice's width)
  title: 0.82,     // the title band, of a row
  arch: 1.1,       // the basmalah under its arch, of a row
  panelTop: 0.25,  // the arabesque panels, of the text block's width (75 / 303 and 85 / 303 px)
  panelBottom: 0.28,
};

const fontMap = (t, fontId) => { const f = FONTS[fontId]; return f?.map ? t.replace(/./gu, c => (c in f.map ? f.map[c] : c)) : t; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- shared SVG pieces ---------- */
let seq = 0;
// patterns: a dense arabesque (paper scrolls on ink, as the print's filled grounds) and the geometric lattice of the borders
function defs(id, t, lt) {
  const a = t, l = lt || t * 2;
  return `<defs>
<pattern id="${id}a" width="${f2(a)}" height="${f2(a)}" patternUnits="userSpaceOnUse">
<rect width="${f2(a)}" height="${f2(a)}" class="oi"/>
<path d="M0 ${f2(a * .5)}C${f2(a * .2)} ${f2(a * .05)} ${f2(a * .5)} ${f2(a * .1)} ${f2(a * .5)} ${f2(a * .35)}S${f2(a * .3)} ${f2(a * .55)} ${f2(a * .38)} ${f2(a * .42)}M${f2(a)} ${f2(a * .5)}C${f2(a * .8)} ${f2(a * .95)} ${f2(a * .5)} ${f2(a * .9)} ${f2(a * .5)} ${f2(a * .65)}S${f2(a * .7)} ${f2(a * .45)} ${f2(a * .62)} ${f2(a * .58)}" class="ops" stroke-width="${f2(a * .07)}"/>
<path d="M${f2(a * .5)} 0C${f2(a * .55)} ${f2(a * .12)} ${f2(a * .7)} ${f2(a * .2)} ${f2(a * .85)} ${f2(a * .15)}M${f2(a * .5)} ${f2(a)}C${f2(a * .45)} ${f2(a * .88)} ${f2(a * .3)} ${f2(a * .8)} ${f2(a * .15)} ${f2(a * .85)}" class="ops" stroke-width="${f2(a * .05)}"/>
<circle cx="${f2(a * .15)}" cy="${f2(a * .15)}" r="${f2(a * .07)}" class="op"/><circle cx="${f2(a * .85)}" cy="${f2(a * .85)}" r="${f2(a * .07)}" class="op"/>
</pattern>
<pattern id="${id}l" width="${f2(l)}" height="${f2(l)}" patternUnits="userSpaceOnUse">
<rect width="${f2(l)}" height="${f2(l)}" class="oi"/>
${latticeTile(l)}
</pattern>
</defs>`;
}
// one tile of the interlaced border: an eight-pointed star (two squares) whose points run on to the tile's edges, drawn as
// paper straps with an ink line down their middle (the print's knotwork)
function latticeTile(s) {
  const c = s / 2, r = s * .3, q = r * .7071;
  const sq1 = `M${f2(c)} ${f2(c - r)}L${f2(c + r)} ${f2(c)}L${f2(c)} ${f2(c + r)}L${f2(c - r)} ${f2(c)}Z`;
  const sq2 = `M${f2(c - q)} ${f2(c - q)}H${f2(c + q)}V${f2(c + q)}H${f2(c - q)}Z`;
  const arms = `M${f2(c)} ${f2(c - r)}V0M${f2(c)} ${f2(c + r)}V${f2(s)}M${f2(c - r)} ${f2(c)}H0M${f2(c + r)} ${f2(c)}H${f2(s)}` +
    `M${f2(c - q)} ${f2(c - q)}L0 0M${f2(c + q)} ${f2(c - q)}L${f2(s)} 0M${f2(c + q)} ${f2(c + q)}L${f2(s)} ${f2(s)}M${f2(c - q)} ${f2(c + q)}L0 ${f2(s)}`;
  const d = sq1 + sq2 + arms;
  return `<path d="${d}" class="ops" stroke-width="${f2(s * .09)}" stroke-linejoin="round"/><path d="${d}" class="ois" stroke-width="${f2(s * .025)}"/>` +
    `<circle cx="${f2(c)}" cy="${f2(c)}" r="${f2(s * .07)}" class="op"/><circle cx="${f2(c)}" cy="${f2(c)}" r="${f2(s * .03)}" class="oi"/>`;
}
// a row of beads between two rules (the print's dotted borders), along x from x0 to x1 at y, h tall
function beadsH(x0, x1, y, h) {
  const r = h * .3, n = Math.max(2, Math.round((x1 - x0) / (h * .85))), step = (x1 - x0) / n;
  let s = `<rect x="${f2(x0)}" y="${f2(y)}" width="${f2(x1 - x0)}" height="${f2(h)}" class="oi"/>`;
  for (let i = 0; i < n; i++) s += `<circle cx="${f2(x0 + step * (i + .5))}" cy="${f2(y + h / 2)}" r="${f2(r)}" class="op"/>`;
  return s;
}
function beadsV(x, y0, y1, w) {
  const r = w * .3, n = Math.max(1, Math.round((y1 - y0) / (w * .85))), step = (y1 - y0) / n;
  let s = `<rect x="${f2(x)}" y="${f2(y0)}" width="${f2(w)}" height="${f2(y1 - y0)}" class="oi"/>`;
  for (let i = 0; i < n; i++) s += `<circle cx="${f2(x + w / 2)}" cy="${f2(y0 + step * (i + .5))}" r="${f2(r)}" class="op"/>`;
  return s;
}
// a cartouche: a panel with pointed ogee ends (n: how far each end reaches in), or a lozenge (the opening pages' end panels)
function cartouche(x0, y0, x1, y1, n, sw) {
  const ym = (y0 + y1) / 2, h = y1 - y0;
  n = Math.min(n, (x1 - x0) / 2);
  // right end: top corner -> tip -> bottom corner; left end: bottom corner -> tip -> top corner (mirror images)
  const R = `C${f2(x1 - n * .85)} ${f2(y0)} ${f2(x1 - n * .45)} ${f2(ym - h * .32)} ${f2(x1)} ${f2(ym)}C${f2(x1 - n * .45)} ${f2(ym + h * .32)} ${f2(x1 - n * .85)} ${f2(y1)} ${f2(x1 - n)} ${f2(y1)}`;
  const L = `C${f2(x0 + n * .85)} ${f2(y1)} ${f2(x0 + n * .45)} ${f2(ym + h * .32)} ${f2(x0)} ${f2(ym)}C${f2(x0 + n * .45)} ${f2(ym - h * .32)} ${f2(x0 + n * .85)} ${f2(y0)} ${f2(x0 + n)} ${f2(y0)}`;
  const d = `M${f2(x0 + n)} ${f2(y0)}H${f2(x1 - n)}${R}H${f2(x0 + n)}${L}Z`;
  return `<path d="${d}" class="op ois" stroke-width="${f2(sw)}"/>`;
}
function cartouche2(x0, y0, x1, y1, n, sw, gap) { // with the print's inner second outline
  return cartouche(x0, y0, x1, y1, n, sw * 1.6) + `<g class="onf">${cartouche(x0 + gap * 1.2, y0 + gap, x1 - gap * 1.2, y1 - gap, Math.max(1, n - gap * .4), sw * .7)}</g>`;
}
// fill: the drawing fills its box exactly (preserveAspectRatio none): the box's px size is measured in whole px (clientWidth /
// clientHeight) and a heading row is a fraction of a px shorter, so a fitted drawing shrank and left ~2 px of paper each side
// (the band frame to frame, 2 Nov 2026); the stretch is under 2 %.
const svgOpen = (w, h, cls, fill) => `<svg class="orn-svg ${cls || ''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f2(w)} ${f2(h)}" width="${f2(w)}" height="${f2(h)}"${fill ? ' preserveAspectRatio="none"' : ''} aria-hidden="true" focusable="false">`;
// a rosette: petals round a disc (the opening arch's corners, between the panels' roundels)
function rosette(cx, cy, r, k = 8) {
  let s = `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r)}" class="op"/>`;
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2, px = cx + Math.cos(a) * r * .55, py = cy + Math.sin(a) * r * .55;
    s += `<ellipse cx="${f2(px)}" cy="${f2(py)}" rx="${f2(r * .36)}" ry="${f2(r * .18)}" transform="rotate(${f2(a * 180 / Math.PI)} ${f2(px)} ${f2(py)})" class="op ois" stroke-width="${f2(r * .07)}"/>`;
  }
  return s + `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r * .22)}" class="oi"/><circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r * .1)}" class="op"/>`;
}

/* ---------- the surah heading: a band and the basmalah's arch ---------- */
// The band (one row, w x h px): beads along the top and down both sides, the end cartouches (ayahs right, rukus left) and the
// title cartouche in the middle on an arabesque ground, a beaded rule along its foot. Measured on the print's headings
// (846, 847, 848: title 0.183-0.815 of the width, ends 0.03-0.167; beads 0.15 of the row). The band runs frame side to frame side
// (`BAND_INSET` 0; the owner, 2 Nov 2026: "The Surah headers should reach border to border as it is in the PDF"; it was inset
// 0.012 of the width, ~5 px of paper each side at 420 px); the opening pages keep their own inset inside the lattice.
export const BAND_INSET = 0;
const inset = (w, opening) => w * (opening ? .012 : BAND_INSET);
export function bandSvg(w, h, opening) {
  const id = 'o' + (++seq), bh = h * (opening ? .1 : .15), bx = inset(w, opening), top = opening ? h * .04 : h * .1;
  const x0 = bx + bh, x1 = w - bx - bh, y0 = top + bh, foot = h * .1, y1 = h - foot;
  let s = svgOpen(w, h, '', true) + defs(id, h * .2);
  s += `<rect x="${f2(bx)}" y="${f2(top)}" width="${f2(w - 2 * bx)}" height="${f2(h - top)}" class="op"/>`;
  if (opening) s += `<rect x="${f2(bx)}" y="${f2(top)}" width="${f2(w - 2 * bx)}" height="${f2(h - top - foot * .4)}" class="onf ois" stroke-width="${f2(h * .03)}"/>`;
  else s += beadsH(bx, w - bx, top, bh) + beadsV(bx, top, h, bh) + beadsV(w - bx - bh, top, h, bh) + beadsH(x0, x1, y1, foot);
  s += `<rect x="${f2(x0)}" y="${f2(y0)}" width="${f2(x1 - x0)}" height="${f2(y1 - y0)}" fill="url(#${id}a)"/>`;
  const sw = h * .022, C = bandCartouches(w, h, opening);
  for (const k of ['ay', 'rk', 'sn']) { const c = C[k]; s += cartouche2(c.x0, c.y0, c.x1, c.y1, c.n, sw, c.gap); }
  return s + '</svg>';
}
// The band's three cartouches (w x h px): ayahs on the right, rukus on the left, the title in the middle; each { x0, y0, x1, y1,
// n, gap } as cartouche2 draws it, and `inner` the inner outline the writing must stay in. ONE place for the drawing and the
// writing's room (fitOrnaments; the user, 7 Nov 2026: "Fix the Surah words to be nicely in the borders", ARCHITECTURE 5ch).
export function bandCartouches(w, h, opening) {
  const bh = h * (opening ? .1 : .15), bx = inset(w, opening), top = opening ? h * .04 : h * .1;
  const y0 = top + bh, y1 = h - h * .1;
  const cy0 = y0 + (y1 - y0) * .1, cy1 = y1 - (y1 - y0) * .1;
  const endW = w * (opening ? .17 : .137), endN = opening ? endW / 2 : h * .14, c0 = opening ? .215 : .183;
  const mk = (x0, ya, x1, yb, n, gap = h * .06) => {
    n = Math.min(n, (x1 - x0) / 2);
    const i = { x0: x0 + gap * 1.2, y0: ya + gap, x1: x1 - gap * 1.2, y1: yb - gap };
    i.n = Math.min(Math.max(1, n - gap * .4), (i.x1 - i.x0) / 2);
    return { x0, y0: ya, x1, y1: yb, n, gap, inner: i };
  };
  return {
    ay: mk(w - bx - w * .03 - endW, cy0, w - bx - w * .03, cy1, endN),
    rk: mk(bx + w * .03, cy0, bx + w * .03 + endW, cy1, endN),
    // the title's cartouche a little taller than the ends (it was cy0 - .02h .. cy1 + .02h, then .05h in 5ch), up to the beads,
    // and its two outlines closer (.045h, the ends' .06h) as printed: the writing is drawn larger inside it (5cl)
    sn: mk(w * c0, cy0 - h * .06, w * (1 - c0), cy1 + h * .06, opening ? w * .055 : w * .045, h * .045),
  };
}
// How far in from its end x a cartouche's (inner outline's) pointed end is at dy from its middle line: the ogee curve of
// cartouche() (right end: (x1 - n, y0) -> tip (x1, ym), controls (x1 - .85n, y0) and (x1 - .45n, ym - .32h)), solved for y.
export function endInset(c, dy) {
  const hh = c.y1 - c.y0, ym = (c.y0 + c.y1) / 2, n = c.n;
  if (dy >= hh / 2) return n;
  if (dy <= 0) return 0;
  const bez = (t, a, b, cc, d) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * cc + t * t * t * d; };
  const y = ym - dy;
  let lo = 0, hi = 1;
  for (let k = 0; k < 40; k++) { const t = (lo + hi) / 2; if (bez(t, c.y0, c.y0, ym - .32 * hh, ym) < y) lo = t; else hi = t; }
  const t = (lo + hi) / 2;
  return -bez(t, -n, -.85 * n, -.45 * n, 0); // x1 - x(t)
}
// The basmalah's row: the side beads go on, square arabesque blocks in the top corners and a cusped arch line from each
// down to the row's foot (the print: blocks 0.7 of the row, the spandrel 0.17 of the width; on the opening pages a rosette
// in each corner and a wider arch, 0.24)
export function archSvg(w, h, opening) {
  const id = 'o' + (++seq), bx = inset(w, opening), bh = opening ? 0 : (h * .15), x0 = bx + bh, S = w * (opening ? .24 : .17), b = h * .7;
  let s = svgOpen(w, h, '', true) + defs(id, h * .2);
  if (!opening) s += beadsV(bx, 0, h * .97, bh) + beadsV(w - bx - bh, 0, h * .97, bh);
  const side = (flip) => {
    const g = flip ? `<g transform="translate(${f2(w)} 0) scale(-1 1)">` : '<g>';
    const ox = opening ? bx : x0;
    const d = `M${f2(ox)} 0H${f2(ox + S)}C${f2(ox + S * .62)} ${f2(h * .02)} ${f2(ox + S * .72)} ${f2(h * .44)} ${f2(ox + S * .42)} ${f2(h * .46)}` +
      `C${f2(ox + S * .2)} ${f2(h * .47)} ${f2(ox + S * .26)} ${f2(h * .8)} ${f2(ox + S * .05)} ${f2(h * .92)}L${f2(ox)} ${f2(h * .97)}Z`;
    let t = `<path d="${d}" fill="url(#${id}a)"/><path d="${d}" class="onf ois" stroke-width="${f2(h * .035)}"/>`;
    const dl = `M${f2(ox + S * 1.04)} 0C${f2(ox + S * .66)} ${f2(h * .05)} ${f2(ox + S * .78)} ${f2(h * .5)} ${f2(ox + S * .44)} ${f2(h * .52)}C${f2(ox + S * .26)} ${f2(h * .53)} ${f2(ox + S * .32)} ${f2(h * .84)} ${f2(ox + S * .09)} ${f2(h * .97)}`;
    t += `<path d="${dl}" class="onf ois" stroke-width="${f2(h * .018)}"/>`;
    if (opening) t += rosette(ox + h * .32, h * .3, h * .24);
    else {
      t += `<rect x="${f2(ox)}" y="0" width="${f2(b)}" height="${f2(b)}" fill="url(#${id}a)" class="ois" stroke-width="${f2(h * .03)}"/>`;
      t += `<rect x="${f2(ox + b * .22)}" y="${f2(b * .22)}" width="${f2(b * .56)}" height="${f2(b * .56)}" class="op ois" stroke-width="${f2(h * .03)}"/>`;
      t += `<rect x="${f2(ox + b * .36)}" y="${f2(b * .36)}" width="${f2(b * .28)}" height="${f2(b * .28)}" class="oi"/>`;
    }
    return g + t + '</g>';
  };
  return s + side(false) + side(true) + '</svg>';
}
// The heading's writing (HTML in the page's font over the band): "(١٠٨) سُوْرَةُ الْكَوْثَرِ مَكِّيَّةٌ (١٥)", اٰیَاتُهَا on the right,
// رُكُوْعُهَا (رُكُوْعَاتُهَا for more than one) on the left, as printed
export function headingHtml(s, fontId) {
  const name = SURAH_NAMES[s.id] || s.name_arabic;
  const place = s.revelation_place === 'makkah' ? 'مَكِّیَّةٌ' : 'مَدَنِیَّةٌ';
  const rk = s.ruku_count === 1 ? 'رُكُوْعُهَا' : 'رُكُوْعَاتُهَا';
  const t = x => esc(fontMap(x, fontId));
  // the brackets come from an ordinary font (the mushaf fonts draw none)
  const num = n => `<span class="nm"><b>(</b>${toUrdu(n)}<b>)</b></span>`;
  return `<span class="orn-bg" data-orn="band"></span>` +
    `<span class="si ay"><span class="in">${t('اٰیَاتُهَا')} ${toUrdu(s.verses_count)}</span></span>` +
    `<span class="sn"><span class="in">${num(s.id)}<span class="tt">${t('سُوْرَةُ ' + name + ' ' + place)}</span>${num(s.revelation_order)}</span></span>` +
    `<span class="si rk"><span class="in">${t(rk)} ${s.ruku_count ? toUrdu(s.ruku_count) : ''}</span></span>`;
}

/* ---------- the opening pages: lattice border and arabesque panels ---------- */
// the interlaced border round the whole opening page (w x h), 0.11 of the width wide, an outer and an inner rule
export function latticeSvg(w, h, band) {
  const id = 'o' + (++seq), t = band;
  let s = svgOpen(w, h) + defs(id, t * .3, t * .5);
  const d = `M0 0H${f2(w)}V${f2(h)}H0ZM${f2(t)} ${f2(t)}V${f2(h - t)}H${f2(w - t)}V${f2(t)}Z`;
  s += `<path d="${d}" fill="url(#${id}l)" fill-rule="evenodd"/>`;
  s += `<rect x="${f2(t * .03)}" y="${f2(t * .03)}" width="${f2(w - t * .06)}" height="${f2(h - t * .06)}" class="onf ois" stroke-width="${f2(t * .05)}"/>`;
  s += `<rect x="${f2(t)}" y="${f2(t)}" width="${f2(w - 2 * t)}" height="${f2(h - 2 * t)}" class="onf ois" stroke-width="${f2(t * .05)}"/>`;
  return s + '</svg>';
}
// a panel of four spiral roundels on an arabesque ground (above and below the opening pages' text)
export function panelSvg(w, h) {
  const id = 'o' + (++seq), k = 4, r = Math.min(h * .43, w / (k * 2.3));
  let s = svgOpen(w, h) + defs(id, h * .16);
  s += `<rect width="${f2(w)}" height="${f2(h)}" fill="url(#${id}a)"/>`;
  for (let i = 0; i < k; i++) {
    const cx = w * (i + .5) / k, cy = h / 2, flip = i % 2 ? -1 : 1;
    s += `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r)}" class="op ois" stroke-width="${f2(r * .05)}"/>`;
    s += `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(r * .84)}" class="onf ois" stroke-width="${f2(r * .14)}"/>`;
    for (let j = 0; j < 22; j++) { const a = j / 22 * Math.PI * 2; s += `<circle cx="${f2(cx + Math.cos(a) * r * .84)}" cy="${f2(cy + Math.sin(a) * r * .84)}" r="${f2(r * .045)}" class="op"/>`; }
    // the spiral: from the rim inwards, about one and a half turns
    let d = '';
    for (let j = 0; j <= 60; j++) { const a = flip * (j / 60) * Math.PI * 3 - Math.PI / 2, rr = r * (.7 - .4 * j / 60); d += (j ? 'L' : 'M') + f2(cx + Math.cos(a) * rr) + ' ' + f2(cy + Math.sin(a) * rr); }
    s += `<path d="${d}" class="onf ois" stroke-width="${f2(r * .06)}"/>`;
    s += rosette(cx, cy, r * .3);
    // a leaf between two roundels
    if (i < k - 1) { const lx = w * (i + 1) / k; s += `<path d="M${f2(lx)} ${f2(h * .08)}C${f2(lx + r * .3)} ${f2(h * .35)} ${f2(lx + r * .3)} ${f2(h * .65)} ${f2(lx)} ${f2(h * .92)}C${f2(lx - r * .3)} ${f2(h * .65)} ${f2(lx - r * .3)} ${f2(h * .35)} ${f2(lx)} ${f2(h * .08)}Z" class="op ois" stroke-width="${f2(r * .05)}"/>` + rosette(lx, h / 2, r * .16, 6); }
  }
  s += `<rect x="0" y="0" width="${f2(w)}" height="${f2(h)}" class="onf ois" stroke-width="${f2(h * .02)}"/>`;
  return s + '</svg>';
}

/* ---------- an opening page traced from the print (mushaf.js renderPageFont, PF_PAGE): its ornament is taller than the frame is wide
   in the 800 dpi files, so it stands in the frame's middle at 0.84 of the frame's height (its header above it on the page); the room round it is our lattice border, as the
   print's opening pages fill the whole frame with their ornament (the user, 17 Dec 2026: "the white space around should be filled
   with a similar design"). w x h: the frame; gx, gy: the border's width beside and above / below the ornament. ---------- */
export function openFillSvg(w, h, gx, gy) {
  ensureCss();
  const id = 'o' + (++seq), t = Math.max(gx, gy), sw = t * .05;
  let s = svgOpen(w, h) + defs(id, t * .3, t * .5);
  s += `<path d="M0 0H${f2(w)}V${f2(h)}H0ZM${f2(gx)} ${f2(gy)}V${f2(h - gy)}H${f2(w - gx)}V${f2(gy)}Z" fill="url(#${id}l)" fill-rule="evenodd"/>`;
  s += `<rect x="${f2(gx - sw)}" y="${f2(gy - sw)}" width="${f2(w - 2 * gx + 2 * sw)}" height="${f2(h - 2 * gy + 2 * sw)}" class="onf ois" stroke-width="${f2(sw)}"/>`;
  return s + '</svg>';
}

/* ---------- the print's heading traced from its scans (tools/printfont/heading.py, 8 Nov 2026) ---------- */
// A heading font: the band (beads, arabesque, the three cartouches without writing), the basmalah's row and the sample surahs'
// own writing, each glyph drawn from the band's top-left corner with 1em = the band's width. The glyphs are stretched onto the
// row (fitOrnaments: font size = the row's width, scaleY to its height); our writing goes into the cartouches' traced shapes.
function kitGlyphs(kind, cps, w, h, family) {
  // --kr: the drawing's height in em (its em is its width): the element as tall as its ink, never a whole em of empty box below
  return `<span class="kit-g kit-${kind}" aria-hidden="true" data-r="${(h / w).toFixed(6)}" style="font-family:'${family}';--kr:${(h / w).toFixed(6)}">${cps.map(c => String.fromCodePoint(c)).join('')}</span>`;
}
// The cartouches of the kit in the heading's px (w x h, the band stretched onto it): { x0, y0, x1, y1, inner, wAt(cy, dy) },
// wAt = the interior's width over the rows cy - dy .. cy + dy (the narrowest of them: the pointed ends and scallops)
export function kitCartouches(kit, w, h) {
  const out = {};
  for (const k of ['ay', 'sn', 'rk']) {
    const c = kit.cart[k], prof = c.prof.map(([y, l, r]) => [y * h, l * w, r * w]);
    const box = { x0: c.x0 * w, y0: c.y0 * h, x1: c.x1 * w, y1: c.y1 * h };
    box.wAt = (cy, dy) => { let m = Infinity; for (const [y, l, r] of prof) if (Math.abs(y - cy) <= dy) m = Math.min(m, r - l); return Number.isFinite(m) ? m : box.x1 - box.x0; };
    box.cxAt = (cy, dy) => { let best = null; for (const [y, l, r] of prof) if (Math.abs(y - cy) <= dy && (!best || r - l < best[1] - best[0])) best = [l, r]; return best ? (best[0] + best[1]) / 2 : (box.x0 + box.x1) / 2; };
    out[k] = { ...box, inner: box };
  }
  return out;
}

/* ---------- hooks used by mushaf.js ---------- */
// After renderPage has built the rows (before it is fitted): the headings and basmalah arches of the print look, the
// opening pages' panels and stars, the dua after an-Nas. ctx: { look, tj, opening, font (FONTS entry id), surahs }
export function decoratePage(el, page, ctx) {
  ensureCss();
  const print = ctx.look === 'print' && !ctx.tj;
  if (print) {
    el.classList.add('orn');
    // the print's own heading traced from its scans (tools/printfont/heading.py) when installed: every heading but the opening
    // pages' drawn with it (8 Nov 2026, the user: "make the surah headings exact"); else our drawn band and arch
    // only in the printed-page (scan) look, like the page fonts: the publisher's artwork never in the typeset looks or the public
    // reader (web/open/ draws with view 'typeset'), and only once its face is loaded (api.js getPage, faces.js)
    const kit = !ctx.opening && ctx.view !== 'typeset' && page.headingkit && faceLoaded(page.headingkit.url) ? page.headingkit : null;
    if (kit) { el.classList.add('hkit'); el._headingkit = kit; }
    for (const row of el.querySelectorAll('.ml.surah')) {
      const s = ctx.surahs?.find(x => x.id === +row.dataset.surah);
      const h = row.querySelector('.surah-hdr');
      if (s && h) {
        h.classList.add('orn-hdr');
        if (kit) {
          const own = kit.writing?.[s.id];
          h.classList.add('kit'); if (own) h.classList.add('kit-own');
          h.innerHTML = kitGlyphs('band', kit.band.cps, kit.band.w, kit.band.h, kit.family) + (own ? kitGlyphs('wr', [own], kit.band.w, kit.band.h, kit.family) : '') +
            headingHtml(s, ctx.fontId).replace(/<span class="orn-bg" data-orn="band"><\/span>/, '');
        } else h.innerHTML = headingHtml(s, ctx.fontId);
      }
      // the basmalah under it (or al-Fatihah's first ayah, its basmalah) sits in the arch
      const next = row.nextElementSibling;
      if (next && (next.classList.contains('basmallah') || (ctx.opening && next.querySelector('.w[data-loc$=":1:1"], .w[data-loc^="1:1:"]')))) {
        next.classList.add('orn-arch');
        // with the kit the basmalah's row is the print's whole (corner blocks, arch and the basmalah as written there)
        if (kit && next.classList.contains('basmallah')) { next.classList.add('kit'); next.insertAdjacentHTML('afterbegin', kitGlyphs('arch', kit.arch.cps, kit.arch.w, kit.arch.h, kit.family)); }
        else next.insertAdjacentHTML('afterbegin', '<span class="orn-bg" data-orn="arch"></span>');
      }
    }
    if (ctx.opening) {
      const fr = el.querySelector('.orn-frame');
      fr?.insertAdjacentHTML('afterbegin', '<span class="orn-bg" data-orn="lattice"></span>');
      for (const b of el.querySelectorAll('.orn-band')) b.insertAdjacentHTML('afterbegin', '<span class="orn-bg" data-orn="panel"></span>');
      // al-Fatihah's margin: ☆ beside 1:5 and 1:7's عَلَیْهِمْ, ★ at its end over the ruku label (as printed)
      if (page.page === 1 && page.surahs?.[0] === 1) for (const [loc, star] of [['1:5:1', '☆'], ['1:7:5', '☆'], ['1:7:10', '★']]) {
        const w = el.querySelector(`.w[data-loc="${loc}"]`); const row = w?.closest('.ml'); if (!row) continue;
        const m = document.createElement('span'); m.className = 'orn-star'; m.textContent = star; m.dataset.line = row.dataset.line;
        const r = (page.rukus || []).find(x => x.loc === loc);
        if (r) m.insertAdjacentHTML('beforeend', `<span class="rk"><i>${toUrdu(r.surah_ruku)}</i><b>ع</b><i>${toUrdu(r.ayahs)}</i></span>`);
        el.appendChild(m);
      }
    }
  }
  // the dua after an-Nas (all typeset looks): the empty rows under the last ayah, no rules there, as printed
  const lastRow = page.lines.findIndex(l => l.words?.some(w => w.kind === 'end' && /^114:6:/.test(w.loc || '')));
  if (lastRow >= 0) {
    const rows = [...el.querySelectorAll('.frame > .ml')];
    const k = rows.findIndex(r => +r.dataset.line === page.lines[lastRow].line);
    const empty = rows.slice(k + 1);
    if (k >= 0 && empty.length >= 5 && empty.every(r => r.classList.contains('blank'))) {
      for (const r of empty) r.classList.add('orn-duarow');
      const d = document.createElement('div');
      d.className = 'orn-dua';
      d.style.setProperty('--k', k + 1);
      d.setAttribute('aria-label', 'Dua for completing the Quran (not Quran text)');
      d.innerHTML = `<div class="dt">${esc(fontMap(DUA_TITLE, ctx.fontId))}</div>` + DUA_LINES.map((l, i) => `<div class="dl${i === DUA_LINES.length - 1 ? ' last' : ''}">${esc(fontMap(l, ctx.fontId))}</div>`).join('');
      el.querySelector('.frame').appendChild(d);
    }
  }
}
// Called at the end of every fit (mushaf.js fitLines): draws each ornament at the size its box has now, and keeps the
// heading's title inside its cartouche (a smaller type size, never squeezed).
export function fitOrnaments(el) {
  for (const bg of el.querySelectorAll('[data-orn]')) {
    const box = bg.parentElement, w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) continue;
    const key = `${w}x${h}`;
    if (bg.dataset.size === key) continue;
    bg.dataset.size = key;
    const kind = bg.dataset.orn, opening = !!el.classList.contains('opening');
    bg.innerHTML = kind === 'band' ? bandSvg(w, h, opening) : kind === 'arch' ? archSvg(w, h, opening)
      : kind === 'lattice' ? latticeSvg(w, h, Math.min(parseFloat(getComputedStyle(box).paddingLeft), parseFloat(getComputedStyle(box).paddingTop)) * .86) : panelSvg(w, h);
  }
  // the heading kit's glyphs (1em = the band's width) stretched onto their row: font size = the row's width, scaleY to its height
  for (const g of el.querySelectorAll('.kit-g')) {
    const box = g.parentElement, w = box.clientWidth, h = box.clientHeight; if (!w || !h) continue;
    g.style.fontSize = w.toFixed(2) + 'px';
    g.style.transform = `scaleY(${(h / (w * +g.dataset.r)).toFixed(5)})`;
  }
  // the writing of each heading inside its cartouche (5ch): placed on the drawn cartouche's inner outline, sized by its measured
  // ink (marks included) so it stays inside the pointed ends and under the top line with a margin, centred on the cartouche;
  // a smaller type size where it is too big, never squeezed
  const opening = el.classList.contains('opening');
  for (const hdr of el.querySelectorAll('.orn-hdr')) fitHeading(hdr, opening);
  for (const hdr of el.querySelectorAll('.surah-hdr:not(.orn-hdr)')) fitPlainHeading(hdr); // the colour tajweed look's band
  if (document.fonts && document.fonts.status !== 'loaded' && !el._ornFonts) {
    el._ornFonts = true; // measured with a fallback font: again once the fonts are in
    document.fonts.ready.then(() => { el._ornFonts = false; if (!el.isConnected) return; for (const hdr of el.querySelectorAll('.orn-hdr')) fitHeading(hdr, opening); for (const hdr of el.querySelectorAll('.surah-hdr:not(.orn-hdr)')) fitPlainHeading(hdr); });
  }
  // al-Fatihah's stars level with their rows, in the outer margin
  for (const st of el.querySelectorAll('.orn-star')) {
    const row = el.querySelector(`.ml[data-line="${st.dataset.line}"]`); if (!row) continue;
    const r = row.getBoundingClientRect(), p = el.getBoundingClientRect(), z = p.width / el.offsetWidth || 1;
    st.style.top = (((r.top + r.bottom) / 2 - p.top) / z).toFixed(1) + 'px';
  }
}

// The ink of a heading's writing in the heading's own px: each text run's box (its element) and its marks over and under the
// baseline, measured on a canvas in its own font (actual ascent / descent), on its own baseline (a probe at the run's end).
// Layout offsets only, never screen boxes (the user's issue 2 of 8 Nov 2026, ARCHITECTURE 5cl): a page fitted while it turns
// (perspective + rotateY, app.js turnIn / the swipe) or slides has screen boxes that are no scale of its own px, and the writing
// was set off-centre and over the frame (as-Saffat after turning to it). Offsets ignore every transform, the page's own too.
let inkCtx = null;
const offsetIn = (e, root) => { let x = 0, y = 0; for (let n = e; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; if (n.offsetParent === null) break; } return { x, y }; };
export function headingInk(inn, hdr) {
  inkCtx ??= document.createElement('canvas').getContext('2d');
  let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
  const walker = document.createTreeWalker(inn, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const txt = n.data.trim(); if (!txt) continue;
    const host = n.parentElement, cs = getComputedStyle(host);
    inkCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = inkCtx.measureText(txt);
    const probe = document.createElement('i'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline;margin:0;padding:0;border:0';
    // in a flex container (.in, .nm) a probe appended there is a flex item of its own, centred, not on the text's baseline: the
    // run is wrapped in a span for the measure and the probe put after it inside (the review of 8 Nov 2026: side writing 3-7 px low)
    const flex = /flex/.test(getComputedStyle(host).display);
    let wrapS = null;
    if (flex) { wrapS = document.createElement('span'); host.insertBefore(wrapS, n); wrapS.appendChild(n); wrapS.appendChild(probe); }
    else host.appendChild(probe);
    const base = offsetIn(probe, hdr).y; probe.remove();
    if (wrapS) { host.insertBefore(n, wrapS); wrapS.remove(); }
    const o = offsetIn(host, hdr), adv = m.width, right = o.x + host.offsetWidth;
    // a run that is its element's whole text spans the element; otherwise its advance from the element's right (RTL)
    const own = host.textContent.trim() === txt;
    l = Math.min(l, own ? o.x : right - adv); r = Math.max(r, right);
    t = Math.min(t, base - m.actualBoundingBoxAscent); b = Math.max(b, base + m.actualBoundingBoxDescent);
  }
  if (!Number.isFinite(l)) return null;
  return { l, r, t, b };
}
// How full a cartouche's writing is drawn (5cl): its ink as tall as the inner outline less the margin, or as wide as the room
// between the pointed ends, whichever comes first; the printed 13-line headings fill their cartouches like this (the writing
// was only ever made smaller, so it stayed at the CSS size: half the cartouche's height in the title).
export const HDR_FILL = { sn: 1, ay: .95, rk: .95 };
export const HDR_MAX_FS = 3; // never more than 3x the heading's CSS size (a stray measure can't blow it up)
// in the kit's traced cartouches: the writing's ink up to KIT_FILL_H of the interior's height (all of it less the margin), its
// width checked over the middle 60 % of its height (KIT_BODY = half of that: the letters' bodies; the print's own headings fill
// their cartouches so)
export const KIT_FILL_H = 1, KIT_BODY = 0.3;
function fitHeading(hdr, opening) {
  const w = hdr.clientWidth, h = hdr.clientHeight; if (!w || !h) return;
  if (hdr.classList.contains('kit-own')) return; // the print's own writing (a sample surah): nothing to fit
  const kit = hdr.classList.contains('kit') ? hdr.closest('.mpage')?._headingkit : null;
  const C = kit ? kitCartouches(kit, w, h) : bandCartouches(w, h, opening);
  for (const [sel, k] of [['.si.ay', 'ay'], ['.sn', 'sn'], ['.si.rk', 'rk']]) {
    const box = hdr.querySelector(':scope > ' + sel), inn = box?.firstElementChild; if (!inn) continue;
    const c = C[k].inner, m = Math.max(2, h * .04) + .5, cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2;
    // m: the margin, + .5 px for the whole-px layout offsets the ink is measured with
    // the box is the cartouche's inner outline; the writing is sized from it (grown or shrunk) and centred on it
    Object.assign(box.style, { left: c.x0.toFixed(2) + 'px', width: (c.x1 - c.x0).toFixed(2) + 'px', top: c.y0.toFixed(2) + 'px', height: (c.y1 - c.y0).toFixed(2) + 'px', right: 'auto', bottom: 'auto', fontSize: '' });
    inn.style.transform = '';
    const fs0 = parseFloat(getComputedStyle(box).fontSize);
    let fs = fs0;
    for (let pass = 0; pass < 10; pass++) {
      const ink = headingInk(inn, hdr); if (!ink) break;
      const iw = ink.r - ink.l, ih = ink.b - ink.t; if (!(iw > 0 && ih > 0)) break;
      const hRoom = ((c.y1 - c.y0) - 2 * m) * (c.wAt ? KIT_FILL_H : HDR_FILL[k]);
      // the kit's cartouches: the room across where the letters' bodies are (the middle 60 % of the writing's height); the
      // traced interior narrows to its scallops at the top and bottom, where only a few marks reach
      const dy = ih / 2 + m, wRoom = (c.wAt ? c.wAt(cy, ih * KIT_BODY + m) : (c.x1 - c.x0) - 2 * endInset(c, dy)) - 2 * m;
      const s = Math.min(wRoom / iw, hRoom / ih);
      // within 1 % below the room: done; over it always shrinks (a little under, so the next pass ends it)
      if (s >= 0.99 && s <= 1.01) break;
      // at most half or twice per pass: a pointed end's room grows as the writing gets lower (the opening's lozenges)
      const next = Math.min(fs0 * HDR_MAX_FS, fs * (s > 1 ? Math.min(s, 2) : Math.max(0.5, s * 0.995)));
      if (Math.abs(next - fs) < 0.05) break;
      fs = next; box.style.fontSize = fs.toFixed(2) + 'px';
    }
    // a last check: never past the room (the growth above can overshoot by a rounding)
    for (let k2 = 0; k2 < 4; k2++) {
      const ink = headingInk(inn, hdr); if (!ink) break;
      const iw = ink.r - ink.l, ih = ink.b - ink.t, dy = ih / 2 + m;
      const s = Math.min(((c.wAt ? c.wAt(cy, ih * KIT_BODY + m) : (c.x1 - c.x0) - 2 * endInset(c, dy)) - 2 * m) / iw, ((c.y1 - c.y0) - 2 * m) * (c.wAt ? KIT_FILL_H : 1) / ih);
      if (s >= 1) break;
      fs *= Math.max(0.5, s * 0.99); box.style.fontSize = fs.toFixed(2) + 'px';
    }
    // centre the ink (not the font's em box) on the cartouche (the kit's: on its narrowest rows' middle over the writing's height)
    const ink = headingInk(inn, hdr);
    const cx2 = ink && c.cxAt ? c.cxAt(cy, (ink.b - ink.t) * KIT_BODY + m) : cx;
    if (ink) inn.style.transform = `translate(${(cx2 - (ink.l + ink.r) / 2).toFixed(2)}px, ${(cy - (ink.t + ink.b) / 2).toFixed(2)}px)`;
  }
}

// The band of the looks without our drawn heading (the colour tajweed print's): its writing inside the band's inner outline,
// between its corner ornaments, with a margin; one type-size factor for the three writings, each centred on the band's
// middle line by its ink (5ch)
function fitPlainHeading(hdr) {
  const parts = [...hdr.children].filter(e => e.classList.contains('si') || e.classList.contains('sn'));
  if (!parts.length || !hdr.clientWidth) return;
  const cs = getComputedStyle(hdr), bw = parseFloat(cs.borderTopWidth) || 0;
  const orn = parseFloat(getComputedStyle(hdr, '::before').width) || 0, ol = Math.max(0, -parseFloat(cs.outlineOffset) || 0) + (parseFloat(cs.outlineWidth) || 0);
  const H = hdr.offsetHeight, W = hdr.offsetWidth, m = Math.max(2, H * .05);
  const top = bw + ol + m, bot = H - bw - ol - m, left = bw + Math.max(orn, ol) + m, right = W - bw - Math.max(orn, ol) - m;
  for (const e of parts) { e.style.fontSize = ''; e.style.transform = ''; }
  const base = parts.map(e => parseFloat(getComputedStyle(e).fontSize));
  let k = 1;
  for (let pass = 0; pass < 4; pass++) {
    const inks = parts.map(e => headingInk(e, hdr)); if (inks.some(x => !x)) return;
    const ih = Math.max(...inks.map(x => x.b - x.t)), l = Math.min(...inks.map(x => x.l)), r = Math.max(...inks.map(x => x.r));
    const s = Math.min(1, (bot - top) / ih, (right - left) / (r - l));
    if (s >= 0.999) break;
    k *= s * 0.99; parts.forEach((e, i) => { e.style.fontSize = (base[i] * k).toFixed(2) + 'px'; });
  }
  const cy = (top + bot) / 2;
  for (const e of parts) { const ink = headingInk(e, hdr); if (ink) e.style.transform = `translateY(${(cy - (ink.t + ink.b) / 2).toFixed(2)}px)`; }
}

/* ---------- the cover page (before page 1; printed page 1) ---------- */
// our page 0: no Quran text on it, nothing for Recite; the lattice frame, the top cartouche (17:9), the medallion with
// 17:105 in paper on a black disc, the bottom cartouche. Proportions of the print's cover (348 x 560 px inside its margin).
export const COVER_ASPECT = 1.56;
export function coverData(mushaf) { return { mushaf, page: 0, cover: true, lines: [], surahs: [], verses: [], juz: null, lines_per_page: 13 }; }
export function coverSvg(W, H) {
  const id = 'o' + (++seq), t = W * .115;
  let s = svgOpen(W, H) + defs(id, W * .022, t * .5);
  s += `<rect width="${f2(W)}" height="${f2(H)}" class="op"/>`;
  const d = `M0 0H${f2(W)}V${f2(H)}H0ZM${f2(t)} ${f2(t)}V${f2(H - t)}H${f2(W - t)}V${f2(t)}Z`;
  s += `<path d="${d}" fill="url(#${id}l)" fill-rule="evenodd"/>`;
  s += `<rect x="${f2(W * .004)}" y="${f2(W * .004)}" width="${f2(W * .992)}" height="${f2(H - W * .008)}" class="onf ois" stroke-width="${f2(W * .006)}"/>`;
  s += `<rect x="${f2(t)}" y="${f2(t)}" width="${f2(W - 2 * t)}" height="${f2(H - 2 * t)}" class="onf ois" stroke-width="${f2(W * .006)}"/>`;
  // the cartouches: a ruled box, arabesque ends, the writing on a pointed panel (the print: 0.11 of the height, inset 0.035)
  const cart = (y0, y1) => {
    const x0 = t + W * .04, x1 = W - t - W * .04, h = y1 - y0;
    let c = `<rect x="${f2(x0)}" y="${f2(y0)}" width="${f2(x1 - x0)}" height="${f2(h)}" fill="url(#${id}a)" class="ois" stroke-width="${f2(W * .005)}"/>`;
    c += `<rect x="${f2(x0 + h * .1)}" y="${f2(y0 + h * .1)}" width="${f2(x1 - x0 - h * .2)}" height="${f2(h * .8)}" class="onf ois" stroke-width="${f2(W * .003)}"/>`;
    return c + cartouche2(x0 + (x1 - x0) * .14, y0 + h * .16, x1 - (x1 - x0) * .14, y1 - h * .16, h * .45, W * .004, h * .07);
  };
  s += cart(H * .095, H * .205) + cart(H * .795, H * .905);
  // the medallion: a scalloped lozenge of arabesque with finials above and below, the black disc in its middle
  const cx = W / 2, cy = H * .5, rx = W * .34, ry = H * .2, R = W * .21;
  let lz = '';
  const pts = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % 4];
    const n = 5;
    for (let j = 0; j < n; j++) { // scallops along each side, bulging outwards
      const u0 = j / n, u1 = (j + 1) / n, px = ax + (bx - ax) * u1, py = ay + (by - ay) * u1;
      const um = (u0 + u1) / 2, mx = ax + (bx - ax) * um, my = ay + (by - ay) * um;
      const ox = (mx - cx) * .09, oy = (my - cy) * .09;
      lz += (i === 0 && j === 0 ? `M${f2(ax)} ${f2(ay)}` : '') + `Q${f2(mx + ox)} ${f2(my + oy)} ${f2(px)} ${f2(py)}`;
    }
  }
  s += `<path d="${lz}Z" fill="url(#${id}a)" class="ois" stroke-width="${f2(W * .006)}"/>`;
  for (const dir of [-1, 1]) { // finials
    const fy = cy + dir * ry;
    s += `<path d="M${f2(cx)} ${f2(fy + dir * H * .075)}C${f2(cx + W * .05)} ${f2(fy + dir * H * .05)} ${f2(cx + W * .03)} ${f2(fy + dir * H * .01)} ${f2(cx)} ${f2(fy - dir * H * .01)}C${f2(cx - W * .03)} ${f2(fy + dir * H * .01)} ${f2(cx - W * .05)} ${f2(fy + dir * H * .05)} ${f2(cx)} ${f2(fy + dir * H * .075)}Z" fill="url(#${id}a)" class="ois" stroke-width="${f2(W * .005)}"/>`;
    s += rosette(cx, fy + dir * H * .04, W * .025, 6);
  }
  for (const dir of [-1, 1]) s += `<circle cx="${f2(cx + dir * (rx + W * .02))}" cy="${f2(cy)}" r="${f2(W * .012)}" class="oi"/>`;
  s += `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(R * 1.06)}" class="op ois" stroke-width="${f2(W * .005)}"/>`;
  s += `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(R)}" class="oi"/>`;
  s += `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(R * .93)}" class="onf ops" stroke-width="${f2(W * .003)}"/>`;
  return s + '</svg>';
}
export function renderCover(container, page, opts) {
  ensureCss();
  const w = opts.width, H = w * COVER_ASPECT;
  const el = document.createElement('article');
  const font = FONTS[opts.fontId] || FONTS.hanafi;
  el.className = `mpage cover orn ${opts.look === 'tajweed' ? 'tajweed' : 'print'} ${font.cls} side-r`;
  el.dataset.page = '0';
  el.style.setProperty('--w', w + 'px');
  el.style.setProperty('--qfont', font.family + ', serif');
  el.setAttribute('aria-label', 'Cover');
  const t = x => esc(fontMap(x, opts.fontId));
  el.innerHTML = `<div class="cv" style="height:${f2(H)}px">${coverSvg(w * .92, H * .97)}` +
    `<div class="cv-top">${t(COVER_TOP)}</div>` +
    `<div class="cv-mid">${COVER_MEDALLION.map(l => `<span>${t(l)}</span>`).join('')}</div>` +
    `<div class="cv-bot">${esc(COVER_BOTTOM)}</div></div>`;
  container.appendChild(el);
  return { el, words: new Map() };
}

/* ---------- styles (kept here so styles.css stays as it is) ---------- */
let cssDone = false;
function ensureCss() {
  if (cssDone || typeof document === 'undefined') return; cssDone = true;
  const st = document.createElement('style'); st.id = 'orn-css'; st.textContent = CSS; document.head.appendChild(st);
}
export const CSS = `
.orn-svg { display: block; width: 100%; height: 100%; overflow: visible; }
.orn-svg .oi { fill: currentColor; } .orn-svg .op { fill: var(--paper); } .orn-svg .onf { fill: none; }
.orn-svg .ois { stroke: currentColor; } .orn-svg .ops { stroke: var(--paper); fill: none; }
.mpage.orn .orn-bg { position: absolute; inset: 0; z-index: 0; pointer-events: none; color: var(--ink); }
/* the heading band: the writing sits on the drawn cartouches (no border, no image, no filter of the older band) */
.mpage.orn .ml.surah { position: relative; padding: 0; }
.mpage.orn .ml.surah .mi { position: absolute; inset: 0; transform: none !important; width: auto !important; display: block; }
.mpage.orn .ml.surah { clip-path: none; }
.mpage.orn .surah-hdr.orn-hdr { position: absolute; inset: 0; width: auto; height: auto; max-width: none; border: 0; border-radius: 0; padding: 0; background: none; filter: none; overflow: visible; display: block; font-size: calc(var(--lh) * .5); }
.mpage.orn .orn-hdr > .si, .mpage.orn .orn-hdr > .sn { position: absolute; z-index: 1; top: 14%; bottom: 10%; display: flex; align-items: center; justify-content: center; gap: .45em; background: none; border: 0; border-radius: 0; padding: 0; white-space: nowrap; overflow: visible; line-height: 1; }
.mpage.orn .orn-hdr > .si { font-size: .62em; width: 11.7%; }
.mpage.orn .orn-hdr > .si.ay { right: 5.1%; } .mpage.orn .orn-hdr > .si.rk { left: 5.1%; }
.mpage.orn .orn-hdr > .sn { left: 22%; right: 22%; font-weight: normal; }
.mpage.orn .orn-hdr .in { display: inline-flex; align-items: center; gap: .45em; flex: none; }
.mpage.orn .orn-hdr .nm { font-size: .72em; display: inline-flex; align-items: center; gap: .35em; direction: rtl; }
.mpage.orn .orn-hdr .nm b { font-family: 'Times New Roman', serif; font-weight: normal; font-size: .9em; }
.mpage.orn .orn-hdr .nm { unicode-bidi: isolate; }
/* the print's heading kit (tools/printfont/heading.py): its glyphs drawn from the row's top-left corner, stretched in JS */
.mpage.orn .kit-g { position: absolute; left: 0; top: 0; z-index: 0; display: block; height: calc(var(--kr, 1) * 1em); overflow: visible; line-height: 1em; white-space: pre; direction: ltr; transform-origin: 0 0; color: var(--ink); pointer-events: none; user-select: none; font-weight: normal; }
/* the print's own writing drawn instead: ours kept in the page, unseen (transparent, no halo), so screen readers, copying and
   selection still have it (visibility: hidden took it out of all three, the review of 8 Nov 2026) */
.mpage.orn .orn-hdr.kit-own > .si, .mpage.orn .orn-hdr.kit-own > .sn { color: transparent; text-shadow: none; -webkit-text-stroke: 0; }
/* our writing in the print's cartouches: the print's heading hand is heavier than the text's (a stroke of 0.03 em) */
.mpage.orn .orn-hdr.kit > .si .in, .mpage.orn .orn-hdr.kit > .sn .in { -webkit-text-stroke: .03em currentColor; }
.mpage.orn .ml.orn-arch.kit .w.basm { color: transparent; text-shadow: none; -webkit-text-stroke: 0; } /* the basmalah as written in the print's row (the kit's glyph): ours unseen but kept (its halo is a text-shadow) */
.mpage.orn .ml.orn-arch.kit { position: relative; }
/* the print's heading block has no rule of ours: its bead chain divides band and basmalah, and nothing is drawn under the basmalah */
.mpage.orn.hkit .ml.surah:has(.orn-hdr.kit), .mpage.orn.hkit .ml.orn-arch.kit { border-bottom-color: transparent; }
/* the basmalah under its arch */
.mpage.orn .ml.orn-arch { position: relative; }
.mpage.orn .ml.orn-arch .mi { position: relative; z-index: 1; }
/* the opening pages: lattice round the page, arabesque panels, rows as printed */
.mpage.orn.opening .orn-frame { position: relative; background: none; border: 0; outline: 0; margin: 0; padding: calc(var(--w) * .101) calc(var(--w) * .12); color: var(--ink); }
.mpage.orn.opening .orn-inner { position: relative; padding: 0; border: calc(var(--w) * .004) double var(--ink); background: var(--paper); z-index: 1; }
.mpage.orn.opening .orn-band { position: relative; background: none; border: 0; border-bottom: 1px solid var(--ink); }
.mpage.orn.opening .orn-band.top { height: calc(var(--w) * .68 * ${OPENING.panelTop}); }
.mpage.orn.opening .orn-band.bottom { height: calc(var(--w) * .68 * ${OPENING.panelBottom}); border-bottom: 0; border-top: 1px solid var(--ink); }
.mpage.orn.opening .frame { border: 0; outline: 0; margin: 0; }
.mpage.orn.opening .ml.surah { height: calc(var(--lh) * ${OPENING.title}); }
.mpage.orn.opening .ml.orn-arch { height: calc(var(--lh) * ${OPENING.arch}); }
.mpage.orn.opening .orn-hdr > .sn { left: 24%; right: 24%; }
.mpage.orn.opening .orn-hdr > .si { width: 9.4%; } .mpage.orn.opening .orn-hdr > .si.ay { right: 8.6%; } .mpage.orn.opening .orn-hdr > .si.rk { left: 8.6%; }
body[data-theme] .mpage.orn .surah-hdr.orn-hdr { filter: none; }
/* the colour look's heading band frame side to frame side too (the owner, 2 Nov 2026; it was 0.82 of the page, inside the row's padding) */
.mpage.tajweed:not(.opening) .ml.surah { padding-left: 0; padding-right: 0; }
.mpage.tajweed:not(.opening) .ml.surah .mi { width: 100%; }
.mpage.tajweed:not(.opening) .ml.surah .surah-hdr { width: 100%; max-width: none; }
body[data-theme="dark"] .mpage.orn.opening .orn-frame, body[data-theme="dark"] .mpage.orn.opening .orn-band { filter: none; }
.mpage.orn .orn-star { position: absolute; z-index: 3; font-size: calc(var(--w) * .035); line-height: 1; transform: translateY(-50%); color: var(--ink); pointer-events: none; font-family: 'Noto Sans Symbols 2', 'DejaVu Sans', sans-serif; }
.mpage.orn .orn-star .rk { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; font-family: var(--qfont), serif; font-size: .55em; line-height: 1.05; }
.mpage.orn .orn-star .rk i { font-style: normal; } .mpage.orn .orn-star .rk b { font-weight: normal; font-size: 1.3em; }
.mpage.orn.side-r .orn-star { right: calc(var(--w) * .002); } .mpage.orn.side-l .orn-star { left: calc(var(--w) * .002); }
/* the dua after an-Nas: no rules under the empty rows, the heading and four lines as printed */
.mpage .ml.orn-duarow { border-bottom-color: transparent; }
.mpage .orn-dua { position: absolute; left: 0; right: 0; top: calc(var(--lh) * var(--k)); padding: 0 calc(var(--w) * .05); direction: rtl; font-family: var(--qfont), serif; color: var(--ink); pointer-events: none; z-index: 1; }
.mpage .orn-dua .dt { height: var(--lh); display: flex; align-items: center; justify-content: center; font-size: calc(var(--lh) * .5); }
.mpage .orn-dua .dl { height: calc(var(--lh) * .8); line-height: calc(var(--lh) * .8); font-size: calc(var(--lh) * .4); text-align: justify; text-align-last: justify; white-space: nowrap; }
.mpage .orn-dua .dl.last { text-align-last: right; }
/* the cover */
.mpage.cover { padding: calc(var(--w) * .04); }
.mpage.cover .cv { position: relative; color: var(--ink); }
.mpage.cover .cv > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.mpage.cover .cv-top, .mpage.cover .cv-bot { position: absolute; left: 25%; right: 25%; display: flex; align-items: center; justify-content: center; white-space: nowrap; direction: rtl; font-family: var(--qfont), serif; }
.mpage.cover .cv-top { top: 11.2%; height: 7.9%; font-size: calc(var(--w) * .036); }
.mpage.cover .cv-bot { top: 81.2%; height: 7.9%; font-size: calc(var(--w) * .038); font-family: system-ui, sans-serif; font-weight: 600; letter-spacing: .04em; direction: ltr; }
.mpage.cover .cv-mid { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: calc(var(--w) * .36); display: flex; flex-direction: column; align-items: center; gap: .1em; color: var(--paper); font-family: var(--qfont), serif; font-size: calc(var(--w) * .058); line-height: 1.5; direction: rtl; white-space: nowrap; }
`;
