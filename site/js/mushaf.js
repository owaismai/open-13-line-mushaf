// 13-line Mushaf page renderer. Lines come from the layout data; nothing ever re-wraps.
// Each word is a <span class="w" data-loc> so recitation/memorisation state is per word while the page keeps its geometry.
export const FONTS = {
  hanafiC: { label: 'Indopak Nastaleeq Hanafi, compressed (as on QUL)', family: 'IndopakNastaleeqCompressed', file: '/fonts/indopak-nastaleeq-hanafi-compressed.ttf', pua: true, ratio: 0.054, cls: 'font-hanafi' },
  // the font patched to the print (tools/patch_font.py, made at install by fetch_fonts.sh; QuranWBW's permission, LICENSES.md);
  // the font as downloaded if the patched file is not there
  hanafi: { label: 'Indopak Nastaleeq (Hanafi)', family: 'IndopakNastaleeq', file: '/fonts/indopak-nastaleeq-hanafi-print.ttf', fallback: '/fonts/indopak-nastaleeq-hanafi.ttf', pua: true, ratio: 0.054, cls: 'font-hanafi' },
  kfgqpc: { label: 'KFGQPC Nastaleeq', family: 'KFGQPCNastaleeq', file: '/fonts/kfgqpc-nastaleeq.ttf', pua: false, ratio: 0.052, cls: 'font-kfgqpc' },
  dk: { label: 'DigitalKhatt IndoPak (open licence)', family: 'DigitalKhattIndoPak', file: '/fonts/DigitalKhattIndoPak.otf', pua: false, ratio: 0.05, cls: 'font-dk',
    map: { 'ی': 'ي', 'ۡ': 'ْ', 'ۤ': 'ٓ', '۠': '', 'ۗ': '', '۫': '', '۬': '' } },
  // the Madani 15-line layouts' font (7 Nov 2026, ARCHITECTURE 5ck): KFGQPC's own Hafs font for their KFGQPC Hafs text, used
  // unmodified (fetched by tools/fetch_fonts.sh, LICENSES.md); only for those layouts (madani: never in the Indo-Pak font list)
  hafs: { label: 'KFGQPC Hafs (Madani)', family: 'KFGQPCHafs', file: '/fonts/kfgqpc-uthmanic-hafs.ttf', pua: false, ratio: 0.05, cls: 'font-hafs', madani: true },
};
// The Madani 15-line page (the KFGQPC 1405 / 1421 / 1441 prints): its text block is about 1.6 times as tall as it is wide.
export const MADANI_ASPECT = 1.6;
export const isMadaniPage = page => page?.division === 'madani';
import { tajweedRuns, paintRuns } from './tajweed.js';
import { splitApart, apartPlan, joinsNext } from './apart.js'; // words written apart / joined as the print (5ch)
import { renderCover, decoratePage, fitOrnaments, OPENING, openFillSvg } from './ornaments.js'; // the cover, headings, opening pages, dua (5bo)
import { faceLoaded } from './faces.js'; // the print's fonts (page fonts, heading kit) are loaded with the page data (5co)
const loaded = new Map();
const READY = new Set(); // fonts known to be loaded (renderPage refits a Madani page when its font arrives)
export const PATCHED = new Set(); // font families whose patched (print) file loaded
export async function loadFont(id) {
  const f = FONTS[id];
  if (!f) return false;
  if (loaded.has(id)) return loaded.get(id);
  const p = (async () => {
    try {
      // ?f=<font version> (server/http.js fontVersion): a re-patched font is fetched again despite the year-long cache
      const fv = (typeof document !== 'undefined' && document.querySelector?.('meta[name="font-version"]')?.content) || '';
      const u = x => fv ? `${x}?f=${fv}` : x;
      const face = new FontFace(f.family, f.fallback ? `url(${u(f.file)}), url(${u(f.fallback)})` : `url(${u(f.file)})`);
      await face.load();
      document.fonts.add(face);
      // the font patched at install (tools/patch_font.py) draws the print's final ج ح خ ع غ itself; the font as downloaded is cut
      // in CSS (cutLetter). Told apart by the فے ligature, shortened in the patched font (75 vs 117 px at 100 px)
      try { const c = document.createElement('canvas').getContext('2d'); c.font = `100px "${f.family}"`; if (c.measureText('\u0641\u06D2').width < 95) PATCHED.add(f.family); } catch {}
      return true;
    } catch (e) { console.warn('font not available', id, e.message); return false; }
  })();
  loaded.set(id, p);
  return p;
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toArDigits = n => String(n).replace(/\d/g, d => AR_DIGITS[d]);
const PUA = /[-]/g;
// Text as the chosen font can draw it. The Hanafi font has glyphs for QUL's private-use ayah numbers; others get the digits.
function fontText(w, font) {
  let t = w.text;
  if (w.kind === 'end') {
    if (!font.pua) {
      t = t.replace(PUA, '');
      // keep the waqf/stop sign, then draw the ayah number from the canonical marker
      t = '۝' + toArDigits(w.ayah) + t.replace(/[۟]/g, '');
    }
  } else if (!font.pua) t = t.replace(PUA, '');
  if (font.map) t = t.replace(/./gu, c => (c in font.map ? font.map[c] : c));
  return t;
}
const BASMALLAH = 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ';
// Para (juz) names as printed in the Indo-Pak Mushaf header, and Urdu-style digits for header/footer numbers.
const JUZ_NAMES = ['', 'الٓمّٓ', 'سَیَقُوْلُ', 'تِلْكَ الرُّسُلُ', 'لَنْ تَنَالُوا', 'وَالْمُحْصَنٰتُ', 'لَا یُحِبُّ اللّٰهُ', 'وَاِذَا سَمِعُوْا', 'وَلَوْ اَنَّنَا',
  'قَالَ الْمَلَاُ', 'وَاعْلَمُوْۤا', 'یَعْتَذِرُوْنَ', 'وَمَا مِنْ دَآبَّةٍ', 'وَمَاۤ اُبَرِّئُ', 'رُبَمَا', 'سُبْحٰنَ الَّذِیْۤ', 'قَالَ اَلَمْ', 'اِقْتَرَبَ',
  'قَدْ اَفْلَحَ', 'وَقَالَ الَّذِیْنَ', 'اَمَّنْ خَلَقَ', 'اُتْلُ مَاۤ اُوْحِیَ', 'وَمَنْ یَّقْنُتْ', 'وَمَا لِیَ', 'فَمَنْ اَظْلَمُ', 'اِلَیْهِ یُرَدُّ', 'حٰمٓ',
  'قَالَ فَمَا خَطْبُكُمْ', 'قَدْ سَمِعَ اللّٰهُ', 'تَبٰرَكَ الَّذِیْ', 'عَمَّ'];
const URDU_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
// The printed Taj 13-line Mushaf starts al-Fatihah on its page 2 (page 1 is not Quran text): its numbers are ours + 1.
export const PRINT_OFFSET = { taj13: 1 };
export const printedPage = (mushaf, n) => n + (PRINT_OFFSET[mushaf] || 0);
export const fromPrinted = (mushaf, n) => n - (PRINT_OFFSET[mushaf] || 0);
// Which side of the open book a page is on: al-Fatihah (our page 1, printed 2 in the Taj edition) is a right-hand page, so
// every odd page of ours is on the right, as in the facing spread.
export const sideOf = page => (page.page % 2 ? 'side-r' : 'side-l');
const toUrdu = n => String(n).replace(/\d/g, d => URDU_DIGITS[d]);
// A line-initial word that starts with the conjunction وَ / وَّ: the printed 13-line page sometimes carries the و to the
// end of the line before (و never joins the next letter, so the word reads the same). Both pieces stay one word for
// recitation/memorisation. Only where the print does it (page.waw, tools/print_waw_taj13.tsv: 411 of the 1,722 rows that
// could, read from the print on 24 Oct 2026; the user: no lone و at a row end where the print has none). Never a وُ / وِ.
const WAW = /^(و[َّ]{1,2})(\S.*)$/u;
// The waqf signs after a word (ط ج ز ص قلے صلے لا ق, the three dots, the stop circles; QUL writes them after a space): the word
// gets room for them on its left, so a sign never sits over the next word (the user, 24 Oct 2026: signs overlapping).
const WAQF_END = /\s[\u0610-\u061A\u06D6-\u06DC\u06E3\u06EA-\u06ED\uF600-\uF6FF]+$/u;
// The print draws the kaf of كُلّ (every) with its long flat stroke (كُـلِّ مَسْجِدٍ, 7:29 and 7:31) but keeps the tall
// kaf elsewhere (وَكُلُوْا on the same page): one tatweel gives the Nastaleeq font's wide kaf.
const WIDE_KAF = /(ك[\u064B-\u0650\u0652]*)(?=ل[\u064B-\u0650\u0652]*\u0651)/gu;
// Off since 31 Oct 2026 (5bm): the colour print draws كُلّ with the ordinary kaf (315 of 441 places matched it; the long kaf above
// came from the Taj scan of 7:29). DRAW also switches it for measuring (tools/printcmp/render.cjs --variant tallkaf).
export const DRAW = { wideKaf: false, cut: true };
// The returning ya ے where the print writes it for a final ی / ى (bare, with sukun; a madd ۤ stays): page.forms, read from the
// print word by word (tools/print_forms_taj13.tsv, 31 Oct 2026, ARCHITECTURE 5bm; the user: "notice how the yaa is
// different"). Drawing only: the word's text (recitation, copying) keeps ی.
// Every word-final ج / ح / خ / ع / غ drawn CUT as the print does (مَّارِجٍ 55:15; the user, 31 Oct 2026:
// "the jeem is cut ... same with other letters, Haa etc.", then "it should be cut the other way"): the print keeps the head
// and the first stroke of the bowl, which runs down to the left and ends in a point, and leaves off the bottom of the bowl
// that turns back to the right under the letter. The font has no such glyph: the letter (with its marks above) is clipped
// along that line (styles.css .cut), and a mark below it (kasra, kasratan) is drawn on its own beside the tail (.cm), where
// the print has it (the font puts it inside the bowl, which is cut away). Read from the print word by word (forms.py --kind
// cut): 605 matched cut, 52 whole, 457 unsure, and every 'whole' and unsure one looked at was cut too, so it is a rule for all
// 1,114 such words (DRAW.cut), not a list. ن ل ی ق keep their full bowl, as printed.
export const CUT_END = /([جحخعغ])([\u064B-\u065F\u0670\u06E1\u06E2\u06ED]*)(?=(\s\S*)?$)/u;
const BELOW = /[\u0650\u064D\u0656]/gu;
function cutLetter(sp) {
  const nodes = []; const tw = document.createTreeWalker(sp, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) nodes.push(n);
  for (let k = nodes.length - 1; k >= 0; k--) {
    const n = nodes[k], m = CUT_END.exec(n.data);
    if (!m || nodes.slice(k + 1).some(x => /\S/u.test(x.data.replace(/^\s.*$/su, '')))) continue;
    const letter = n.splitText(m.index); letter.splitText(m[0].length);
    const below = (m[2].match(BELOW) || []).join('');
    letter.data = m[1] + m[2].replace(BELOW, '');
    const c = document.createElement('span'); c.className = 'cut';
    letter.parentNode.insertBefore(c, letter); c.appendChild(letter);
    if (below) {
      const box = document.createElement('span'); box.className = 'cm';
      const mk = document.createElement('span'); mk.textContent = '\u00a0' + below;
      box.appendChild(mk); c.after(box);
    }
    return true;
  }
  return false;
}
// letter shapes drawn per word where the print has them (tools/print_glyphs_taj13.tsv, read by tools/printcmp/forms.py): form ->
// class; styles.css turns on the patched font's stylistic set (tools/patch_font.py: ss02 the final م on a straight stem, MEEM_Y)
export const GLYPH_FORMS = { meemv: 'gf-meem' };
export const YA_END = /[یى][\u0652\u06E1]?(?=\u06E4?(\s|$))/u;
// a last ی with a vowel the print writes ے (فَبِاَےِّ 55:13, وَّلِےٍّ, listed by forms.py --kind yamark): the letter only, its marks
// kept; the patched font draws a ے carrying a vowel short (tools/patch_font.py YE_SHORT), as printed
export const YA_MARK = /[یى](?=[\u064B-\u0651\u0656\u0670]+[\u06D6-\u06ED]*(\s|$))/u;
// ے joined to its letter turns back under the letters before it, as printed (عَلَے, فِے). The font's لے is short and turns
// back at once, so after و / ر / ز with their tails down (الْاُوْلٰے 53:56, تَوَلّٰے, لِاُولِے, نُوَلِّے) it ran into the tail (the
// user's screenshot, 31 Oct 2026: letters overlapping): there ے goes on a kashida (لـے) and nothing overlaps. Other letters
// before ے already get a long join from the font (مُوْسٰے, وَفِے); a kashida everywhere made 954 of 1,719 words less like
// the print (tools/printcmp, 5bm), so it is used only for لے after a tailed letter (checked on a sheet of all such spellings).
const MARKS = /[\u064B-\u065F\u0670\u06D6-\u06ED]/u;
const NON_JOINING = 'اآأإٱدذرزژوؤةۃۀءے';
const TAILED = 'ورزژؤ';
// The print's returning ya after a letter that joins it curls back SHORT under that letter (فِے 54:47, the user, 31 Oct 2026).
// Until 1 Nov the font's ے there was a long flat stroke under three letters, so the reader kept ی after those letters; the
// patched font now draws it short (tools/patch_font.py YE_JOINED: 215 such words, likeness ی 0.42, long ے 0.56, short 0.60),
// so ے is drawn after every letter. After ل / س / ش the font's long ے is the print's (عَلَے, مُوْسٰے) and stays.
export function yaBarriText(t) {
  const m = YA_END.exec(t) || YA_MARK.exec(t); if (!m) return t;
  const prev = k => { while (k >= 0 && MARKS.test(t[k])) k--; return k; };
  const a = prev(m.index - 1), b = a >= 0 ? prev(a - 1) : -1;
  const joins = a >= 0 && /[\u0620-\u064A\u066E-\u06D3]/u.test(t[a]) && !NON_JOINING.includes(t[a]);
  const clash = joins && t[a] === 'ل' && b >= 0 && TAILED.includes(t[b]);
  // after و / ر / ز the print's لے returns short under the ل (الْمَوْلٰے 22:78, the user, 31 Oct 2026): the font's ی there is that
  // shape and clears the tail (the font's ے ran into it, the kashida لـے drew it far too wide)
  if (clash) return t;
  // only the letter is swapped: its sukun stays (فِےْ 57:10, عَلَیْهِ ... the user, 1 Nov 2026: "the sukun on the yaa is missing";
  // YA_END takes the ی with its sukun, and until then both were replaced by a bare ے)
  return t.slice(0, m.index) + 'ے' + t.slice(m.index + 1);
}
function plainText(t, font) { return font.map ? t.replace(/./gu, c => (c in font.map ? font.map[c] : c)) : t; }

/**
 * Render one page into `container`, drawn like the printed 13-line page: ruled rows in a double frame, the words of
 * each row set tight and stretched to fill it, para name / page / surah above, catchword and manzil below.
 * Returns { words: Map<loc, element>, el }.
 * opts: { fontId, width (px), surahs (meta), onWord(loc, el, ev), showNumbers }
 */
export function renderPage(container, page, opts) {
  if (page.cover) return renderCover(container, page, opts); // our page 0, the printed page 1 (ornaments.js, 5bo)
  // a page font traced from the print (tools/printfont/build.py): the print's own letters, every word still a span; only once its
  // face is loaded (api.js getPage loads it, faces.js), else the page is typeset
  if (page.pagefont && opts.view !== 'typeset' && faceLoaded(page.pagefont.url)) return renderPageFont(container, page, opts);
  if (page.scan && opts.view !== 'typeset') return renderScan(container, page, opts);
  // a Madani 15-line layout (7 Nov 2026, ARCHITECTURE 5ck) is always drawn as the Madani print, whatever look the Indo-Pak
  // pages use: one frame, 15 justified rows, the KFGQPC Hafs text and font, the juz / hizb above and the page number below
  const madani = isMadaniPage(page);
  const look = madani ? 'madani' : opts.look === 'qul' ? 'qul' : 'print';
  // the 13-line colour-coded tajweed print (the user, 18 Oct 2026): the printed page's rows and geometry, its own frame,
  // headings and colours (tajweed.js)
  const tj = !madani && opts.look === 'tajweed';
  const font = madani ? FONTS.hafs : FONTS[look === 'qul' ? 'hanafiC' : opts.fontId] || FONTS.hanafi;
  const w = opts.width;
  // the decorated opening pages (al-Fatihah, the start of al-Baqarah) print only their used rows, inside ornaments
  const opening = look === 'print' && page.page <= 2 && page.lines.some(l => l.type === 'ayah' && !l.words.length);
  // the Madani print's first two pages: their few rows in the middle of the frame (mopen)
  const mopen = madani && page.page <= 2 && page.lines.some(l => l.type === 'ayah' && !l.words.length);
  const lines = opening || mopen ? page.lines.filter(l => !(l.type === 'ayah' && !l.words.length)) : page.lines;
  const frameW = w * (opening ? 0.66 : 0.92);
  // the printed 13-line text block is about 1.45 times as tall as it is wide (measured on the Taj print); QUL's preview
  // is closer to 1.18
  // (the decorated opening pages have taller rows: about 0.088 of the page width, measured on the print)
  // (31 Oct 2026, ARCHITECTURE 5bm: the colour print's text block is 676 x 1013 px, 1.4985 as tall as wide, measured on
  // every page; it was 1.45 here)
  const lh = opening ? w * OPENING.lh : (frameW * (look === 'qul' ? 1.18 : madani ? MADANI_ASPECT : PRINT_ASPECT)) / page.lines_per_page;
  const el = document.createElement('article');
  el.className = `mpage ${look} ${font.cls} ${sideOf(page)}` + (tj ? ' tajweed' : '') + (opening ? ' opening' : '') + (mopen ? ' mopen' : '') + (opts.showNumbers === false ? ' hide-numbers' : '');
  el.style.setProperty('--rows', String(page.lines_per_page));
  el.dataset.page = page.page;
  el.style.setProperty('--w', w + 'px');
  el.style.setProperty('--lh', lh + 'px');
  el.style.setProperty('--qfont', font.family + ', serif');
  el.style.setProperty('--fs', (lh * 0.6).toFixed(2) + 'px');
  el.style.setProperty('--wgap', String(WORD_GAP));
  el.style.setProperty('--endsz', String(END_SIZE));
  el.style.setProperty('--rpad', (w * ROW_PAD).toFixed(2) + 'px');
  const surah0 = opts.surahs?.find(x => x.id === page.surahs[0]);
  const hdr = document.createElement('header');
  hdr.className = 'phdr';
  const pp = printedPage(page.mushaf, page.page);
  hdr.innerHTML = madani // as the Madani print: the juz and hizb on one side, the surah on the other, the page number below
    ? `<span class="juz">${page.juz ? 'الجزء ' + toArDigits(page.juz) : ''}${page.hizb ? ' · الحزب ' + toArDigits(page.hizb) : ''}</span><span class="pg"></span><span class="sr">${surah0 ? 'سورة ' + surah0.name_arabic : ''}</span>`
    : tj // as the colour print: "4 لن تنالوا ٤ ─── ١٠٨ ─ 108 ─── 4 النساء ٤", Latin numbers beside the Arabic ones
    ? `<span class="juz"><i>${page.juz || ''}</i> ${JUZ_NAMES[page.juz] || ''} ${page.juz ? toUrdu(page.juz) : ''}</span><span class="rule"></span><span class="pg">${toUrdu(pp)}<span class="rule s"></span><i>${pp}</i></span><span class="rule"></span><span class="sr"><i>${surah0 ? surah0.id : ''}</i> ${surah0 ? surah0.name_arabic : ''} ${surah0 ? toUrdu(surah0.id) : ''}</span>`
    : `<span class="juz">${JUZ_NAMES[page.juz] || ''} ${page.juz ? toUrdu(page.juz) : ''}</span><span class="pg">${toUrdu(pp)}</span><span class="sr">${surah0 ? surah0.name_arabic : ''} ${surah0 ? toUrdu(surah0.id) : ''}</span>`;
  el.appendChild(hdr);
  const outer0 = document.createElement('div');
  outer0.className = opening ? 'orn-frame' : 'plain-frame';
  let outer = outer0;
  if (opening) { outer = document.createElement('div'); outer.className = 'orn-inner'; outer0.appendChild(outer); outer.insertAdjacentHTML('beforeend', '<div class="orn-band top"></div>'); }
  const frame = document.createElement('div');
  frame.className = 'frame';
  const words = new Map();
  const twins = [];
  const tjRuns = tj ? tajweedRuns(page.lines.flatMap(l => l.words)) : null;
  const js = look === 'print' ? page.juz_start : null; let inJuz = false;
  let prevInner = null, prevType = null;
  const carry = new Map((page.waw || []).map(c => [c.loc, c])), inners = new Map();
  const rukuAt = new Set((page.rukus || []).map(r => r.loc));
  const yaBarri = new Set((page.forms || []).filter(f => f.form === 'yabarri').map(f => f.loc));
  // letter shapes the print draws in these words only (page.forms from tools/print_glyphs_taj13.tsv): a class per form, its
  // stylistic set in styles.css (the patched font's; any other font ignores it)
  const glyphForm = new Map();
  for (const f of page.forms || []) if (GLYPH_FORMS[f.form]) glyphForm.set(f.loc, [...(glyphForm.get(f.loc) || []), GLYPH_FORMS[f.form]]);
  const wawGap = new Set((page.wawgap || []).map(f => f.loc));
  // words the print writes apart (31:27 اَنَّ مَا) or joins (4:91 كُلَّمَا) unlike our text (tools/print_apart_taj13.tsv, 5ch)
  const apart = apartPlan(page.apart);
  const addWord = (inner, wd, text, cls) => {
    const sp = document.createElement('span');
    sp.className = 'w ' + (wd.kind === 'end' ? 'end' : 'word') + (cls ? ' ' + cls : '') + (WAQF_END.test(text) ? ' wq' : '');
    sp.dataset.loc = wd.loc;
    if (wd.kind === 'word' && glyphForm.has(wd.loc)) sp.classList.add(...glyphForm.get(wd.loc));
    sp.dataset.ayah = `${wd.surah}:${wd.ayah}`;
    sp.qw = wd; // the word itself, for copying a selection (quotecopy.js); the carried و copies with its word
    sp.textContent = text;
    sp.title = `${wd.surah}:${wd.ayah}` + (wd.kind === 'word' ? ` word ${wd.pos}` : '');
    if (opts.onWord) sp.addEventListener('click', ev => opts.onWord(wd, words.get(wd.loc) || sp, ev));
    inner.appendChild(sp);
    return sp;
  };
  for (const line of lines) {
    const ld = document.createElement('div');
    ld.className = 'ml' + (line.centered ? ' c' : ' j');
    ld.dataset.line = line.line;
    const inner = document.createElement('div');
    inner.className = 'mi';
    ld.appendChild(inner);
    if (line.type === 'surah_name') {
      ld.className = 'ml surah c';
      ld.dataset.line = line.line;
      ld.dataset.surah = line.surah;
      const s = opts.surahs?.find(x => x.id === line.surah);
      if (madani) { inner.innerHTML = `<div class="surah-hdr mdn"><span class="sn">سُورَةُ ${s ? s.name_arabic : line.surah}</span></div>`; inners.set(line.line, inner); prevInner = null; prevType = line.type; frame.appendChild(ld); continue; }
      // as printed: verses on the right, "(number) surah name makki/madani (order of revelation)" in the middle, rukus on the left
      // drawn as the print (inter-islam.org scans, the user 18 Oct 2026): a full-width decorated band, the counts boxed at its
      // ends, the title on a plain panel in the middle
      inner.innerHTML = s ? `<div class="surah-hdr"><span class="si">اٰیَاتُهَا ${toUrdu(s.verses_count)}</span><span class="sn">(${toUrdu(s.id)}) سُوْرَةُ ${s.name_arabic} ${s.revelation_place === 'makkah' ? 'مَكِّیَّةٌ' : 'مَدَنِیَّةٌ'} (${toUrdu(s.revelation_order)})</span><span class="si">رُكُوْعَاتُهَا ${s.ruku_count ? toUrdu(s.ruku_count) : ''}</span></div>` : `<div class="surah-hdr"><span class="sn">سُوْرَةُ ${line.surah}</span></div>`;
    } else if (line.type === 'basmallah') {
      ld.className = 'ml basmallah c';
      ld.dataset.line = line.line;
      const sp = document.createElement('span');
      sp.className = 'w basm';
      sp.qbasm = line.surah || page.lines.find(l => l.line > line.line && l.words.length)?.words[0]?.surah || null;
      // the Madani layouts' basmalah is their own 1:1 in the KFGQPC Hafs text (page.basmallah from the layout, server/api/quran.js)
      sp.textContent = madani ? (page.basmallah || '') : plainText(BASMALLAH, font);
      inner.appendChild(sp);
    } else if (!line.words.length) {
      ld.classList.add('blank');
    } else {
      let joinBox = null; // the box holding a word and the next one the print joins to it (5ch)
      line.words.forEach((wd, i) => {
        // the KFGQPC Hafs text is drawn as it is (the font draws the ayah number round its digits)
        let text = madani ? wd.text : fontText(wd, font);
        // a ruku end: a plain ع above the ayah number as printed (the font's own ruku mark is a black badge over the number)
        const rk = look === 'print' && wd.kind === 'end' && rukuAt.has(wd.loc);
        if (rk) text = text.replace(/\u06E0/gu, '');
        // the font's quarter / half / three-quarter / juz-end ornaments under the ayah number (U+F64C-F650) run into the
        // row below; the print has none there (the quarter is printed in the margin: marginLabels)
        if (look === 'print' && wd.kind === 'end') text = text.replace(/[\uF64C-\uF650]/gu, '');
        if (look === 'print' && font.pua && DRAW.wideKaf) text = text.replace(WIDE_KAF, '$1ـ');
        if (look === 'print' && wd.kind === 'word' && yaBarri.has(wd.loc)) text = yaBarriText(text);
        const m = look === 'print' && i === 0 && wd.kind === 'word' && carry.has(wd.loc) ? WAW.exec(text) : null;
        // inside the row, the print may set the و apart from the rest of its word with a justification space (page.wawgap,
        // tools/print_wawgap_taj13.tsv, 5bm): the و is a piece of its own in the same row, before the word
        const g = !m && look === 'print' && i > 0 && wd.kind === 'word' && wawGap.has(wd.loc) ? WAW.exec(text) : null;
        let tw = null;
        if (m) {
          // the row above on this page gets the و; on a page's first row it was printed at the end of the page before
          if (prevInner && prevType === 'ayah') { tw = addWord(prevInner, wd, m[1], 'waw'); tw.dataset.line = line.line; twins.push(tw); }
          text = m[2];
        } else if (g) {
          tw = addWord(inner, wd, g[1], 'waw wg'); tw.dataset.line = line.line; twins.push(tw);
          text = g[2];
        }
        // the print writes this word as two words (31:27 اَنَّ مَا): two pieces, the second follows the first's state like the
        // second piece of بَعْدَ مَا (2:181); one location, one word for recitation, word audio, memorisation and copying (5ch)
        const cut = !m && !g && wd.kind === 'word' && apart.apart.has(wd.loc) ? splitApart(wd.text, apart.apart.get(wd.loc)) : null;
        let piece2 = null;
        if (cut) {
          const shape = t => {
            let x = fontText({ ...wd, text: t }, font);
            if (look === 'print' && font.pua && DRAW.wideKaf) x = x.replace(WIDE_KAF, '$1ـ');
            if (look === 'print' && yaBarri.has(wd.loc)) x = yaBarriText(x);
            return x;
          };
          text = shape(cut[0]);
          piece2 = shape(cut[1]);
        }
        // the print joins this word and the next (4:91 كُلَّمَا): both in one box with no gap between them, the letters joined
        // (styles.css .jw); each keeps its own location and state (5ch)
        let box = inner, jc = '';
        if (joinBox) { box = joinBox; jc = 'jn'; joinBox = null; }
        else if (!m && !g && joinsNext(apart, wd, line.words[i + 1])) {
          joinBox = document.createElement('span'); joinBox.className = 'jw'; inner.appendChild(joinBox); box = joinBox; jc = 'jl';
        }
        const sp = addWord(box, wd, text, [wd.kind === 'part' ? 'part' : rk ? 'rk' : '', jc].filter(Boolean).join(' '));
        sp.dataset.line = line.line;
        if (piece2 !== null) {
          const p2 = addWord(inner, wd, piece2, 'part ap'); p2.dataset.line = line.line; p2.twinOf = sp; twins.push(p2);
          if (tjRuns) paintRuns(p2, wd.text, tjRuns.get(wd.loc), wd.text.length - cut[1].length);
        }
        if (tjRuns) { paintRuns(sp, wd.text, tjRuns.get(wd.loc), m ? m[1].length : g ? g[1].length : 0); if (tw) paintRuns(tw, wd.text, tjRuns.get(wd.loc), 0); }
        if (js && line.line === js.line && (inJuz || wd.loc === js.loc)) { inJuz = true; sp.classList.add('juz-start'); ld.classList.add('juz-row'); }
        if (tw) tw.twinOf = sp;
        // the second piece of a word printed as two (بعد ما): follows the first piece's state like a carried و
        if (wd.kind === 'part' && words.has(wd.loc)) { sp.twinOf = words.get(wd.loc); twins.push(sp); }
        // a page that opens with the rest of the last word of the page before (مَّا|ذَا, 31:34): that piece is the word here
        else if (wd.kind === 'part') words.set(wd.loc, sp);
        if (wd.kind === 'word' || wd.kind === 'end') words.set(wd.loc, sp);
      });
    }
    inners.set(line.line, inner);
    prevInner = line.type === 'ayah' && line.words.length ? inner : null;
    prevType = line.type;
    frame.appendChild(ld);
  }
  // the و of the next page's first word, printed at the end of this page's last row (4 places, e.g. 74, 846)
  if (look === 'print') for (const c of carry.values()) {
    const m = c.page === page.page && !words.has(c.loc) && inners.get(c.line) && WAW.exec(fontText({ text: c.word, kind: 'word' }, font));
    if (m) { const sp = document.createElement('span'); sp.className = 'w word waw'; sp.textContent = m[1]; inners.get(c.line).appendChild(sp); }
  }
  outer.appendChild(frame);
  if (look === 'print' && !opening) marginLabels(frame, page, lines, lh);
  if (opening) outer.insertAdjacentHTML('beforeend', '<div class="orn-band bottom"></div>');
  el.appendChild(outer0);
  const ftr = document.createElement('footer');
  ftr.className = 'pftr';
  ftr.innerHTML = `<span class="pl">${printedPage(page.mushaf, page.page)}</span><span class="mz"${page.manzil ? ` data-m="م ${toUrdu(page.manzil)}"` : ''}>${page.manzil ? 'منزل ' + toUrdu(page.manzil) : ''}</span><span class="cw"></span>`;
  ftr.querySelector('.cw').textContent = page.catchword ? fontText({ text: page.catchword, kind: 'word' }, font) : '';
  el.appendChild(ftr);
  if (look === 'print' && DRAW.cut && !PATCHED.has(font.family)) for (const sp of el.querySelectorAll('.w.word:not(.waw)')) cutLetter(sp);
  if (look === 'print') for (const sp of el.querySelectorAll('.w.wq')) lowerWaqf(sp);
  decoratePage(el, page, { look, tj, opening, fontId: opts.fontId, surahs: opts.surahs, view: opts.view }); // ornaments.js (5bo)
  container.appendChild(el);
  // the carried و follows its word's state (recitation colours, memorisation hiding, peeks) whatever view sets it
  for (const t of twins) {
    const src = t.twinOf, tag = t.classList.contains('part') ? ' part' : ' waw';
    const sync = () => { t.className = src.className + tag; };
    sync();
    new MutationObserver(sync).observe(src, { attributes: true, attributeFilter: ['class'] });
  }
  fitLines(el);
  // the Hafs font loads the first time a Madani page is drawn: fit again once it is there
  if (madani && !READY.has('hafs')) loadFont('hafs').then(ok => { if (ok) { READY.add('hafs'); if (el.isConnected) fitLines(el); } });
  return { el, words };
}

// The waqf sign after a word (ؕ ۚ ۙ ؗ ۪ ...) is printed small on the line, at mid-row, not high over a space as the font puts a
// mark (the colour print, measured on 1,900 signs: the sign's middle at 0.48-0.50 of the row, ours at 0.20-0.23; 31 Oct
// 2026, 5bm). The space and the sign(s) go in a span of their own (.wqs, styles.css moves it down); the word keeps its text.
function lowerWaqf(sp) {
  const walker = document.createTreeWalker(sp, NodeFilter.SHOW_TEXT);
  let last = null; for (let n = walker.nextNode(); n; n = walker.nextNode()) last = n;
  const m = last && /\s[\u0610-\u061A\u06D6-\u06DC\u06E3\u06EA-\u06ED\uF600-\uF6FF]+$/u.exec(last.data);
  if (!m) return;
  const tail = last.splitText(m.index);
  const s = document.createElement('span'); s.className = 'wqs';
  tail.parentNode.insertBefore(s, tail); s.appendChild(tail);
}

// Labels in the outer margin beside their row, as printed: the juz quarter marks (الربع / النصف / الثلثة, read from the
// print: tools/juz_quarters_taj13.tsv), the juz name where a juz starts, and at a ruku end ع with the ruku's number in
// its surah, its number of ayahs and its number in the para (the 13-line print, 24 Oct 2026).
const QUARTER = { rub: 'الربع', nisf: 'النصف', thuluth: 'الثلثة' };
// A quarter and a ruku end on the same row stand level with that row on the two sides of the page, the quarter in the inner
// margin (the colour print, 31 Oct 2026: الثلثة and the ruku's ع on the same spot; before, the ruku went one row lower). The
// ruku's ع and its numbers stand upright, one under the other (the user: "the ruku Ayn is laying horizontal").
function marginLabels(frame, page, lines, lh) {
  const used = new Set();
  const rukuRows = new Set((page.rukus || []).map(r => r.line));
  const at = (line, text, cls, html) => {
    const i = lines.findIndex(l => l.line === line); if (i < 0) return;
    const lab = document.createElement('span');
    lab.className = 'mlabel ' + cls;
    if (html) lab.innerHTML = html; else lab.textContent = text;
    // another label already on this side of the row (a juz name beside a ruku) sits on the row below's level
    const side = cls.includes('inner') ? 'i' : 'o';
    const k = used.has(side + line) ? i + 1.5 : i + 0.5; used.add(side + line);
    lab.style.top = (k * lh).toFixed(1) + 'px';
    frame.appendChild(lab);
  };
  // a quarter's name with the small ع at its start, standing on the frame's double rule and cutting it, as printed
  for (const mk of page.marks || []) if (QUARTER[mk.mark]) at(mk.line, '', 'quarter' + (rukuRows.has(mk.line) ? ' inner' : ''), `<span class="qa">ع</span>${QUARTER[mk.mark]}`);
  // a ruku end as printed: its number in the surah over a whole ع (the font's unpatched ع, ss03: styles.css) with its ayahs
  // inside the ع's bowl, its number in the para under it, standing on the frame's outer rule (the owner, 2 Nov 2026)
  for (const r of page.rukus || []) at(r.line, '', 'ruku', `<i>${toUrdu(r.surah_ruku)}</i><span class="ra"><b>ع</b><i class="n">${toUrdu(r.ayahs)}</i></span>${r.juz_ruku ? `<i>${toUrdu(r.juz_ruku)}</i>` : ''}`);
  if (page.juz_start) at(page.juz_start.line, `${JUZ_NAMES[page.juz_start.juz] || ''} ${toUrdu(page.juz_start.juz)}`, 'juzname');
}

// The printed page itself (an installed scan set): the picture, with an invisible word span laid over every word so
// recitation colours, memorisation hiding, peeks and taps work exactly as on the typeset page. A word printed in two
// pieces (the carried و) has a box per piece; the extra pieces follow the main one's state.
// Pages drawn from a page font traced from the printed Mushaf (8 Nov 2026, tools/printfont/build.py; the KFGQPC method,
// docs/OPEN_MUSHAF_PROJECT.md section 4). The font's em is the page's width and every glyph sits at its place on the page
// relative to its box's top-left corner. Each word is a span over its own columns of its own row (fractions of the page) and
// its glyph an <i class="pfg"> inside it, placed at the glyph's corner and taking no taps (a word's ink box with its marks
// reached into the next row and the later span took the tap: the review of 8 Nov 2026); one more span holds the decor (frame,
// rules, headings, margin). The words are real ink: states colour them, hidden words are transparent, nothing covers the page.
// A carried و (a word's second piece, printed at the end of the row above) is a span of that row (its line is that row's).
// the page shape of a traced page in widths of its frame (the medians of the 844 Waterval pages: text block 1.462 frame widths high,
// margins room for the header, منزل and the margin marks)
// margins room for the header, منزل and the margin marks: ink reaches 0.151 frame widths past the frame at most, 468 / 810); a page
// with no text block (the opening pages) at the print's size: FRAME_PX, the text frame's median width in the 800 dpi scan's pixels
export const PF_PAGE = { L: 0.155, R: 0.155, T: 0.13, B: 0.12, BH: 1.462, FRAME_PX: 3174, ORN: 0.84, ORN_SIDE: 0.07 };
function renderPageFont(container, page, opts) {
  const pf = page.pagefont;
  const el = document.createElement('article');
  el.className = 'mpage pagefont ' + sideOf(page) + (opts.showNumbers === false ? ' hide-numbers' : '');
  el.dataset.page = page.page;
  el.setAttribute('aria-label', `Page ${page.page}`); // its head (juz, page number) is in the decor
  el.style.setProperty('--w', opts.width + 'px');
  const wrap = document.createElement('div');
  wrap.className = 'pfwrap';
  wrap.style.aspectRatio = `${pf.w} / ${pf.h}`;
  wrap.style.fontFamily = `"${pf.family}"`;
  const pct = v => (v * 100).toFixed(3) + '%';
  const decor = document.createElement('span');
  decor.className = 'pf-decor'; decor.setAttribute('aria-hidden', 'true');
  decor.textContent = [].concat(pf.decor).map(c => String.fromCodePoint(c)).join(''); // pieces of no width, drawn at one place
  wrap.appendChild(decor);
  // a page traced from a scan with no frame or rules (the 800 dpi Waterval files, 17 Dec 2026): the print's double frame and
  // its 13 row rules drawn around the traced text block (pf.frame: left / right, pf.block: top / bottom, fractions of the page)
  if (pf.block && pf.frame) {
    const fr = document.createElement('div');
    fr.className = 'pf-frame'; fr.setAttribute('aria-hidden', 'true');
    fr.style.left = pct(pf.frame[0]); fr.style.width = pct(pf.frame[1] - pf.frame[0]);
    fr.style.top = pct(pf.block[0]); fr.style.height = pct(pf.block[1] - pf.block[0]);
    const n = page.lines_per_page || 13;
    const typeOf = new Map(page.lines.map(l => [l.line, l.type]));
    const placed = new Map((pf.rules || []).map(([k, y, gaps]) => [k, { y, gaps }]));
    const bh = pf.block[1] - pf.block[0], fw = pf.frame[1] - pf.frame[0];
    for (let k = 1; k < n; k++) {
      // only between two rows of text: a surah heading and its basmalah have their own border in the print
      if (typeOf.get(k) !== 'ayah' || typeOf.get(k + 1) !== 'ayah') continue;
      const r = document.createElement('i');
      r.className = 'pf-rule';
      const at = placed.get(k);
      // where the print's ink leaves room, broken where a stroke crosses it (build.py rule_lines; the user, 19 Dec 2026: "the
      // lines ... are over the text"); a font built before that: the block's 13 equal rows
      r.style.top = (at ? (at.y - pf.block[0]) * 100 / bh : k * 100 / n).toFixed(4) + '%';
      if (at && at.gaps.length) r.style.setProperty('--gaps', ruleGaps(at.gaps, pf.frame[0], fw));
      fr.appendChild(r);
    }
    wrap.insertBefore(fr, decor); // under the traced ink: a margin mark near the frame stays on top
  }
  const rowOf = new Map((pf.rows || []).map(([line, y0, y1]) => [line, [y0, y1]]));
  wrap.pfGeo = { frame: pf.frame, block: pf.block, n: page.lines_per_page || 13, rows: rowOf,
    rules: new Map((pf.rules || []).map(([k, y]) => [k, y])) }; // the highlight bands' rows (drawBands)
  // a juz start's row: its words are white letters on the print's black band (build.py `bands`), coloured as the typeset juz row
  const bandRows = new Set(pf.bands || []);
  const words = new Map();
  const info = new Map(), lineOf = new Map(), tokens = new Map();
  for (const l of page.lines) for (const wd of l.words) {
    if (!info.has(wd.loc)) { info.set(wd.loc, wd); lineOf.set(wd.loc, l.line); }
    if (!tokens.has(wd.loc)) tokens.set(wd.loc, []);
    tokens.get(wd.loc).push({ wd, line: l.line });
  }
  // the pieces of each word in order: a word in parts on one row right to left, its tokens' order; a carried و after its word
  const piecesOf = new Map();
  for (const [loc, pieces] of Object.entries(pf.words)) {
    const toks = tokens.get(loc) || [];
    let list = pieces.map((pc, i) => ({ pc, i }));
    // a piece half a row or more above the word's first is a carried و (the row above); any other is on the word's row
    const yc = pc => (pc[2] + pc[4]) / 2, rh = pf.rows?.length ? pf.rows[0][2] - pf.rows[0][1] : 0.07, y0 = yc(pieces[0]);
    const up = x => x.i > 0 && yc(x.pc) < y0 - rh / 2;
    if (toks.length > 1) { // its parts right to left, a carried و after them
      list = [...list.filter(x => !up(x)).sort((a, b) => b.pc[3] - a.pc[3]), ...list.filter(up)];
      list.nParts = list.filter(x => !up(x)).length;
    }
    // a word QUL writes in parts on its row (13:37:8 بَعْدَ مَا, a 'part' token) keeps each part on that row with its own text; any
    // other second piece is a carried و on the row above (once every second piece was taken for one, over the row above's words)
    list.forEach((x, k) => {
      const line = lineOf.get(loc), part = toks.length > 1 && k < Math.min(toks.length, list.nParts ?? 1);
      x.part = k > 0 && part; x.tok = part ? toks[k].wd : toks[0]?.wd;
      // an in-row و set apart (22:42:8 وَّعَادٌ) is a piece of the word on its own row, silent and on top like a carried one
      x.carried = k > 0 && !part && up(x); x.apart = k > 0 && !part && !up(x);
      x.line = line == null ? null : x.part ? toks[k].line : x.carried ? line - 1 : line;
    });
    piecesOf.set(loc, list);
  }
  // each piece's tap columns: its ink's columns, split at the middle where it overlaps a neighbour of its row (Nastaleeq words
  // overlap; the later span took the earlier word's taps)
  const cols = new Map(), byLine = new Map();
  for (const [loc, list] of piecesOf) list.forEach(({ pc, i, line, carried, apart }) => {
    const end = (info.get(loc) || {}).kind === 'end';
    const c = { x0: pc[1], x1: pc[3], line, end, small: carried || apart || end }; // a و, an ayah circle
    cols.set(loc + '#' + i, c);
    if (line != null) { if (!byLine.has(line)) byLine.set(line, []); byLine.get(line).push(c); }
  });
  for (const list of byLine.values()) {
    list.sort((a, b) => b.x1 - a.x1); // right to left
    for (let k = 1; k < list.length; k++) {
      const a = list[k - 1], b = list[k];
      // a small piece (a و, an ayah circle) keeps all its columns from a word and lies on top (styles.css); the word is not cut;
      // an ayah circle keeps its columns from the و set apart beside it, whose ink box may run over it (22:42:1 by 22:41:18)
      if (b.x1 > a.x0 && a.small && b.small && a.end !== b.end) {
        const [e, o] = a.end ? [a, b] : [b, a];
        if ((o.x0 + o.x1) / 2 < (e.x0 + e.x1) / 2) o.tx1 = Math.min(o.tx1 ?? o.x1, e.x0); else o.tx0 = Math.max(o.tx0 ?? o.x0, e.x1);
      }
      // two small pieces side by side otherwise share their columns too
      else if (b.x1 > a.x0 && a.small === b.small) { const mid = (a.x0 + b.x1) / 2; b.tx1 = Math.min(b.tx1 ?? b.x1, mid); a.tx0 = Math.max(a.tx0 ?? a.x0, mid); }
    }
    for (const c of list) {
      c.tx0 ??= c.x0; c.tx1 ??= c.x1;
      if (c.tx1 - c.tx0 < 0.4 * (c.x1 - c.x0)) { const m = (c.x0 + c.x1) / 2, h = (c.x1 - c.x0) * 0.25; c.tx0 = m - h; c.tx1 = m + h; } // inside a neighbour: its middle
    }
  }
  const byRow = new Map(); // row -> its spans, right to left (pf.words runs row by row)
  for (const [loc, list] of piecesOf) {
    const wd0 = info.get(loc) || { loc, kind: 'word' };
    let main = null;
    list.forEach(({ pc, i, part, carried, apart, tok }, k) => {
      const wd = tok || wd0;
      const [cp, x0, y0, x1, y1] = pc;
      const c = cols.get(loc + '#' + i), line = c.line, tx0 = c.tx0 ?? x0, tx1 = c.tx1 ?? x1;
      const row = line != null ? rowOf.get(line) : null;
      const by0 = row ? row[0] : y0, by1 = row ? row[1] : y1;
      const sp = document.createElement('span');
      sp.className = 'w ' + (wd0.kind === 'end' ? 'end' : 'word') + (carried || apart ? ' waw' : part ? ' part' : '') + (bandRows.has(line) ? ' jz' : '');
      sp.dataset.loc = loc; sp.dataset.piece = i; // its piece in pf.words
      if (line != null) sp.dataset.line = line;
      if (wd.surah) { sp.dataset.ayah = `${wd.surah}:${wd.ayah}`; sp.title = `${wd.surah}:${wd.ayah}` + (wd.kind === 'word' ? ` word ${wd.pos}` : ''); }
      sp.qw = wd; // copying a selection (quotecopy.js) takes the word's own text, never the glyph
      if (wd.text) sp.dataset.text = wd.text; // lists that name the word (recite.js wordText) read it here, never the glyph
      sp.style.left = pct(tx0); sp.style.width = pct(tx1 - tx0); sp.style.top = pct(by0); sp.style.height = pct(by1 - by0);
      if (cp != null) {
        const g = document.createElement('i');
        g.className = 'pfg'; g.setAttribute('aria-hidden', 'true');
        g.textContent = String.fromCodePoint(cp);
        g.style.top = (((y0 - by0) / ((by1 - by0) || 1)) * 100).toFixed(3) + '%'; // the glyph's corner: its ink box's top-left
        g.style.left = (((x0 - tx0) / ((tx1 - tx0) || 1)) * 100).toFixed(3) + '%';
        sp.appendChild(g);
      }
      // what a screen reader reads: the word's own text, hidden from sight (aria-label on a span of no role is read by few); a
      // carried و once, with its word (the review of 9 Nov 2026)
      // (an ayah's end: its number; QUL's private-use marks are no text to read)
      // a word written as one private-use glyph in QUL (18:19's وَلْیَتَلَطَّفْ, 73:20's ثُلُثَىِ) is read from its Indo-Pak text; a word
      // the layout writes in parts reads each part where it stands
      const plain = t => (t || '').replace(/[\uE000-\uF8FF]/gu, '').trim();
      const glyphed = /[\uE000-\uF8FF]/u.test(wd.text || '') && !part && !k && list.length === 1 && wd0.indopak; // 75:39 وَالْاُ + a glyph: the word whole
      const sayText = wd0.kind === 'end' && wd0.ayah ? toArDigits(wd0.ayah) : glyphed ? plain(wd0.indopak).replace(/[\u200B-\u200F]/g, '') : plain(wd.text) || (part || k ? '' : plain(wd0.indopak) || plain(wd0.uthmani));
      if (wd.text && !carried && !apart && sayText) { const t = document.createElement('span'); t.className = 'pft'; t.textContent = sayText; sp.appendChild(t); }
      if (carried || apart) sp.setAttribute('aria-hidden', 'true');
      else if (part || k === 0) { // a word in more parts than the print has pieces of it: the last piece reads the rest
        const toks = tokens.get(loc) || [], np = list.nParts ?? 1;
        if (k === np - 1) for (const tk of toks.slice(np)) { const t = document.createElement('span'); t.className = 'pft'; t.textContent = plain(tk.wd.text); sp.appendChild(t); }
      }
      if (opts.onWord && wd.surah) sp.addEventListener('click', ev => opts.onWord(wd, main || sp, ev));
      const key = line ?? -1;
      if (!byRow.has(key)) byRow.set(key, []);
      byRow.get(key).push(sp);
      if (!main) { main = sp; words.set(loc, sp); }
      else { const src = main, t = sp, kind = carried || apart ? ' waw' : ' part'; const sync = () => { t.className = src.className + kind; }; new MutationObserver(sync).observe(src, { attributes: true, attributeFilter: ['class'] }); }
    });
  }
  // the spans in reading order, each surah's heading and basmalah (drawn by the decor) read where they stand
  const said = (tag, text) => { const t = document.createElement(tag); t.className = 'pft'; t.textContent = text; wrap.appendChild(t); };
  for (const l of page.lines) {
    if (l.type === 'surah_name') { const s = opts.surahs?.find(x => x.id === l.surah); said('h2', s ? `سُوْرَةُ ${s.name_arabic}` : `سُوْرَةُ ${l.surah}`); }
    else if (l.type === 'basmallah') said('p', BASMALLAH);
    for (const sp of byRow.get(l.line) || []) wrap.appendChild(sp);
    byRow.delete(l.line);
  }
  for (const list of byRow.values()) for (const sp of list) wrap.appendChild(sp); // spans of no row of the page's lines
  // every traced page in one page shape, its frame the same size at the same place (the scans are cropped with their own margins:
  // facing pages were of two sizes, the user, 17 Dec 2026): the page box is PF_PAGE in frame widths, the traced page scaled so its
  // frame is PF_PAGE's frame, its text block centred on PF_PAGE's (a page with no block, the opening pages, centred in the box)
  if (opts.edge && pf.frame && pf.block) edgeFrame(el, wrap, page, opts); // Focus view edge to edge (5ct)
  else if (pf.frame) {
    const { L, R, T, B, BH, FRAME_PX } = PF_PAGE, W = 1 + L + R, orn = !pf.block && pf.ornament;
    // a frame width as a fraction of the traced page's width: its frame; an opening page's ornament at ORN of the frame's height (its
    // header, 0.2 frame widths over it in the scan, stays on the page); else the print's size (FRAME_PX)
    const fw = pf.block ? pf.frame[1] - pf.frame[0] : orn ? (orn[3] - orn[1]) * pf.h / pf.w / (BH * PF_PAGE.ORN) : FRAME_PX / pf.w, wh = pf.h / pf.w / fw;
    const mid = orn ? (orn[0] + orn[2]) / 2 : (pf.frame[0] + pf.frame[1]) / 2;
    const fx0 = pf.block ? pf.frame[0] : mid - fw / 2; // where the standard frame starts on the traced page (centred on the ornament)
    const cy = pf.block ? (pf.block[0] + pf.block[1]) / 2 * wh : orn ? (orn[1] + orn[3]) / 2 * wh : wh / 2, sy = pf.block || orn ? T + BH / 2 : (T + BH + B) / 2;
    const box = document.createElement('div');
    box.className = 'pfbox'; box.style.aspectRatio = `${W} / ${T + BH + B}`;
    wrap.classList.add('placed');
    wrap.style.width = (100 / (fw * W)).toFixed(4) + '%';
    wrap.style.left = ((L - fx0 / fw) / W * 100).toFixed(4) + '%';
    wrap.style.top = `calc(${((sy - cy) / W).toFixed(5)} * 100cqw)`;
    if (orn) { // the room beside the ornament: the lattice border, and the frame round all as on every page
      // the border: as high as the room above / below the ornament, narrower beside it (the margin notes stand close to the
      // ornament in the scan: الجزء, المنزل), so the frame is the ornament's width and the border's
      const ow = (orn[2] - orn[0]) / fw, gy = BH * (1 - PF_PAGE.ORN) / 2, gx = PF_PAGE.ORN_SIDE, fwid = ow + 2 * gx, fill = document.createElement('div');
      fill.className = 'pf-openfill'; fill.setAttribute('aria-hidden', 'true');
      Object.assign(fill.style, { left: ((L + (1 - fwid) / 2) / W * 100).toFixed(4) + '%', width: (fwid / W * 100).toFixed(4) + '%', top: `calc(${(T / W).toFixed(5)} * 100cqw)`, height: `calc(${(BH / W).toFixed(5)} * 100cqw)` });
      fill.innerHTML = openFillSvg(1000 * fwid, 1000 * BH, 1000 * gx, 1000 * gy);
      box.appendChild(fill);
    }
    box.appendChild(wrap); el.appendChild(box);
  } else el.appendChild(wrap);
  container.appendChild(el);
  return { el, words };
}

/* Edge to edge (the user, 17 Dec 2026: "In focus mode have an option for edge to edge mode ... this same font and everything as it is
   but in the same way we had it previously with the complete full screen border to border and the top writing very small and the
   controls on their lines"; ARCHITECTURE.md 5ct): a traced page in Focus view / full screen is set in the typeset page's frame as
   5cf drew it: one tiny header line (.phdr), the print's text block as the frame's inside (.plain-frame > .frame, its double
   rule the frame), منزل on the bottom border (.pftr .mz), so the para view on the top border, the mistakes count and the
   controls on the bottom border (fullpage.js) work as on a typeset page. The traced glyphs are unchanged and unscaled against
   each other: the traced page is scaled so its text block is the frame, and cut above / below the frame (the print's own header
   and منزل are drawn by ours). Second round (the user on the open Fold, 17 Dec 2026: "show a bit of the other page ... make the margins on
   either side smaller"; "the 1/3 mark ... reduced very much and shown just very small on the borderline"; "the juz name and Surah name
   should be on top of the border"; "still space at the bottom so we can make it bigger"): the traced page is cut at the frame on every
   side (the print's margin marks go with it), the marks are ours (marginLabels, the typeset page's own) drawn small ON the frame's side
   border, the side margins only EDGE_SIDE of the page's width, and the header's juz and surah names stand over the frame's corners. The
   page is then taller than wide enough to be held by the screen's height, so it grows to the height and the facing page shows more. */
export const EDGE_SIDE = 0.025; // each side margin as a share of the page's width: the frame's rules (0.012) and half a mark on the border
function edgeFrame(el, wrap, page, opts) {
  const pf = page.pagefont, w = opts.width, n = page.lines_per_page || 13;
  const fw = pf.frame[1] - pf.frame[0], inW = Math.round(w * (1 - 2 * EDGE_SIDE)), wrapW = inW / fw, wrapH = wrapW * pf.h / pf.w;
  const inH = (pf.block[1] - pf.block[0]) * wrapH;
  el.classList.add('edge');
  el.style.setProperty('--lh', (inH / n).toFixed(2) + 'px');
  const qfont = (FONTS[opts.fontId] || FONTS.hanafi).family + ', serif'; // the header line's and منزل's only: a word span with --qfont lost its traced glyph
  const surah0 = opts.surahs?.find(x => x.id === page.surahs?.[0]);
  const hdr = document.createElement('header');
  hdr.className = 'phdr'; hdr.style.setProperty('--qfont', qfont);
  const side = Math.max(0, (w - inW) / 2).toFixed(1) + 'px'; // the header's names over the frame's corners, the controls on its border
  hdr.style.paddingLeft = side; hdr.style.paddingRight = side;
  hdr.innerHTML = `<span class="juz">${JUZ_NAMES[page.juz] || ''} ${page.juz ? toUrdu(page.juz) : ''}</span><span class="pg">${toUrdu(printedPage(page.mushaf, page.page))}</span><span class="sr">${surah0 ? surah0.name_arabic : ''} ${surah0 ? toUrdu(surah0.id) : ''}</span>`;
  el.appendChild(hdr);
  const outer = document.createElement('div'); outer.className = 'plain-frame';
  const frame = document.createElement('div'); frame.className = 'frame';
  Object.assign(frame.style, { width: inW + 'px', height: inH.toFixed(2) + 'px', marginLeft: 'auto', marginRight: 'auto' });
  wrap.classList.add('placed');
  const top = pf.block[0] * wrapH, bot = (1 - pf.block[1]) * wrapH, slack = wrapW * 0.004; // a mark over the first row's top stays
  const lft = pf.frame[0] * wrapW, rgt = (1 - pf.frame[1]) * wrapW; // the print's margin marks cut off with the margins (ours are drawn)
  Object.assign(wrap.style, { width: wrapW.toFixed(2) + 'px', left: (-pf.frame[0] * wrapW).toFixed(2) + 'px', top: (-top).toFixed(2) + 'px',
    clipPath: `inset(${Math.max(0, top - slack).toFixed(1)}px ${Math.max(0, rgt - slack).toFixed(1)}px ${Math.max(0, bot - slack).toFixed(1)}px ${Math.max(0, lft - slack).toFixed(1)}px)` });
  frame.appendChild(wrap);
  marginLabels(frame, page, page.lines, inH / n); // quarters, rukus, a juz start: small, on the side border (styles.css 5ct)
  for (const lab of frame.querySelectorAll(':scope > .mlabel')) lab.style.setProperty('--qfont', qfont); outer.appendChild(frame); el.appendChild(outer);
  const ftr = document.createElement('footer');
  ftr.className = 'pftr'; ftr.style.setProperty('--qfont', qfont);
  ftr.style.paddingLeft = side; ftr.style.paddingRight = side;
  ftr.innerHTML = `<span class="pl">${printedPage(page.mushaf, page.page)}</span><span class="mz"${page.manzil ? ` data-m="م ${toUrdu(page.manzil)}"` : ''}>${page.manzil ? 'منزل ' + toUrdu(page.manzil) : ''}</span><span class="cw"></span>`;
  el.appendChild(ftr);
}

function renderScan(container, page, opts) {
  const el = document.createElement('article');
  el.className = 'mpage scan ' + sideOf(page) + (opts.showNumbers === false ? ' hide-numbers' : '');
  el.dataset.page = page.page;
  el.style.setProperty('--w', opts.width + 'px');
  const wrap = document.createElement('div');
  wrap.className = 'scanwrap';
  wrap.style.aspectRatio = `${page.scan.w} / ${page.scan.h}`;
  const img = document.createElement('img');
  img.src = page.scan.url; img.alt = `Page ${page.page}`; img.draggable = false; img.decoding = 'async';
  wrap.appendChild(img);
  const words = new Map();
  const info = new Map(), lineOf = new Map();
  for (const l of page.lines) for (const wd of l.words) { info.set(wd.loc, wd); lineOf.set(wd.loc, l.line); }
  for (const [loc, boxes] of Object.entries(page.scan.words)) {
    const wd = info.get(loc) || { loc, kind: 'word' };
    let main = null;
    boxes.forEach((b, i) => {
      const sp = document.createElement('span');
      sp.className = 'w ' + (wd.kind === 'end' ? 'end' : 'word') + (i ? ' waw' : '');
      sp.dataset.loc = loc;
      if (wd.text) sp.dataset.text = wd.text;
      if (lineOf.has(loc)) sp.dataset.line = lineOf.get(loc);
      if (wd.surah) sp.dataset.ayah = `${wd.surah}:${wd.ayah}`;
      sp.style.left = (b[0] * 100).toFixed(3) + '%'; sp.style.top = (b[1] * 100).toFixed(3) + '%';
      sp.style.width = ((b[2] - b[0]) * 100).toFixed(3) + '%'; sp.style.height = ((b[3] - b[1]) * 100).toFixed(3) + '%';
      if (wd.surah) sp.title = `${wd.surah}:${wd.ayah}` + (wd.kind === 'word' ? ` word ${wd.pos}` : '');
      if (opts.onWord && wd.surah) sp.addEventListener('click', ev => opts.onWord(wd, main || sp, ev));
      wrap.appendChild(sp);
      if (!main) { main = sp; words.set(loc, sp); }
      else { const src = main, t = sp; const sync = () => { t.className = src.className + ' waw'; }; new MutationObserver(sync).observe(src, { attributes: true, attributeFilter: ['class'] }); }
    });
  }
  el.appendChild(wrap);
  container.appendChild(el);
  return { el, words };
}

// Fit the rows like the print: one type size for the page, words set tight, each row stretched (or squeezed a
// little) horizontally to fill the frame exactly. Rows are fixed: this never changes which word is on which line.
// Measured against the 13-line colour print, page by page (tools/printcmp/, ARCHITECTURE 5bm, 31 Oct 2026): the print sets
// its letters at their own width with a clear space between words and never squeezes a row, so the type is a little smaller
// than the 0.76 of a row used before (half the rows were squeezed below 0.94, some to 0.62: the user's "squashed" words).
// TALL_FS: type size / row height; TALL_MIN: the most a row may be narrowed (else the page's type gets smaller); WORD_GAP:
// space between words (of the type size); ROW_PAD: paper between the writing and the frame (of the page width; the print
// leaves ~15 of 676 px), the row rules themselves run frame side to frame side (the user, 31 Oct 2026: "the lines should
// reach right till the border"); PRINT_ASPECT: text block height / width.
// KASHIDA_SHARE: how much of a short row's missing width is drawn as longer letters (the rest goes between the words; the
// print lengthens few letters); END_SIZE: the ayah-number circle's size (of the type size; the print's is smaller).
export let TALL_FS = 0.67, TALL_MIN = 0.86, TALL_MAX = 1, WORD_GAP = 0.06, ROW_PAD = 0.02, KASHIDA_SHARE = 1, END_SIZE = 0.65;
export const PRINT_ASPECT = 1.5;
export function setTall(fs, min, gap = WORD_GAP, pad = ROW_PAD, kash = KASHIDA_SHARE, end = END_SIZE, max = TALL_MAX, fill = FILL_GAP) { TALL_FS = fs; TALL_MIN = min; WORD_GAP = gap; ROW_PAD = pad; KASHIDA_SHARE = kash; END_SIZE = end; TALL_MAX = max; FILL_GAP = fill; FILL.gap = fill; }
export function fitLines(el) {
  const frame = el.querySelector('.frame');
  if (!frame) return; // a printed page scan has nothing to fit
  const cs = getComputedStyle(frame);
  // the rows' own side padding (the print look: the rules reach the frame, the writing stops ROW_PAD short of it)
  // from a text row: a page that opens with a surah heading has that (unpadded) row first, and its rows ran to the frame (al-Layl,
  // the user, 1 Nov 2026: "the text is touching the lines on either side")
  const row0 = el.querySelector('.ml.j') || el.querySelector('.ml:not(.surah)');
  const ms = getComputedStyle(row0 || frame);
  const avail = frame.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (row0 ? parseFloat(ms.paddingLeft) + parseFloat(ms.paddingRight) : 0);
  const lh = parseFloat(el.style.getPropertyValue('--lh'));
  let fs = parseFloat(el.style.getPropertyValue('--fs'));
  const rows = [...el.querySelectorAll('.ml.j .mi')].filter(mi => mi.children.length);
  const all = [...el.querySelectorAll('.ml .mi')];
  for (const mi of all) { mi.style.transform = ''; mi.style.width = ''; }
  for (const sp of el.querySelectorAll('.w')) { if (sp.t0 !== undefined) { sp.textContent = sp.t0; delete sp.t0; delete sp.fx; } if (sp.inkFit) { sp.style.marginLeft = ''; delete sp.inkFit; } }
  const natural = () => rows.map(mi => mi.scrollWidth);
  if (rows.length && el.classList.contains('print')) tuckRows(el, rows); // the letter after ر / ز over its tail (5br)
  if (rows.length) {
    let ws = natural();
    const sorted = [...ws].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    // size the type so a typical row fills the frame, but never taller than the row allows
    // the print's letters are tall and narrow: in the printed look the type size comes from the row height, and each
    // row is then narrowed (or widened a little) to fit; QUL's look sizes the type to fill the width
    const tall = el.classList.contains('print');
    fs = tall ? lh * TALL_FS : Math.min(fs * (avail / median) * 0.99, lh * 0.82);
    el.style.setProperty('--fs', fs.toFixed(2) + 'px');
    ws = natural();
    // the print stretches each row's writing to fill it; QUL's look only spreads the spaces (text-align: justify)
    const MIN = tall ? TALL_MIN : 0.86, MAX = el.classList.contains('qul') || el.classList.contains('madani') ? 1.0 : tall ? TALL_MAX : 1.12;
    const widest = Math.max(...ws);
    // 3 % kept back: the neighbours' room (inkFit) is added after this and the small word gaps leave it more to add (5bm)
    if (avail / widest < MIN * 1.03) { fs *= (avail / widest) / (MIN * 1.03); el.style.setProperty('--fs', fs.toFixed(2) + 'px'); ws = natural(); }
    // a short row is filled like the print: letters drawn longer (kashida), not the whole row widened
    if (tall && KASHIDA_SHARE > 0) { rows.forEach((mi, i) => { if (ws[i] < avail * 0.985) fillRow(mi, avail); }); ws = natural(); }
    // no word's ink running into its neighbour's (5ag), asked for at the row's final scaleX (it narrows the gaps too)
    const scaleOf = w => Math.min(MAX, Math.max(MIN, avail / w));
    if (inkFit(el, rows, fs, scaleOf)) ws = natural();
    rows.forEach((mi, i) => {
      const s = Math.min(MAX, Math.max(MIN, avail / ws[i]));
      mi.style.width = (avail / s).toFixed(2) + 'px'; // past MAX the remaining space goes between the words
      mi.style.transform = `scaleX(${s.toFixed(4)})`;
    });
  }
  // centred rows (end of a surah) and the basmallah keep the page's type size, unstretched, and must fit; their words keep
  // their neighbours' room like the justified rows'
  const centred = [...el.querySelectorAll('.ml.c:not(.surah) .mi')].filter(mi => mi.children.length);
  if (centred.length) inkFit(el, centred, fs, w => Math.min(1, avail / w));
  for (const mi of centred) {
    if (mi.scrollWidth > avail) mi.style.transform = `scaleX(${(avail / mi.scrollWidth).toFixed(4)})`;
  }
  // a surah title that is longer than its cartouche gets a smaller type size, never a stretched row
  for (const h of el.querySelectorAll('.surah-hdr')) {
    h.style.fontSize = '';
    for (let k = 0; k < 6 && h.scrollWidth > h.clientWidth + 1; k++) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * Math.max(0.7, h.clientWidth / h.scrollWidth) * 0.98).toFixed(2) + 'px';
  }
  // the juz start row: a band behind the whole row, frame side to frame side (white on black in the print, a peach row in the
  // colour print; the user, 21 Oct 2026: "complete side to side"; before, it ran only from the juz's first word to the row end)
  for (const row of el.querySelectorAll('.ml.juz-row')) {
    if (row.querySelector('.juz-band')) continue;
    const band = document.createElement('div'); band.className = 'juz-band';
    row.insertBefore(band, row.firstChild);
  }
  fitOrnaments(el); // drawn at the size the boxes have now (ornaments.js, 5bo)
  el.dataset.fit = 'ok';
}

