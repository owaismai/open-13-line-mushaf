// Tajweed colours of the 13-line colour-coded print (the user, 18 Oct 2026: "make another layout ... exactly like" the
// dawatehidayat.org 13-line tajweedi Quran). That print colours seven rules, and only these (its own legend):
//   ikhfa (light blue): ن sakin or tanween before ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك
//   ghunna (orange): نّ and مّ
//   ikhfa of meem sakin (magenta): مْ before ب
//   idghaam (green): ن sakin or tanween before ی ن م و of the next word
//   qalqala (red): ق ط ب ج د with a sukun
//   qalb / iqlab (dark blue): ن sakin or tanween before ب
//   idghaam of meem sakin (light green): مْ before م
// Both letters of a rule are coloured, as printed (اَزْوَاجٌ مُّطَهَّرَةٌ: the جٌ and the مُّ green). Nothing else is coloured.
// Computed from the text, never stored: tajweedRuns(words) -> Map(loc -> [[from, to, rule], ...]) in UTF-16 offsets of w.text.

const MARK = /[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿ]/u;
const VOWEL = /[ً-ّٰٖٕٗٞٔ]/u; // fatha..shadda, tanween, small vowels, superscript alef
const TANWEEN = /[ً-ٍ]/u;
const SUKUN = /[ْۡ]/u;
const SILENT = /[۟۠]/u; // small high rounded / rectangular zero: a letter written but not read
const SHADDA = /ّ/u;
const IKHFA = 'تثجدذزسشصضطظفقكک';
const IDGHAM = 'یيىنمو';
const QALQALA = 'قطبجد';
const LETTER = /[ء-يٱ-ۓ]/u;

// A word as units: a letter (or any other base character) with the marks that follow it.
function units(text) {
  const out = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (MARK.test(c) && out.length) { const u = out[out.length - 1]; u.m += c; u.to = i + 1; continue; }
    out.push({ b: c, m: '', from: i, to: i + 1 });
  }
  return out;
}
const isLetter = u => !!u && LETTER.test(u.b);
const silent = u => SILENT.test(u.m);
// a ن / م with no vowel, tanween or shadda of its own (a sukun, or nothing, as the Indo-Pak script often writes it)
const sakin = u => isLetter(u) && !VOWEL.test(u.m) && !silent(u) && !/[\u0653\u06E4]/u.test(u.m); // not a letter read by name (نٓ, الٓمّٓ)

export const RULES = ['ikhfa', 'ghunna', 'ikhfa-meem', 'idgham', 'qalqala', 'iqlab', 'idgham-meem'];

export function tajweedRuns(words) {
  const seq = []; // every unit of the page in reading order, with its word
  for (const w of words) {
    if (w.kind === 'end') { seq.push({ stop: true }); continue; } // an ayah end: one stops, no rule crosses it
    const us = units(w.text || '');
    for (const u of us) seq.push({ ...u, w });
  }
  const runs = new Map();
  const colour = (u, rule) => { if (!u || !u.w || u.ruled) return; u.ruled = rule; };
  // the next letter that is read, and whether it starts another word
  const next = k => {
    const w0 = seq[k].w;
    for (let j = k + 1; j < seq.length; j++) {
      const u = seq[j];
      if (u.stop) return null;
      if (/\u06D8/u.test(u.m) || u.b === '\u06D8') return null; // waqf lazim (ۘ): one must stop, so no rule (مَثَلًا ۘ یُضِلُّ, 2:26)
      if (!isLetter(u)) continue; // spaces and the other waqf signs set after a space: reading goes on (مُطَهَّرَةٌ ۙ وَّ)
      if (silent(u)) continue;
      return { u, j, other: u.w !== w0 };
    }
    return null;
  };
  for (let k = 0; k < seq.length; k++) {
    const u = seq[k];
    if (!u.w || !isLetter(u)) continue;
    const tanween = TANWEEN.test(u.m);
    if ((u.b === 'ن' && sakin(u)) || tanween) {
      let n = next(k);
      // the alif (or ى) that carries fathatan is part of the tanween: مَثَلًا مَّا colours لًا and مَّ
      let carrier = null;
      if (tanween && n && !n.other && 'اى'.includes(n.u.b) && !VOWEL.test(n.u.m)) { carrier = n.u; n = next(n.j); }
      if (!n) continue;
      let rule = null;
      if (n.u.b === 'ب') rule = 'iqlab';
      else if (IKHFA.includes(n.u.b)) rule = 'ikhfa';
      else if (IDGHAM.includes(n.u.b) && n.other) rule = 'idgham'; // within one word (دُنْیَا) it is read clearly
      if (rule) { colour(u, rule); if (carrier) colour(carrier, rule); colour(n.u, rule); }
      continue;
    }
    if (u.b === 'م' && sakin(u)) {
      const n = next(k);
      if (n && n.u.b === 'ب') { colour(u, 'ikhfa-meem'); colour(n.u, 'ikhfa-meem'); }
      else if (n && n.u.b === 'م') { colour(u, 'idgham-meem'); colour(n.u, 'idgham-meem'); }
    }
  }
  for (const u of seq) {
    if (!u.w || u.ruled || !isLetter(u)) continue;
    if ((u.b === 'ن' || u.b === 'م') && SHADDA.test(u.m)) u.ruled = 'ghunna';
    else if (QALQALA.includes(u.b) && SUKUN.test(u.m)) u.ruled = 'qalqala';
  }
  for (const u of seq) {
    if (!u.ruled) continue;
    if (!runs.has(u.w.loc)) runs.set(u.w.loc, []);
    const list = runs.get(u.w.loc), last = list[list.length - 1];
    if (last && last[1] === u.from && last[2] === u.ruled) last[1] = u.to; else list.push([u.from, u.to, u.ruled]);
  }
  return runs;
}

// Put the colours into a word's span. raw: the word's text the runs refer to; off: where the span's text starts in it (a
// carried و is its own span); the span's text may hold extra tatweels (wide kaf), which belong to the letter before them.
export function paintRuns(sp, raw, runs, off = 0) {
  if (!runs || !runs.length) return;
  const shown = sp.textContent;
  const at = new Array(shown.length); // raw offset of each shown character
  for (let i = 0, r = off; i < shown.length; i++) { if (shown[i] === 'ـ' && raw[r] !== 'ـ') { at[i] = r - 1; continue; } at[i] = r++; }
  const ruleAt = i => { const r = at[i]; const run = runs.find(x => r >= x[0] && r < x[1]); return run ? run[2] : null; };
  let html = '', cur = null, buf = '';
  const flush = () => { if (!buf) return; html += cur ? `<span class="tj tj-${cur}">${esc(buf)}</span>` : esc(buf); buf = ''; };
  for (let i = 0; i < shown.length; i++) { const r = ruleAt(i); if (r !== cur) { flush(); cur = r; } buf += shown[i]; }
  flush();
  if (html.includes('class="tj')) sp.innerHTML = html;
}
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