// No word is drawn shorter or moved off its baseline to keep its marks inside the row: the print lets a tall word's marks
// (كُلُّ, كُلِّ) rise over the rule above, the rule cut round them (--halo), and the user asked for that back (25 Oct 2026:
// "the Kulli don't look right ... undo that resizing"; the scaleY fit of 5ag drew them a quarter shorter). Ink below the
// row stays cut at the rule (styles.css clip-path). Neighbours whose ink comes closer than INK_GAP (of the type size) get
// that room (a margin, before the row is stretched); widths and rows never change.
export const INK_GAP = 0.06;
let inkCtx = null;
// scaleOf(width): the scaleX the row will get at that natural width. The word is measured with its spaces as no-break spaces: a waqf sign
// after a space is drawn on the space in the page (one shaped run), but canvas shapes the text after a plain space as a
// run of its own, which put the sign (and the takhallus ؔ over it, 2:148) lower and narrower than the page draws it.
function inkFit(el, rows, fs, scaleOf = () => 1) {
  const fam = getComputedStyle(el).getPropertyValue('--qfont').trim();
  inkCtx ??= document.createElement('canvas').getContext('2d');
  const font = `${fs}px ${fam}`;
  if (!inkCtx || !document.fonts?.check?.(font)) return false; // the font is not ready: measuring a fallback would mislead
  inkCtx.font = font; inkCtx.direction = 'rtl'; inkCtx.textAlign = 'right';
  let changed = false;
  for (const mi of rows) {
    // layout offsets, not screen boxes: the page may be mid-turn (rotated, scaled) while it is fitted
    const ws = [...mi.querySelectorAll(':scope > .w, :scope > .jw > .w')]; // a joined pair's words too (5ch)
    const ink = ws.map(sp => {
      // the ayah-number circle is drawn at END_SIZE of the type size (styles.css --endsz)
      const endFont = sp.classList.contains('end') && END_SIZE !== 1 && el.classList.contains('print');
      if (endFont) inkCtx.font = `${fs * END_SIZE}px ${fam}`;
      const m = inkCtx.measureText(sp.textContent.replace(/ /g, '\u00a0'));
      if (endFont) inkCtx.font = font;
      const right = sp.offsetLeft + sp.offsetWidth; // the writing starts at the right (a waqf word's room is padding on its left)
      return { sp, l: right - m.actualBoundingBoxLeft - editShift(sp, fs), r: right + m.actualBoundingBoxRight };
    });
    // right to left: each word's left ink edge against the next word's right one (a waqf word too: its sign's ink is
    // measured, so its room, the padding, counts as gap and the sign never sits over the next word; only the carried و joins).
    // The room is what is left after the row's scaleX (a row squeezed to 0.8 squeezes its gaps too), so it is asked for at
    // that scale; the margins widen the row and so lower its scale a little: twice more until it holds.
    for (let pass = 0; pass < 3; pass++) {
      const s = Math.min(1, scaleOf(mi.scrollWidth)), need = INK_GAP * fs / s;
      let more = false;
      for (let i = 0; i + 1 < ink.length; i++) {
        const a = ink[i], b = ink[i + 1];
        if (a.sp.classList.contains('waw') || b.sp.classList.contains('waw') || b.sp.classList.contains('jn')) continue;
        const ml = parseFloat(a.sp.style.marginLeft) || 0, gap = a.l - b.r + ml;
        if (gap < need - 0.05) { a.sp.style.marginLeft = (ml + need - gap).toFixed(2) + 'px'; a.sp.inkFit = true; changed = more = true; }
      }
      if (!more) break;
    }
  }
  return changed;
}

// Kashida: the printed page fills a short row by drawing letters longer (a tatweel after a joining letter: the wide
// kaf of كُـلِّ, the long seen of الْمُسْـرِفِیْنَ), as the calligrapher did, instead of widening the row. Only the drawing
// changes; the word's text is put back (sp.t0) before every refit.
const DUAL = 'بتثجحخسشصضطظعغفقكکلمنهیيئہھ';
const KASHIDA_RANK = { 'ك': 4, 'ک': 4, 'س': 3, 'ش': 3, 'ص': 3, 'ض': 3, 'ب': 2, 'ت': 2, 'ث': 2, 'ن': 2, 'ی': 2, 'ي': 2, 'ف': 2, 'ق': 2 };
const ALEFS = 'اآأإٱ';
const MARK = /[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿ]/u;
function kashidaSpot(t) {
  if (/[-]|لل/u.test(t)) return -1; // ligature glyphs and the name of Allah are never stretched
  const ch = [...t];
  let best = -1, bestRank = 0;
  for (let i = 0; i < ch.length; i++) {
    if (!DUAL.includes(ch[i])) continue;
    let j = i + 1;
    while (j < ch.length && MARK.test(ch[j])) j++;
    if (j >= ch.length || MARK.test(ch[j]) || !/[ؠ-يٱ-ۓ]/u.test(ch[j])) continue; // a letter must follow
    if (ch[i] === 'ل' && ALEFS.includes(ch[j])) continue; // lam-alif stays one ligature
    if ((ch[i] === 'ك' || ch[i] === 'ک') && ALEFS.includes(ch[j])) continue; // كا stays together, as printed (56:46 وَكَانُوْا)
    if (ch[j] === 'ے') continue; // the print's ے curls back short under its letter: its join is never lengthened (فِے)
    const rank = (KASHIDA_RANK[ch[i]] || 1) + i / 100; // later in the word wins a tie
    if (rank > bestRank) { bestRank = rank; best = j; }
  }
  return best < 0 ? -1 : ch.slice(0, best).join('').length;
}
function kashida(mi, avail) {
  const spots = [];
  for (const sp of mi.querySelectorAll('.w.word:not(.waw):not(.part)')) {
    if (sp.firstElementChild) continue; // tajweed colours: the letters are in coloured pieces, never re-written
    const at = kashidaSpot(sp.textContent);
    if (at > 0) spots.push({ sp, at, t: sp.textContent, rank: KASHIDA_RANK[[...sp.textContent.slice(0, at)].reverse().find(c => !MARK.test(c))] || 1, n: 0 });
  }
  if (!spots.length) return;
  spots.sort((a, b) => b.rank - a.rank);
  const set = s => { s.sp.t0 ??= s.t; s.sp.textContent = s.t.slice(0, s.at) + 'ـ'.repeat(s.n) + s.t.slice(s.at); };
  const w0 = mi.scrollWidth;
  spots[0].n = 1; set(spots[0]);
  const one = mi.scrollWidth - w0;
  if (one <= 0 || (avail * 0.995 - w0) * KASHIDA_SHARE < one) { spots[0].n = 0; set(spots[0]); return; }
  let need = Math.floor((avail * 0.995 - w0) * KASHIDA_SHARE / one) - 1;
  // spread over the words, the best spots first, at most 4 per word (the print's longest strokes)
  for (let round = 0; need > 0 && round < 4; round++) {
    for (const s of spots) { if (need <= 0) break; if (round === 0 && s === spots[0]) continue; s.n++; need--; }
  }
  spots.forEach(set);
}

// A short row is filled the print's way (the user, 31 Oct 2026, 22:41 اَقَامُوا الصَّلٰوةَ وَاٰتَوُا الزَّكٰوةَ وَاَمَرُوْا: "filling up the line
// without morphing"; 1 Nov 2026, 57:16 وَكَثِیْرٌ مِّنْهُمْ فٰسِقُوْنَ: فٰسِقُوْنَ drawn far too long while اِعْلَمُوْۤا اَنَّ اللّٰهَ were cramped, "make that word
// shorter ... the line balanced", ARCHITECTURE 5br). The letters are never scaled. Measured on the colour print (tools/printcmp/,
// README "row filling, spread"): a row a little short is filled with word space only; a clearly short row is filled about half
// inside the words and half between them, the lengthening spread over several words, never one word drawn long. So:
// (1) up to FILL.gap of the type size more between each two words; (2) of what is still missing, FILL.share goes inside the words,
// in turns: each word in turn gets one step (the join after ك / ک drawn long, else a tatweel at the join calligraphers lengthen
// (kashidaSpot), else small gaps after its unjoined letters), the next turn only after every word had its chance, and no word
// lengthened by more than FILL.word of the type size (one tatweel is 0.29 of it); (3) the rest goes between the words. Every
// change is undone before a refit (sp.t0).
export const FILL = { gap: 0.35, share: 0.4, word: 0.3, lg: 0.08, tuck: 0.25, tuckMin: 0.06, tuckAfter: 'رزڑژ' };
export function setFill(o) { Object.assign(FILL, o); FILL_GAP = FILL.gap; }
// kept for the tests and render.cjs --tune (FILL_GAP is FILL.gap); KAF_MAX / GAP_MAX: one long kaf step, gaps after unjoined letters
export let KAF_MAX = 1, GAP_MAX = FILL.lg, FILL_GAP = FILL.gap;
const NONJOIN_INSIDE = /([اآأإٱدذرزژوؤ][ً-ٰٟۖ-ۭ]*)(?=[ؠ-يٱ-ۓ])/gu;
// never before an alif: the print keeps كا together (وَكَانُوْا 56:46 was drawn كَـا, 56:47 not; the user, 1 Nov 2026, 5bt)
const KAF_JOIN = /(ك[ً-ٰٟ]*|ک[ً-ٰٟ]*)(?=[ؠ-يٱ-ۓ])(?![اآأإٱ])/gu;
// A word's drawing edits: tatweels inserted at text offsets (kash) and room at offsets where the word is cut after a letter that
// does not join (gap, px; negative = the next letter tucked back, see tuckRows). Drawn again from the word's own text each time.
function edits(sp) { if (!sp.fx) { sp.t0 ??= sp.textContent; sp.fx = { t: sp.t0, kash: new Map(), gap: new Map(), tuck: new Map() }; } return sp.fx; }
function drawEdits(sp) {
  const fx = sp.fx, t = fx.t;
  const offs = [...new Set([...fx.kash.keys(), ...fx.gap.keys(), ...fx.tuck.keys()])].sort((x, y) => x - y);
  sp.textContent = '';
  let from = 0, run = '';
  const frag = document.createDocumentFragment();
  for (const o of offs) {
    run += t.slice(from, o); from = o;
    if (fx.kash.get(o)) run += 'ـ'.repeat(fx.kash.get(o));
    const g = (fx.gap.get(o) || 0), k = fx.tuck.get(o) || 0;
    if (fx.gap.has(o) || fx.tuck.has(o)) {
      frag.append(run); run = '';
      const s = document.createElement('span'); s.className = 'lg';
      // the tuck is in em (it follows the type size), the gap in px; the room the ink check measured (tuckRows)
      s.style.marginLeft = `calc(${(-k).toFixed(3)}em + ${g.toFixed(2)}px)`;
      frag.append(s);
    }
  }
  frag.append(run + t.slice(from));
  sp.append(frag);
}
// the width the word's ink lost (tucks, em) or gained (gaps, px) against its plain text, for inkFit's canvas measure
function editShift(sp, fs) { const fx = sp.fx; if (!fx) return 0; let d = 0; for (const v of fx.gap.values()) d += v; for (const v of fx.tuck.values()) d -= v * fs; return d; }
function fillRow(mi, avail) {
  const target = avail * 0.995;
  const words = [...mi.querySelectorAll('.w.word:not(.waw):not(.part)')].filter(sp => (!sp.firstElementChild || sp.fx) && !sp.classList.contains('juz-start'));
  if (!words.length || mi.scrollWidth >= target) return;
  const fs = parseFloat(getComputedStyle(words[0]).fontSize) || 30;
  const nw = mi.querySelectorAll('.w').length;
  const deficit = target - mi.scrollWidth, spaces = Math.max(0, nw - 1) * FILL.gap * fs;
  if (deficit <= spaces) return; // (1) word space only
  let budget = (deficit - spaces) * FILL.share; // (2) inside the words
  if (budget < fs * 0.1) return;
  // each word's steps, best first: the long kaf, a tatweel at its best join, then its unjoined-letter gaps
  const plan = [];
  for (const sp of words) {
    const t = sp.fx ? sp.fx.t : sp.textContent, steps = [];
    KAF_JOIN.lastIndex = 0; const m = KAF_JOIN.exec(t);
    if (m && KAF_MAX > 0) steps.push({ kind: 'kash', at: m.index + m[1].length });
    const at = kashidaSpot(t); if (at > 0 && !steps.some(x => x.at === at)) steps.push({ kind: 'kash', at });
    const lgs = []; NONJOIN_INSIDE.lastIndex = 0; let g;
    // never after the alif of the article (ال stays together, as printed) or before the word's last letter
    while ((g = NONJOIN_INSIDE.exec(t))) { const a = g.index + g[1].length; const rest = t.slice(a).replace(/[ً-ٰٟۖ-ۭ\s]/gu, ''); if (/^[اٱ]$/u.test(g[1]) && t.slice(a).startsWith('ل') && !t.slice(0, g.index).replace(/[^ؠ-يٱ-ۓ]/gu, '').replace(/^[وفبكل]/u, '')) continue; if (rest.length < 2) continue; lgs.push(a); }
    if (lgs.length) steps.push({ kind: 'lg', ats: lgs });
    if (!steps.length) continue;
    const kash0 = steps.find(x => x.kind === 'kash');
    plan.push({ sp, steps, i: 0, used: 0, cap: FILL.word * fs, rank: kash0 ? (KASHIDA_RANK[[...t.slice(0, kash0.at)].reverse().find(c => !MARK.test(c))] || 1) : 0 });
  }
  plan.sort((a, b) => b.rank - a.rank);
  for (let turn = 0; budget > fs * 0.05 && turn < 4; turn++) {
    let any = false;
    for (const w of plan) {
      if (budget <= fs * 0.05) break;
      const st = w.steps[Math.min(w.i, w.steps.length - 1)];
      const cap = w.cap;
      if (!st || w.used >= cap - 0.5) continue;
      const fx = edits(w.sp), w0 = mi.scrollWidth;
      let undo;
      if (st.kind === 'kash') { fx.kash.set(st.at, (fx.kash.get(st.at) || 0) + 1); undo = () => { const n = fx.kash.get(st.at) - 1; if (n) fx.kash.set(st.at, n); else fx.kash.delete(st.at); }; }
      else { const each = Math.min(FILL.lg * fs, (cap - w.used) / st.ats.length, budget / st.ats.length); const old = st.ats.map(a => fx.gap.get(a)); st.ats.forEach(a => fx.gap.set(a, (fx.gap.get(a) || 0) + each)); undo = () => st.ats.forEach((a, k) => old[k] === undefined ? fx.gap.delete(a) : fx.gap.set(a, old[k])); }
      drawEdits(w.sp);
      const d = mi.scrollWidth - w0;
      // a step that overshoots the word's cap or what is left of the budget by more than half of itself is taken back
      if (d <= 0 || w.used + d > cap + 0.5 || d - budget > d / 2 || mi.scrollWidth > target) { undo(); drawEdits(w.sp); w.i++; continue; }
      w.used += d; budget -= d; any = true;
      if (st.kind === 'lg') w.i++; // one gap step per word; a second tatweel (a lower cap) stays at the same join
    }
    if (!any) break;
  }
}
// The letter after ر / ز tucked back over the ر's tail, as the print writes it (57:13 فَضُرِبَ: the ب stands over the ر's tail, so
// the space falls between the words, not inside the word; the user, 1 Nov 2026). The word is cut after the ر (it never joins
// the next letter, so the cut changes no letter's shape) and the rest moved back by what the ink allows: the two pieces drawn on a
// canvas, every pixel row of the left piece's right edge against the right piece's left edge, kept FILL.tuckMin of the type
// size apart, at most FILL.tuck. Measured once per piece pair (em, cached), drawn with the word's other edits.
const tuckCache = new Map();
let tuckCtx = null;
function tuckEm(fam, a, b) {
  const key = fam + '|' + a + '|' + b;
  if (tuckCache.has(key)) return tuckCache.get(key);
  const P = 100, H = 260, W = 900;
  tuckCtx ??= Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d', { willReadFrequently: true });
  const c = tuckCtx; if (!c) return 0;
  const edge = (txt, x, side) => {
    c.clearRect(0, 0, W, H); c.font = `${P}px ${fam}`; c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillStyle = '#000';
    c.fillText(txt, x, 160);
    const d = c.getImageData(0, 0, W, H).data, out = new Float64Array(H).fill(NaN);
    for (let y = 0; y < H; y++) {
      if (side < 0) { for (let i = 0; i < W; i++) if (d[(y * W + i) * 4 + 3] > 60) { out[y] = i; break; } }
      else { for (let i = W - 1; i >= 0; i--) if (d[(y * W + i) * 4 + 3] > 60) { out[y] = i; break; } }
    }
    return out;
  };
  c.font = `${P}px ${fam}`; c.direction = 'rtl';
  const x0 = 820, wa = c.measureText(a).width;
  const L = edge(a, x0, -1), R = edge(b, x0 - wa, 1); // the right piece's left ink edge, the left piece's right ink edge
  let min = Infinity; const v = 4; // a few pixel rows up and down too: no corner may touch
  for (let y = 0; y < H; y++) { if (Number.isNaN(L[y])) continue; for (let k = Math.max(0, y - v); k <= Math.min(H - 1, y + v); k++) if (!Number.isNaN(R[k])) min = Math.min(min, L[y] - R[k]); }
  const em = min === Infinity ? 0 : Math.max(0, Math.min(FILL.tuck, (min - FILL.tuckMin * P) / P));
  tuckCache.set(key, em);
  return em;
}
function tuckRows(el, rows) {
  if (!FILL.tuck || !FILL.tuckAfter) return;
  const fam = getComputedStyle(el).getPropertyValue('--qfont').trim();
  if (!fam || !document.fonts?.check?.(`20px ${fam}`)) return;
  const re = new RegExp(`([${FILL.tuckAfter}][\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]*)(?=[\\u0620-\\u064A\\u0671-\\u06D3])`, 'gu');
  for (const mi of rows) for (const sp of mi.querySelectorAll('.w.word:not(.waw):not(.part)')) {
    if (sp.firstElementChild && !sp.fx) continue; // tajweed colours / cut letters: pieces of their own
    const t = sp.fx ? sp.fx.t : sp.textContent;
    re.lastIndex = 0; let m; const found = [];
    while ((m = re.exec(t))) found.push(m.index + m[1].length);
    if (!found.length) continue;
    const fx = edits(sp);
    for (const at of found) {
      // the pieces as drawn: from the previous cut (or the word start) to this one, and from here to the next cut (or the end)
      const prev = Math.max(0, ...found.filter(x => x < at)), next = Math.min(t.length, ...found.filter(x => x > at));
      const em = tuckEm(fam, t.slice(prev, at), t.slice(at, next).replace(/\s.*$/u, ''));
      if (em > 0.005) fx.tuck.set(at, em);
    }
    if (fx.tuck.size) drawEdits(sp); else if (!fx.kash.size && !fx.gap.size) { delete sp.fx; delete sp.t0; }
  }
}

// Line highlight (the user, 18 Oct 2026: "the highlights should be the complete line and not just over the words"): the words
// of the ayah being recited (s-ayah) or played (s-current) get one unbroken band per row, the full height of the row, from the
// first to the last of them, instead of a tint behind each word with gaps between. Settings hlStyle 'words' keeps the old
// per-word tint. Drawn behind the writing; drawn again on every paint, so it follows refits and page turns.
// a traced page's row as the band fills it, in the wrap's own pixels: between its two rules (the frame's 13 equal rows when
// the page has a drawn frame, else half way to the rows above and below) and from frame side to frame side (else the
// widest row's ends)
// a rule's stretches left out, as the mask of its line: [[x0, x1], ...] fractions of the page -> a gradient across the frame
function ruleGaps(gaps, f0, fw) {
  const stops = [];
  for (const [a, b] of gaps) {
    const p = Math.max(0, (a - f0) * 100 / fw), q = Math.min(100, (b - f0) * 100 / fw);
    if (q > p) stops.push(`#000 ${p.toFixed(3)}%, transparent ${p.toFixed(3)}% ${q.toFixed(3)}%, #000 ${q.toFixed(3)}%`);
  }
  return stops.length ? `linear-gradient(90deg, #000, ${stops.join(', ')}, #000)` : 'none';
}
function rowGeo(wrap, line) {
  const g = wrap.pfGeo; if (!g || line == null) return null;
  const W = wrap.offsetWidth, H = wrap.offsetHeight, n = +line, out = {};
  if (g.block) {
    // between the row's two rules as drawn (placed by the ink when the font has them, else the 13 equal rows)
    const h = (g.block[1] - g.block[0]) / g.n;
    const at = k => k <= 0 ? g.block[0] : k >= g.n ? g.block[1] : (g.rules && g.rules.get(k)) ?? g.block[0] + k * h;
    out.y0 = at(n - 1) * H + (n > 1 ? 1 : 0); // under the rule's own pixel
    out.y1 = at(n) * H;
  } else if (g.rows) {
    const me = g.rows.get(n);
    if (me) {
      const up = g.rows.get(n - 1), dn = g.rows.get(n + 1);
      out.y0 = (up ? (up[1] + me[0]) / 2 : me[0]) * H; out.y1 = (dn ? (me[1] + dn[0]) / 2 : me[1]) * H;
    }
  }
  if (g.frame) { out.x0 = g.frame[0] * W; out.x1 = g.frame[1] * W; }
  else {
    let a = Infinity, b = -Infinity;
    for (const sp of wrap.querySelectorAll(':scope > .w[data-line]')) { a = Math.min(a, sp.offsetLeft); b = Math.max(b, sp.offsetLeft + sp.offsetWidth); }
    if (b > a) { out.x0 = a; out.x1 = b; }
  }
  return out;
}
const BAND_OF = { 's-ayah': 'hb-ayah', 's-current': 'hb-current' };
export function drawBands(root, on = true) {
  root.querySelectorAll('.hl-band').forEach(b => b.remove());
  if (!on) return;
  for (const page of root.querySelectorAll('.mpage')) {
    const scan = page.classList.contains('scan') || page.classList.contains('pagefont'); // word spans placed on the page
    for (const [cls, bcls] of Object.entries(BAND_OF)) {
      const rows = new Map();
      for (const sp of page.querySelectorAll('.w.' + cls)) {
        if (sp.classList.contains('hidden-w')) continue;
        const row = scan ? page.querySelector('.scanwrap, .pfwrap') : sp.closest('.ml');
        if (!row) continue;
        const key = scan ? 'l' + (sp.dataset.line || '') : row;
        if (!rows.has(key)) rows.set(key, { row, spans: [] });
        rows.get(key).spans.push(sp);
      }
      for (const { row, spans } of rows.values()) {
        const R = row.getBoundingClientRect(); if (!R.width) continue;
        const k = row.offsetWidth / R.width; // the page may be scaled (page turn): back to the row's own pixels
        const box = q => ({ l: (q.left - R.left) * k, r: (q.right - R.left) * k, t: (q.top - R.top) * k, b: (q.bottom - R.top) * k });
        let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
        for (const sp of spans) { const q = box(sp.getBoundingClientRect()); l = Math.min(l, q.l); r = Math.max(r, q.r); t = Math.min(t, q.t); b = Math.max(b, q.b); }
        // within the lines and edge to edge (the user, 17 Dec 2026): the band fills its row from rule to rule, and where the
        // ayah reaches the row's first or last word it runs to the frame; only where the ayah starts or ends inside the row
        // does it stop at the word
        const line = scan ? spans[0].dataset.line : null;
        const all = scan ? [...row.querySelectorAll(`:scope > .w[data-line="${line}"]`)] : [...row.querySelectorAll('.w')];
        let rl = Infinity, rr = -Infinity;
        for (const sp of all) { const q = box(sp.getBoundingClientRect()); if (q.r > q.l) { rl = Math.min(rl, q.l); rr = Math.max(rr, q.r); } }
        const geo = scan ? rowGeo(row, line) : { x0: 0, x1: row.offsetWidth, y0: 0, y1: row.offsetHeight - (parseFloat(getComputedStyle(row).borderBottomWidth) || 0) };
        let x0 = l - 2, x1 = r + 2;
        if (geo && geo.x0 != null) { if (l <= rl + 1) x0 = geo.x0; if (r >= rr - 1) x1 = geo.x1; }
        const band = document.createElement('div');
        band.className = 'hl-band ' + bcls;
        band.style.left = x0.toFixed(1) + 'px';
        band.style.width = (x1 - x0).toFixed(1) + 'px';
        const y0 = geo && geo.y0 != null ? geo.y0 : t, y1 = geo && geo.y1 != null ? geo.y1 : b;
        band.style.top = y0.toFixed(1) + 'px'; band.style.height = (y1 - y0).toFixed(1) + 'px';
        if (x0 === geo?.x0 || x1 === geo?.x1) band.classList.add('hb-edge');
        row.insertBefore(band, row.firstChild);
      }
    }
  }
}

// Word state helpers used by recitation, memorisation and history.
export const STATES = ['correct', 'heard', 'current', 'missing', 'substituted', 'extra', 'repeated', 'order', 'tashkeel', 'hint', 'uncertain', 'reported', 'corrected', 'letter'];
export function setState(span, state) {
  for (const s of STATES) span.classList.remove('s-' + s);
  if (state) span.classList.add('s-' + state);
}
export function clearStates(words) { for (const sp of words.values()) setState(sp, null); }
