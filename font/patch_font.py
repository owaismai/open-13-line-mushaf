#!/usr/bin/env python3
"""Make the served Hanafi font conform to the printed 13-line mushaf (ARCHITECTURE 5bm; permission: docs/LICENSES.md).

The QuranWBW / Quran.com team allowed us to modify the font "to conform to the exact Mushaf ... it must conform to the exact
PDF" (31 Oct 2026). The font itself is never committed: this script is, with its parameters, and it is run at install
(tools/fetch_fonts.sh) on the downloaded font:

    python3 tools/patch_font.py web/fonts/indopak-nastaleeq-hanafi.ttf web/fonts/indopak-nastaleeq-hanafi-print.ttf

What it changes (each measured against the print with tools/printcmp, before/after in tools/printcmp/README.md):
- the slanted marks (fatha, kasra, fathatan, kasratan) turned MARK_ROT (5) degrees steeper, as printed (measured on 6,169 marks
  of the print against 7,231 of ours: the print's stroke stands at 35.8 deg, ours at 31.5); MARK_SCALE (about the mark's
  GPOS anchor, the mark-to-mark anchors with it) stays 1.0: the print's marks are not smaller (height 12 vs 9 px, width 14 vs
  11 px at 676 px, the print's raster thickening them by about 2 px; gap to the letter 5 vs 4 px), against what was thought.
- the kaf (31 Oct 2026, the user: "change the kaaf style to the one in the mushaf"): KAF_WIDEN / SARKASH stretch the initial /
  medial kaf glyphs (wider base, longer top stroke). Both OFF (0): measured on 676 kaf words of 72 sample pages, likeness to the
  print 0.552 as it is, 0.530 at widen 0.3, 0.501 at 0.6, 0.519 at widen 0.3 + sarkash 0.8 (pages worse too). Kaf words are the
  least alike group (0.55 vs 0.66 for other words): the print's kaf is another drawing, which a stretch cannot make; it needs a
  redrawn kaf glyph (a higher-resolution scan of the print to trace from, or a type designer). The font's own ک (keheh) is
  worse still (final kaf 0.54 vs 0.63; the print's final kaf is the ك with the small mark, as ours).
- the standing fatha (khara zabar) on a tooth before a final ن joined to the tooth, as printed (تُكَذِّبٰنِ, یَلْتَقِیٰنِ,
  یَبْغِیٰنِ, 55:16-20): a new mark u0670.long (the same stroke drawn KZ_LONG units further down, its anchor unchanged) and a
  contextual substitution at the end of 'calt' that uses it only there (the tooth + ن ligatures, or a tooth followed by
  final ن); everywhere else ٰ floats as before (the print floats it there too).
- a ے joined to a letter other than ل / س / ش is short, as printed (فِے, رَبِّے): YE_JOINED (0.5), the letter + ے ligatures
  shortened and u06D2.fina.short via 'calt' after the other letters (215 such words: likeness ی 0.42, long ے 0.56, short 0.60).
- a ے that carries a vowel (فَبِاَےِّ: the reader draws it only where the print does, print_forms_taj13.tsv) is short, as
  printed: u06D2.short, its return stroke YE_SHORT (0.25) times as long, the hook as drawn, via 'calt' (59 words: likeness
  0.484 with the long ے, 0.546 short, 0.448 with ی; checked on a sheet of فَبِاَیِّ).
Needs: pip install fonttools skia-pathops (the tail of the final ج ح خ ع غ is cut and joined with path operations).
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen

# parameters (measured against the print; README)
import math
MARK_SCALE = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
MARK_ROT = float(sys.argv[4]) if len(sys.argv) > 4 else 5.0   # degrees, the slanted strokes turned steeper (fatha, kasra, tanween)
SLANTED = ['u064B', 'u064D', 'u064E', 'u0650']
# the initial / medial kaf drawn wider, as the print's (its base and its top stroke longer): every point right of KAF_CUT
# (of the glyph's width) moves KAF_WIDEN (of the width) to the right and the advance grows by as much, so the strokes get
# longer without getting thinner and both joins stay where they were
KAF = ['uFEDB', 'uFEDC', 'uFCC9', 'u06A9.init.1', 'u06A9.medi.1']  # the kaf glyphs shaping uses (uharfbuzz on الزَّكٰوةَ, لَكُمْ, كُلَّمَا)
KAF_CUT = float(sys.argv[5]) if len(sys.argv) > 5 else 0.45
KAF_WIDEN = float(sys.argv[6]) if len(sys.argv) > 6 else 0.0
# its top stroke (sarkash) drawn longer, out to the left over the next letter as printed: points in the upper part of the kaf
# (above SARKASH_Y of its height) left of its middle are stretched SARKASH (of the width) further left, the more the further left
SARKASH = float(sys.argv[7]) if len(sys.argv) > 7 else 0.0
SARKASH_Y = 0.55
KZ_LONG = float(sys.argv[8]) if len(sys.argv) > 8 else 400.0  # units (of 2048): its foot on the tooth, checked on a sheet; likeness of the 57 words 0.580 -> 0.577 (a thin stroke: the score cannot see it)
TOOTH = ['uFE8B', 'uFE8C', 'uFE91', 'uFE92', 'uFE97', 'uFE98', 'uFE9B', 'uFE9C', 'uFEE7', 'uFEE8', 'uFEF3', 'uFEF4',
         'u0626.medi.1', 'u064A.medi.1', 'u0628.medi.1', 'u062A.medi.1', 'u062B.medi.1', 'u0646.medi.1']
YE_SHORT = float(sys.argv[9]) if len(sys.argv) > 9 else 0.25  # the return stroke of a vowelled ے, times (0 = off); 59 such words: likeness 0.484 (as drawn) -> 0.546, ی 0.448
CUT_Y = float(sys.argv[10]) if len(sys.argv) > 10 else 0.0  # units: final ج ح خ ع غ sliced flat here (0 = off; the reader's CSS cut is at about -328)
CUT_GLYPHS = ['u062C', 'u062D', 'u062E', 'u0639', 'u063A', 'uFE9E', 'uFEA2', 'uFEA6', 'uFECA', 'uFECE']
YE_JOINED = float(sys.argv[11]) if len(sys.argv) > 11 else 0.5  # a ے joined to a letter other than ل / س / ش: its return stroke, times (0 = as drawn)
YE_FINA_JOIN = 960  # units: the joined ے (u06D2.fina) meets its letter here, its return stroke runs right of it
YE_LIGA_HOOK = 700  # units: in the letter + ے ligatures (فے, تے, سے ...) the letter and the hook end here
YE_LONG_LIGA = ('0633', '0634')  # سے / شے keep the long stroke (مُوْسٰے: the print's, 178 words of ل / س / ش measured worse shorter)
# A letter joined on both sides before ے goes to u06D2.fina, which ل / س / ش share: the others take u06D2.fina.short. An initial
# letter + ے is a ligature formed after 'calt' (harfbuzz runs calt before liga), so it is left out here (swapping its ے would
# break the ligature); the initial ك and لج have no ے ligature and are in.
YE_SHORT_AFTER = ['uFE92', 'uFE98', 'uFE9C', 'uFEA0', 'uFEA4', 'uFEA8', 'uFEBC', 'uFEC0', 'uFEC4', 'uFEC8', 'uFECC', 'uFED0',
                  'uFED4', 'uFED8', 'uFEDC', 'uFEE4', 'uFEE8', 'uFEEC', 'uFEF4', 'u06A9.medi.1', 'uFEDB', 'uFCC9']
# the reader's row filling can put tatweels before ے (فِــے): after a tatweel ے is always short (the join is long already)
YE_SHORT_ALL = float(sys.argv[12]) if len(sys.argv) > 12 else 1.0  # every ے standing alone short, not only with a vowel (145 words: 0.559 -> 0.626)
TAIL_Y = float(sys.argv[13]) if len(sys.argv) > 13 else -450.0  # units: final ج ح خ ع غ drawn as printed, the tail's tip this deep (0 = off); 223 words: word 0.491 -> 0.508, its end 0.382 -> 0.409 against the CSS cut (-600 / -750 a little less)
TAIL_SLOPE = float(sys.argv[14]) if len(sys.argv) > 14 else -0.4  # x per unit of drop (the print's tail: about 8 px left over 20 px down)
TAIL_CUT = 300   # units: the bowl goes below this (only the down-left stroke crosses it; the join and the head stay above)
TAIL_TIP = 0.35  # the tail's width at the tip, of its width at the cut (0.12 until 1 Nov 2026: a hairline; the print's tail is a
#                  full pen stroke that narrows only at its end: فَرَوْحٌ 56:89, سَبَّحَ 57:1, the user, 1 Nov 2026)
TAIL_W = 150     # units: the tail at least this wide where it leaves the head (the font's down-left stroke is ~70 there; the
#                  print's is about the head stroke's width, 32 px of 676 at سَبَّحَ)
YE_HEAD = 1200  # units: the hook of ے ends here, its return stroke runs right of it
YE_VOWELS = ['u064B', 'u064C', 'u064D', 'u064E', 'u064F', 'u0650', 'u0651', 'u0656']
# the standing fatha (khara zabar) on a lam stands BESIDE the lam's shaft, left of it, its top a little under the shaft's top, in
# every لٰ of the print (عَلٰے 56:15, اِلٰے, الصَّلٰوةَ, ثَلٰثَةً, سَلٰمًا, وَلٰكِنْ: the user, 1 Nov 2026, "a tall thin vertical stroke
# sticking up high above the line"); the font set it on the shaft's top, and with ے after the lam (the lam lifted by the join) it
# stood far over the row. KZ_LAM_GAP: paper between the stroke and the shaft, KZ_LAM_DROP: its top under the shaft's (units).
# 2 Nov 2026 (the owner's 23:66 تُتْلٰی, 23:73 اِلٰی): at a gap of 40 the stroke touched the shaft's top (a fork, read as a ع head); the
# print leaves about 4 px of paper at 676 px. Measured on the 4,422 لٰ words (printcmp, likeness): gap 40 0.694, 150 0.696, 220 0.697
# (302 better, 45 worse), 300 0.696; drop 0 / 40 / 90 equal at 220, 90 fewest worse.
KZ_LAM_GAP = 220
KZ_LAM_DROP = 90
# the lam glyphs ٰ sits on (the ligatures لی / لن with the lam first; never the name of Allah or لٱ)
KZ_LAM = ['u0644', 'uFEDE', 'uFEDF', 'uFEE0', 'uni06440649.liga.medi.fina', 'uni06440646.liga.medi.fina']
# The final ع / غ joined to the letter before it: the print draws the SMALL closed head of the medial letter on the line and the
# tail from it (بِمَوٰقِعِ 56:75, لَوَاقِعٌ, دَافِعٍ, جَمِیْعٌ, یَسْمَعُ, تَنْفَعُ; the user, 1 Nov 2026: "the final ayn after qaf is the small
# connected medial/final ayn shape"); the font's final ع has the big open head of the initial letter. The medial glyph + the tail
# of print_tail (TAIL_Y, TAIL_SLOPE, TAIL_TIP) -> uFECA.c / uFECE.c, put in by 'calt' for every joined final ع / غ (measured: 493
# of 530 words, forms.py --kind ayn). AYN_CUT_X: the joining stroke to the next letter goes left of this.
AYN_CLOSED = {'uFECA': 'uFECC', 'uFECE': 'uFED0'}
AYN_CUT_X = 230
# The head's mouth (the notch between its upper arc and the stroke on the line, open to the left) stays open as printed (the owner,
# 2 Nov 2026, 23:71 اتَّبَعَ: "Fix the Ayn. It's not clear"): the tail leaves the head from UNDER the mouth, its top edge from
# AYN_TAIL_L to AYN_TAIL_R; until 2 Nov it left from (60, 390), inside the mouth, and filled it, so the letter read as a solid
# blob (like م). AYN_MOUTH: a wedge cut out of the head to open the mouth further (its points, units), None = as drawn. The tail
# is the print's thin stroke (its top edge 85 units, was 315). 530 words (printcmp, likeness): 0.673 as on 1 Nov, mouth kept open
# 0.674, + wedge + tail 230 wide 0.680, 130 wide 0.684-0.685, 85 wide 0.687-0.688 (209 better, 7 worse).
AYN_TAIL_L = (170, 150)
AYN_TAIL_R = (230, 90)
AYN_MOUTH = [(-200, 250), (-200, 400), (450, 330)]
# The final م of the print stands on a straight stem down where it has no kasra under it, in many words (عَظِیْمٌ 56:76, لَقَسَمٌ,
# اُقْسِمُ, ثُمَّ; but وَّكُنْتُمْ, عَلَیْهِمْ, اِنَّهُمْ keep the slanting tail): uFEE2.v, its tail replaced by a stem from the loop's left
# side to MEEM_Y. Not a rule: drawn by the reader (feature ss02) where print_forms_taj13.tsv lists it (forms.py --kind meem).
MEEM_Y = -620.0
MEEM_X = 480   # units: the loop's left wall (its tail leaves it left of here, under the line)
# The madd over an alif / standing alif (U+0653: اُولٰٓىِٕكَ, وَالشُّهَدَآءُ, 57:19; the owner, 1 Nov 2026: "the madd sign should be longer")
# is about as long as the alif under it is tall in the print, about 2.1 times ours (side by side at one scale: وَالشُّهَدَآءُ 100 px against our 40, اُولٰٓىِٕكَ 70 against 30): MADD_X times as wide about its anchor, as high as it is.
# The small high madda U+06E4 (فِیْۤ over ی, بِاٰیٰتِنَاۤ over ا) is the print's length already (70 px against our 65) and stays.
MADD_X = 2.1
# The isolated / final unjoined ع / غ (مَتَاعُ 57:20, after an alif; the owner: "sits too high"): the print's head is smaller and
# lower; the head (above AYN_HEAD_Y) drawn AYN_HEAD times its height and width about its foot, the tail as before.
AYN_HEAD = 0.72
AYN_HEAD_Y = 300
# The ruku mark (ع over the ayah number at a ruku end, ع with the ruku's numbers in the margin) is the print's whole ع: head
# and round bowl (the owner, 2 Nov 2026: "The 3yn on the sides where the ruku marks are is not full ... Make it exactly like
# PDF"). The in-text fixes above (print_tail's thin tail for CUT_GLYPHS, small_head) change the isolated u0639 that the marks
# used, so the font's ع is copied as RUKU_AYN before any change and reached by feature RUKU_FEATURE, which only the reader's
# ruku marks turn on (styles.css .mlabel.ruku .ra, .w.end.rk::after). Words never get it: the in-text ع stays as patched.
RUKU_AYN = 'u0639.ruku'
RUKU_FEATURE = 'ss03'
# The initial / medial kaf of the print (كَرِیْمٌ 57:18, الْكُفَّارَ, یَكُوْنُ 57:20; the owner, 1 Nov 2026: "Notice the different Kaf"): a
# long flat base on the line and one straight arm rising from its left end up to the right, nearly as tall as an alif (وَكَذَّبُوْا);
# the font's goes up in a zigzag first, then its arm (and its ک is the same drawing). Drawn here in the glyph's own advance (no row
# moves): KAF_TOP the arm's tip, KAF_LEAN its slant, KAF_BASE the base's thickness (units). The final kaf (ك with the small
# mark) is the print's and stays.
KAF_PRINT = ['uFEDB', 'uFEDC', 'uFCC9']
KAF_TOP = 0     # OFF (1 Nov 2026): drawn at 1250 (KAF_LEAN 0.62, KAF_BASE 150) the 8,102 initial / medial kaf words were LESS like the
#                 print (likeness 0.582 -> 0.546, 4,371 worse, 723 better; thicker / lower variants the same on 30 pages): the shape is the
#                 print's on the owner's three words but a straight-stroke drawing is not the calligrapher's kaf. Set 1250 to draw it.
KAF_LEAN = 0.62  # x per unit of rise: the print's arm stands at about 58 deg
KAF_BASE = 150
TOOTH_NOON = ['uFC6D', 'uFC73', 'uFC94']   # beh / teh / yeh + noon, final ligatures
NOON_FINAL = ['uFEE6']


def add_long_kz(font, E):
    """u0670.long: ٰ drawn E units further down (stretched about its top, the stroke keeps its width), the same anchors."""
    from fontTools.ttLib.tables import otTables as ot
    import copy
    glyf = font['glyf']; gs = font.getGlyphSet()
    from fontTools.pens.boundsPen import BoundsPen
    bp = BoundsPen(gs); gs['u0670'].draw(bp); x0, y0, x1, y1 = bp.bounds
    k = (y1 - y0 + E) / (y1 - y0)
    pen = TTGlyphPen(gs)
    gs['u0670'].draw(TransformPen(pen, (1, 0, 0, k, 0, y1 * (1 - k))))
    new = 'u0670.long'
    font.setGlyphOrder(font.getGlyphOrder() + [new])
    glyf[new] = pen.glyph(); font['hmtx'][new] = font['hmtx']['u0670']
    gdef = font['GDEF'].table
    gdef.GlyphClassDef.classDefs[new] = 3
    if gdef.MarkAttachClassDef and 'u0670' in gdef.MarkAttachClassDef.classDefs:
        gdef.MarkAttachClassDef.classDefs[new] = gdef.MarkAttachClassDef.classDefs['u0670']
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            nm = type(t).__name__
            if nm in ('MarkBasePos', 'MarkLigPos') and 'u0670' in t.MarkCoverage.glyphs:
                t.MarkCoverage.glyphs.append(new)
                t.MarkArray.MarkRecord.append(copy.deepcopy(t.MarkArray.MarkRecord[t.MarkCoverage.glyphs.index('u0670')]))
                t.MarkArray.MarkCount = len(t.MarkArray.MarkRecord)
            if nm == 'MarkMarkPos':
                if 'u0670' in t.Mark1Coverage.glyphs:
                    t.Mark1Coverage.glyphs.append(new)
                    t.Mark1Array.MarkRecord.append(copy.deepcopy(t.Mark1Array.MarkRecord[t.Mark1Coverage.glyphs.index('u0670')]))
                    t.Mark1Array.MarkCount = len(t.Mark1Array.MarkRecord)
                if 'u0670' in t.Mark2Coverage.glyphs:
                    t.Mark2Coverage.glyphs.append(new)
                    t.Mark2Array.Mark2Record.append(copy.deepcopy(t.Mark2Array.Mark2Record[t.Mark2Coverage.glyphs.index('u0670')]))
                    t.Mark2Array.MarkCount = len(t.Mark2Array.Mark2Record)
    # GSUB: u0670 -> u0670.long after a tooth + ن ligature, or on a tooth before a final ن
    calt_swap(font, {'u0670': new}, [([TOOTH_NOON], ['u0670'], []), ([TOOTH], ['u0670'], [NOON_FINAL])])


# ٰ after a shadda with the madd ۤ / ٓ over it (حَتّٰۤی 23:64, 23:77, 23:99, 23:110: the owner, 2 Nov 2026, "They should look exactly like
# how it is in the PDF"): the print stands the alif BESIDE the shadda, left of it, its foot near the shadda's foot, and puts the madd
# on the alif's top, so the stack is no taller than shadda + alif + madd side by side; the font stacked shadda, alif and madd one
# over the other (a tower over the row). u0670.side: ٰ moved KZ_SIDE units (x, y), the madd's anchor on it moved with it, put in
# by 'calt' only between a shadda and a madd. Without the madd the print keeps ٰ over the shadda (حَتّٰی 23:25, جَنّٰتٍ, الظّٰلِمِیْنَ,
# اللّٰهُ), as the font does.
# Measured on the 58 such words (printcmp, likeness): stacked 0.654, beside at (-160, -330) 0.655, (-230, -330) 0.657, (-280, -380)
# 0.660, (-330, -380) 0.661, (-380, -420) 0.662, (-330, -450) 0.663 (17 better, 3 worse); by eye the print's on 23:64 / 23:77.
KZ_SIDE = (-330, -450)


def add_kz_side(font, dx, dy):
    """u0670.side: ٰ moved (dx, dy), its own mark-to-mark anchors (where the madd sits) moved with it; used after u0651 before a madd"""
    import copy
    glyf = font['glyf']; gs = font.getGlyphSet()
    new = 'u0670.side'
    pen = TTGlyphPen(gs)
    gs['u0670'].draw(TransformPen(pen, (1, 0, 0, 1, dx, dy)))
    font.setGlyphOrder(font.getGlyphOrder() + [new])
    glyf[new] = pen.glyph(); glyf[new].recalcBounds(glyf)
    font['hmtx'][new] = (font['hmtx']['u0670'][0], glyf[new].xMin)
    gdef = font['GDEF'].table
    gdef.GlyphClassDef.classDefs[new] = 3
    if gdef.MarkAttachClassDef and 'u0670' in gdef.MarkAttachClassDef.classDefs:
        gdef.MarkAttachClassDef.classDefs[new] = gdef.MarkAttachClassDef.classDefs['u0670']
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            nm = type(t).__name__
            if nm in ('MarkBasePos', 'MarkLigPos') and 'u0670' in t.MarkCoverage.glyphs:
                r = copy.deepcopy(t.MarkArray.MarkRecord[t.MarkCoverage.glyphs.index('u0670')])
                r.MarkAnchor.XCoordinate -= dx; r.MarkAnchor.YCoordinate -= dy
                t.MarkCoverage.glyphs.append(new); t.MarkArray.MarkRecord.append(r); t.MarkArray.MarkCount = len(t.MarkArray.MarkRecord)
            if nm == 'MarkMarkPos':
                if 'u0670' in t.Mark1Coverage.glyphs:
                    # attached to the shadda by the same anchor (the outline itself is moved)
                    t.Mark1Coverage.glyphs.append(new)
                    t.Mark1Array.MarkRecord.append(copy.deepcopy(t.Mark1Array.MarkRecord[t.Mark1Coverage.glyphs.index('u0670')]))
                    t.Mark1Array.MarkCount = len(t.Mark1Array.MarkRecord)
                if 'u0670' in t.Mark2Coverage.glyphs:
                    r = copy.deepcopy(t.Mark2Array.Mark2Record[t.Mark2Coverage.glyphs.index('u0670')])
                    for a in r.Mark2Anchor:
                        if a is not None:
                            a.Format = 1; a.XCoordinate += dx; a.YCoordinate += dy
                    t.Mark2Coverage.glyphs.append(new); t.Mark2Array.Mark2Record.append(r); t.Mark2Array.MarkCount = len(t.Mark2Array.Mark2Record)
    calt_swap(font, {'u0670': new}, [([['u0651']], ['u0670'], [['u06E4', 'u0653']])])
    return new


def lam_kz(font, gap, drop):
    """ٰ on a lam moved beside the shaft (its anchor on each lam glyph): the stroke's right edge `gap` units left of the shaft,
    its top `drop` units under the shaft's top. ٰ has a mark class of its own (u0670 / u0670.long), so no other mark moves."""
    import pathops
    from fontTools.pens.boundsPen import BoundsPen
    gs = font.getGlyphSet()
    mb = BoundsPen(gs); gs['u0670'].draw(mb); mx0, my0, mx1, my1 = mb.bounds
    done = []
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            nm = type(t).__name__
            if nm not in ('MarkBasePos', 'MarkLigPos') or 'u0670' not in t.MarkCoverage.glyphs:
                continue
            rec = t.MarkArray.MarkRecord[t.MarkCoverage.glyphs.index('u0670')]
            cls, ma = rec.Class, rec.MarkAnchor
            bases = t.BaseCoverage.glyphs if nm == 'MarkBasePos' else t.LigatureCoverage.glyphs
            for g in KZ_LAM:
                if g not in bases:
                    continue
                path = pathops.Path(); gs[g].draw(path.getPen())
                bb = BoundsPen(gs); gs[g].draw(bb); top = bb.bounds[3]
                y = top - 120
                xs = [x for x in range(-400, 3000, 4) if path.contains((x, y))]
                # the shaft: the rightmost run of ink this high (in لی / لن the lam is first, on the right; only it is this tall)
                runs = []
                for x in xs:
                    if runs and x - runs[-1][1] <= 4:
                        runs[-1][1] = x
                    else:
                        runs.append([x, x])
                if not runs:
                    continue
                left = runs[-1][0]
                ax = round(left - gap - (mx1 - ma.XCoordinate)); ay = round(top - drop - (my1 - ma.YCoordinate))
                if nm == 'MarkBasePos':
                    anchors = [t.BaseArray.BaseRecord[bases.index(g)].BaseAnchor[cls]]
                else:
                    anchors = [t.LigatureArray.LigatureAttach[bases.index(g)].ComponentRecord[0].LigatureAnchor[cls]]
                for a in anchors:
                    if a is None:
                        continue
                    a.Format = 1; a.XCoordinate = ax; a.YCoordinate = ay
                    done.append(g)
    return done


def tail_path(L, R, yt, slope, tipw):
    """a tapered stroke from the edge L-R (L its left end) down to depth yt, leaning `slope` x per unit of drop"""
    import pathops
    w0 = R[0] - L[0]; drop = (L[1] + R[1]) / 2 - yt; cx = (L[0] + R[0]) / 2
    tip = (cx - slope * -drop, yt) if False else (cx + slope * drop, yt)
    hw = w0 * tipw / 2
    t = pathops.Path(); tp = t.getPen()
    tp.moveTo(L)
    tp.qCurveTo((L[0] + slope * drop * 0.55 - w0 * 0.05, (L[1] + yt) / 2), (tip[0] - hw, yt))
    tp.lineTo((tip[0] + hw, yt))
    tp.qCurveTo((R[0] + slope * drop * 0.45 + w0 * 0.15, (R[1] + yt) / 2), R)
    tp.closePath()
    return t


def box_path(x0, y0, x1, y1):
    import pathops
    b = pathops.Path(); p = b.getPen()
    p.moveTo((x0, y0)); p.lineTo((x1, y0)); p.lineTo((x1, y1)); p.lineTo((x0, y1)); p.closePath()
    return b


def set_outline(font, g, path):
    from fontTools.pens.cu2quPen import Cu2QuPen
    gs = font.getGlyphSet(); pen = TTGlyphPen(gs)
    path.draw(Cu2QuPen(pen, 1.0, reverse_direction=False))
    font['glyf'][g] = pen.glyph(); font['glyf'][g].recalcBounds(font['glyf'])
    font['hmtx'][g] = (font['hmtx'][g][0], font['glyf'][g].xMin)


def outline(font, g):
    import pathops
    p = pathops.Path(); font.getGlyphSet()[g].draw(p.getPen()); return p


def drop_exit(font, g):
    """a final form: no exit anchor (nothing joins after it)"""
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            if type(t).__name__ == 'CursivePos' and g in t.Coverage.glyphs:
                t.EntryExitRecord[t.Coverage.glyphs.index(g)].ExitAnchor = None


def below_marks_at(font, g, x, y):
    """the marks under glyph g (kasra, kasratan) attached at (x, at least y)"""
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            if type(t).__name__ == 'MarkBasePos' and g in t.BaseCoverage.glyphs:
                for a in t.BaseArray.BaseRecord[t.BaseCoverage.glyphs.index(g)].BaseAnchor:
                    if a is not None and a.YCoordinate < 0:
                        a.XCoordinate = round(x); a.YCoordinate = round(max(a.YCoordinate, y))


def add_feature(font, tag, lookup_index):
    """a GSUB feature `tag` with one lookup, in every script / language system (the reader turns it on per word)"""
    from fontTools.ttLib.tables import otTables as ot
    gsub = font['GSUB'].table
    fr = ot.FeatureRecord(); fr.FeatureTag = tag; fr.Feature = ot.Feature()
    fr.Feature.LookupListIndex = [lookup_index]; fr.Feature.LookupCount = 1; fr.Feature.FeatureParams = None
    gsub.FeatureList.FeatureRecord.append(fr); gsub.FeatureList.FeatureCount = len(gsub.FeatureList.FeatureRecord)
    fi = len(gsub.FeatureList.FeatureRecord) - 1
    for sr in gsub.ScriptList.ScriptRecord:
        for ls in [sr.Script.DefaultLangSys] + [r.LangSys for r in sr.Script.LangSysRecord]:
            if ls is not None:
                ls.FeatureIndex.append(fi); ls.FeatureCount = len(ls.FeatureIndex)


def single_lookup(font, mapping):
    from fontTools.ttLib.tables import otTables as ot
    L = font['GSUB'].table.LookupList
    lk = ot.Lookup(); lk.LookupType = 1; lk.LookupFlag = 0
    ss = ot.SingleSubst(); ss.mapping = dict(mapping); lk.SubTable = [ss]; lk.SubTableCount = 1
    L.Lookup.append(lk); L.LookupCount = len(L.Lookup)
    return len(L.Lookup) - 1


def add_closed_ayn(font):
    """uFECA.c / uFECE.c: the medial ع / غ (small closed head on the line) with the print's tail instead of the join onwards"""
    import pathops
    made = {}
    for fin, med in AYN_CLOSED.items():
        if med not in font.getGlyphOrder():
            continue
        new = fin + '.c'
        clone_glyph(font, med, new, lambda x: x)
        src = outline(font, med)
        cut = min(AYN_CUT_X, AYN_TAIL_L[0])
        keep = pathops.op(src, box_path(cut, -2000, 4000, 4000), pathops.PathOp.INTERSECTION)
        head = pathops.op(src, box_path(-2000, 300, 4000, 4000), pathops.PathOp.INTERSECTION)   # the head's own left side, above the join
        keep = pathops.op(keep, head, pathops.PathOp.UNION)
        if AYN_MOUTH:
            keep = pathops.op(keep, poly(AYN_MOUTH), pathops.PathOp.DIFFERENCE)
        # the tail leaves the head's bottom-left, under the mouth, from the stroke on the line down
        keep = pathops.op(keep, tail_path(AYN_TAIL_L, AYN_TAIL_R, TAIL_Y, TAIL_SLOPE, TAIL_TIP), pathops.PathOp.UNION)
        set_outline(font, new, keep); drop_exit(font, new)
        # the marks under it stay where the medial letter has them: under the head, right of the tail (دَافِعٍ, بِمَوٰقِعِ)
        made[fin] = new
    return made


def add_meem_stem(font):
    """uFEE2.v: the final م with its tail replaced by a straight stem down from the loop's left wall (the print's, where listed)"""
    import pathops
    fin = 'uFEE2'; new = fin + '.v'
    clone_glyph(font, fin, new, lambda x: x)
    src = outline(font, fin)
    keep = pathops.op(src, box_path(-2000, -2000, MEEM_X, 60), pathops.PathOp.DIFFERENCE)
    # the stem: the wall's width at the line, nearly upright (the print leans it a little to the left)
    L = (MEEM_X + 5, 90); R = (MEEM_X + 125, 90)
    keep = pathops.op(keep, tail_path(L, R, MEEM_Y, -0.06, 0.55), pathops.PathOp.UNION)
    set_outline(font, new, keep)
    below_marks_at(font, new, MEEM_X + 300, -300)
    return {fin: new}


def scale_mark_x(font, g, k):
    """mark g drawn k times as wide about its middle"""
    if g not in font['glyf'].keys():
        return
    gl = font['glyf'][g]; gl.recalcBounds(font['glyf'])
    cx = (gl.xMin + gl.xMax) / 2  # about its middle (ٓ hangs on ٰ / an alif by mark-to-mark: no mark-to-base anchor)
    gs = font.getGlyphSet(); pen = TTGlyphPen(gs)
    gs[g].draw(TransformPen(pen, (k, 0, 0, 1, cx * (1 - k), 0)))
    font['glyf'][g] = pen.glyph(); font['glyf'][g].recalcBounds(font['glyf'])
    font['hmtx'][g] = (font['hmtx'][g][0], font['glyf'][g].xMin)


def madd_in(font, g, k, y0=1300):
    """a precomposed letter with the madd drawn in it (آ u0622 and its final form): the contours wholly above y0 (the madd) drawn
    k times as wide about their middle"""
    from fontTools.pens.recordingPen import RecordingPen
    from fontTools.pens.boundsPen import BoundsPen
    if g not in font['glyf'].keys():
        return
    gs = font.getGlyphSet(); rp = RecordingPen(); gs[g].draw(rp)
    conts, cur = [], []
    for op, args in rp.value:
        cur.append((op, args))
        if op in ('closePath', 'endPath'):
            conts.append(cur); cur = []
    pen = TTGlyphPen(gs)
    for c in conts:
        bp = BoundsPen(gs)
        for op, args in c:
            getattr(bp, op)(*args)
        x0, ya, x1, yb = bp.bounds
        t = TransformPen(pen, (k, 0, 0, 1, (x0 + x1) / 2 * (1 - k), 0)) if ya > y0 else pen
        for op, args in c:
            getattr(t, op)(*args)
    font['glyf'][g] = pen.glyph(); font['glyf'][g].recalcBounds(font['glyf'])
    font['hmtx'][g] = (font['hmtx'][g][0], font['glyf'][g].xMin)


def small_head(font, g, k, y0):
    """the part of glyph g above y0 (the head of an unjoined ع / غ, with the غ dot) drawn k times as big about its foot"""
    glyf = font['glyf']; gl = glyf[g]
    coords = gl.getCoordinates(glyf)[0]
    xs = [x for x, y in coords if y > y0]
    if not xs:
        return
    cx = (min(xs) + max(xs)) / 2
    for i, (x, y) in enumerate(coords):
        if y > y0:
            coords[i] = (cx + (x - cx) * k, y0 + (y - y0) * k)
    gl.recalcBounds(glyf)
    font['hmtx'][g] = (font['hmtx'][g][0], gl.xMin)
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            if type(t).__name__ == 'MarkBasePos' and g in t.BaseCoverage.glyphs:
                for a in t.BaseArray.BaseRecord[t.BaseCoverage.glyphs.index(g)].BaseAnchor:
                    if a is not None and a.YCoordinate > y0:
                        a.YCoordinate = round(y0 + (a.YCoordinate - y0) * k)


def poly(pts):
    import pathops
    p = pathops.Path(); pen = p.getPen(); pen.moveTo(pts[0])
    for q in pts[1:]:
        pen.lineTo(q)
    pen.closePath(); return p


def print_kaf(font, g):
    """the print's initial / medial kaf drawn in g's advance: a flat base and a straight arm from its left end to the upper right"""
    import pathops
    if g not in font['glyf'].keys():
        return
    adv = font['hmtx'][g][0]
    b = KAF_BASE
    # the base: from the join on the left to the right end; an initial kaf ends in the pen's thick square start, a medial one
    # runs on into the join from the letter before (its entry at the right end, on the line)
    medial = g != 'uFEDB'
    base = poly([(-20, 0), (adv + (10 if medial else 0), 0), (adv + (10 if medial else 0), b), (110, b + 20), (-20, b)])
    if not medial:
        base = pathops.op(base, poly([(adv - 150, 0), (adv, -10), (adv + 10, b + 90), (adv - 140, b + 60)]), pathops.PathOp.UNION)
    # the arm: from the base's left end up to the right as one tapered stroke (tail_path, drawn upwards: x per unit of rise)
    top = tail_path((-10, b - 10), (200, b - 10), KAF_TOP, -KAF_LEAN, 0.35)
    out = pathops.op(base, top, pathops.PathOp.UNION)
    set_outline(font, g, out)


def calt_swap(font, mapping, rules, flag=0):
    """A single substitution (mapping) used by a chained-context lookup run last in every 'calt' feature; rules are
    (backtrack coverages, input glyphs, lookahead coverages), each coverage a glyph list."""
    from fontTools.ttLib.tables import otTables as ot
    gsub = font['GSUB'].table; L = gsub.LookupList
    single = ot.Lookup(); single.LookupType = 1; single.LookupFlag = 0
    ss = ot.SingleSubst(); ss.mapping = dict(mapping); single.SubTable = [ss]; single.SubTableCount = 1
    L.Lookup.append(single); si = len(L.Lookup) - 1
    def cov(gl):
        c = ot.Coverage(); c.glyphs = sorted((g for g in gl if g in font.getGlyphOrder()), key=font.getGlyphID); return c
    def rule(back, inp, ahead):
        r = ot.ChainContextSubst(); r.Format = 3
        r.BacktrackCoverage = [cov(b) for b in back]; r.BacktrackGlyphCount = len(back)
        r.InputCoverage = [cov(inp)]; r.InputGlyphCount = 1
        r.LookAheadCoverage = [cov(a) for a in ahead]; r.LookAheadGlyphCount = len(ahead)
        rec = ot.SubstLookupRecord(); rec.SequenceIndex = 0; rec.LookupListIndex = si
        r.SubstLookupRecord = [rec]; r.SubstCount = 1
        return r
    chain = ot.Lookup(); chain.LookupType = 6; chain.LookupFlag = flag  # 8: marks skipped (فِے: the kasra between)
    chain.SubTable = [rule(*r) for r in rules]; chain.SubTableCount = len(chain.SubTable)
    L.Lookup.append(chain); ci = len(L.Lookup) - 1
    L.LookupCount = len(L.Lookup)
    n = 0
    for fr in gsub.FeatureList.FeatureRecord:
        if fr.FeatureTag == 'calt':
            fr.Feature.LookupListIndex.append(ci); fr.Feature.LookupCount = len(fr.Feature.LookupListIndex); n += 1
    assert n, 'no calt feature'


def clip_below(font, g, c):
    """Cut glyph g flat at y = c: the ink below the line goes, the outline is closed along it (quadratic curves split exactly)."""
    from fontTools.pens.recordingPen import RecordingPen
    from fontTools.pens.pointPen import SegmentToPointPen
    gs = font.getGlyphSet(); rp = RecordingPen(); gs[g].draw(rp)
    contours, cur, start = [], [], None
    for op, args in rp.value:
        if op == 'moveTo':
            cur = []; start = p = args[0]
        elif op == 'lineTo':
            cur.append(('l', p, args[0])); p = args[0]
        elif op == 'qCurveTo':
            pts = list(args)
            if pts[-1] is None:          # an all-off-curve contour
                pts = pts[:-1]; mid = ((pts[-1][0] + pts[0][0]) / 2, (pts[-1][1] + pts[0][1]) / 2); start = p = mid; pts = pts + [mid]
            for i, q in enumerate(pts[:-1]):
                e = pts[-1] if i == len(pts) - 2 else ((q[0] + pts[i + 1][0]) / 2, (q[1] + pts[i + 1][1]) / 2)
                cur.append(('q', p, q, e)); p = e
        elif op == 'curveTo':
            raise ValueError('cubic in a TrueType glyph')
        elif op in ('closePath', 'endPath'):
            if cur and (cur[-1][-1] != start):
                cur.append(('l', cur[-1][-1], start))
            if cur:
                contours.append(cur)
            cur = []
    def lerp(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    def split(seg):
        """the segment's pieces with the side each lies on (True = kept, y >= c)"""
        if seg[0] == 'l':
            _, a, b = seg; ts = []
            if (a[1] - c) * (b[1] - c) < 0:
                ts = [(c - a[1]) / (b[1] - a[1])]
            pts = [a] + [lerp(a, b, t) for t in ts] + [b]
            return [(('l', pts[i], pts[i + 1]), (pts[i][1] + pts[i + 1][1]) / 2 >= c) for i in range(len(pts) - 1)]
        _, a, q, b = seg
        A = a[1] - 2 * q[1] + b[1]; B = 2 * (q[1] - a[1]); C = a[1] - c
        if abs(A) < 1e-9:
            ts = [-C / B] if abs(B) > 1e-9 else []
        else:
            d = B * B - 4 * A * C
            ts = [] if d < 0 else [(-B - d ** .5) / (2 * A), (-B + d ** .5) / (2 * A)]
        ts = sorted(t for t in ts if 1e-6 < t < 1 - 1e-6)
        out, t0, seg_ = [], 0.0, (a, q, b)
        for t in ts + [1.0]:
            # the piece between t0 and t of the curve, re-parameterised
            u = (t - t0) / (1 - t0) if t0 < 1 else 1
            a_, q_, b_ = seg_
            m1 = lerp(a_, q_, u); m2 = lerp(q_, b_, u); e = lerp(m1, m2, u)
            if t < 1.0:
                e = (e[0], c)
            piece = ('q', a_, m1, e)
            mid = lerp(lerp(a_, m1, .5), lerp(m1, e, .5), .5)
            out.append((piece, mid[1] >= c))
            seg_ = (e, m2, b_); t0 = t
        return out
    pen = TTGlyphPen(gs); n = 0
    for cont in contours:
        pieces = [pc for seg in cont for pc in split(seg)]
        kept = [pc for pc, k in pieces if k]
        if not kept:
            continue
        if all(k for _, k in pieces):
            path = [pc for pc, _ in pieces]
        else:
            # start at a piece that follows a dropped one, join each gap along the line
            i0 = next(i for i, (_, k) in enumerate(pieces) if k and not pieces[i - 1][1])
            order = pieces[i0:] + pieces[:i0]; path = []
            for pc, k in order:
                if not k:
                    continue
                if path and path[-1][-1] != pc[1]:
                    path.append(('l', path[-1][-1], pc[1]))
                path.append(pc)
            if path[-1][-1] != path[0][1]:
                path.append(('l', path[-1][-1], path[0][1]))
        r = lambda p: (round(p[0]), round(p[1]))
        pen.moveTo(r(path[0][1]))
        for pc in path:
            if pc[0] == 'l':
                if r(pc[2]) != r(pc[1]):
                    pen.lineTo(r(pc[2]))
            else:
                pen.qCurveTo(r(pc[2]), r(pc[3]))
        pen.closePath(); n += 1
    gl = pen.glyph(); font['glyf'][g] = gl
    return n


def squeeze_x(font, g, x0, r):
    """glyph g with everything right of x0 drawn r times as wide (in place; its advance and anchors left of x0 unchanged)"""
    glyf = font['glyf']; gl = glyf[g]
    coords = gl.getCoordinates(glyf)[0]
    for i, (x, y) in enumerate(coords):
        if x > x0:
            coords[i] = (x0 + (x - x0) * r, y)
    gl.recalcBounds(glyf)
    adv, lsb = font['hmtx'][g]
    if adv > x0:
        font['hmtx'][g] = (round(x0 + (adv - x0) * r), lsb)


def clone_glyph(font, src, new, fx):
    """new = src with its x coordinates mapped by fx: outline, advance, GDEF class, mark-base and cursive anchors"""
    import copy
    glyf = font['glyf']; gs = font.getGlyphSet()
    from fontTools.pens.transformPen import TransformPen  # noqa: F401
    font.setGlyphOrder(font.getGlyphOrder() + [new])
    glyf[new] = copy.deepcopy(glyf[src]); gl = glyf[new]
    if gl.numberOfContours > 0:
        coords = gl.getCoordinates(glyf)[0]
        for i, (x, y) in enumerate(coords):
            coords[i] = (fx(x), y)
        gl.recalcBounds(glyf)
    adv, lsb = font['hmtx'][src]; font['hmtx'][new] = (round(fx(adv)), lsb)
    gdef = font['GDEF'].table; gdef.GlyphClassDef.classDefs[new] = gdef.GlyphClassDef.classDefs.get(src, 1)
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            nm = type(t).__name__
            if nm == 'MarkBasePos' and src in t.BaseCoverage.glyphs:
                rec = copy.deepcopy(t.BaseArray.BaseRecord[t.BaseCoverage.glyphs.index(src)])
                for a in rec.BaseAnchor:
                    if a is not None:
                        a.XCoordinate = round(fx(a.XCoordinate))
                t.BaseCoverage.glyphs.append(new); t.BaseArray.BaseRecord.append(rec); t.BaseArray.BaseCount += 1
            if nm == 'CursivePos' and src in t.Coverage.glyphs:
                rec = copy.deepcopy(t.EntryExitRecord[t.Coverage.glyphs.index(src)])
                for a in (rec.EntryAnchor, rec.ExitAnchor):
                    if a is not None:
                        a.XCoordinate = round(fx(a.XCoordinate))
                t.Coverage.glyphs.append(new); t.EntryExitRecord.append(rec); t.EntryExitCount += 1


def add_short_joined_ye(font, r):
    """The print's ے joined to its letter curls back short under it (فِے 54:47, رَبِّے, لَفِے); the font's runs on under three
    letters. The letter + ے ligatures (except سے / شے) are shortened in place (they only appear where the reader draws ے after
    those letters); u06D2.fina, which ل / س / ش share and keep long, gets a short twin used after the other letters."""
    for g in list(font.getGlyphOrder()):
        if '06D2.fina.liga' in g and not any(('uni' + c) in g for c in YE_LONG_LIGA):
            squeeze_x(font, g, YE_LIGA_HOOK, r)
    clone_glyph(font, 'u06D2.fina', 'u06D2.fina.short', lambda x: x if x <= YE_FINA_JOIN else YE_FINA_JOIN + (x - YE_FINA_JOIN) * r)
    calt_swap(font, {'u06D2.fina': 'u06D2.fina.short'}, [([YE_SHORT_AFTER], ['u06D2.fina'], []),
                                                         ([['u0640']], ['u06D2.fina'], [])], flag=8)


def print_tail(font, g, yt):
    """The print's final ج ح خ ع غ (the user, 1 Nov 2026: "cut more and moved down ... copy that exactly"): the head and the stroke
    that leaves it going down-left are kept, the bowl below TAIL_CUT goes, and the stroke runs on at its own slope as one tapered
    tail to yt (measured on the print: about 63 deg, 20 px under the join at 676 px). Small contours (the ج dot) stay. Marks
    below move beside the tail."""
    import pathops
    from fontTools.pens.cu2quPen import Cu2QuPen
    gs = font.getGlyphSet()
    src = pathops.Path(); gs[g].draw(src.getPen())
    def run(y):
        xs = [x for x in range(-200, 1500, 4) if src.contains((x, y))]
        if not xs:
            return None
        a = xs[0]; b = a
        for x in xs[1:]:
            if x - b > 4:
                break
            b = x
        return a, b
    hi, lo = run(TAIL_CUT + 200), run(TAIL_CUT)
    if not hi or not lo:
        return False
    slope = ((lo[0] + lo[1]) / 2 - (hi[0] + hi[1]) / 2) / 200.0   # x per unit of drop (negative: to the left)
    w0 = lo[1] - lo[0]; cx = (lo[0] + lo[1]) / 2; drop = TAIL_CUT - yt
    slope = TAIL_SLOPE
    tip = (cx + slope * drop, yt)
    # keep: everything above the cut, plus the small contours wholly below it (the ج dot)
    keep = pathops.Path()
    box = pathops.Path(); bp = box.getPen()
    bp.moveTo((-2000, TAIL_CUT)); bp.lineTo((3000, TAIL_CUT)); bp.lineTo((3000, 3000)); bp.lineTo((-2000, 3000)); bp.closePath()
    keep = pathops.op(src, box, pathops.PathOp.INTERSECTION)
    from fontTools.pens.recordingPen import RecordingPen
    from fontTools.pens.boundsPen import BoundsPen
    rp = RecordingPen(); gs[g].draw(rp)
    cur = []; conts = []
    for op, args in rp.value:
        cur.append((op, args))
        if op in ('closePath', 'endPath'):
            conts.append(cur); cur = []
    for c in conts:
        bp2 = BoundsPen(gs)
        for op, args in c:
            getattr(bp2, op)(*args)
        x0, y0, x1, y1 = bp2.bounds
        if y1 < TAIL_CUT + 60 and (x1 - x0) * (y1 - y0) < 90000:
            dot = pathops.Path(); dp = dot.getPen()
            for op, args in c:
                getattr(dp, op)(*args)
            keep = pathops.op(keep, dot, pathops.PathOp.UNION)
    # the tail: from the stroke's cut (a little above it, to join) to the tip, its edges bowed a little (the print's is concave on the right)
    tail = pathops.Path(); tp = tail.getPen()
    L = (lo[0] + slope * -40, TAIL_CUT + 40); R = (max(lo[1], lo[0] + TAIL_W) + slope * -40, TAIL_CUT + 40)
    w0 = R[0] - L[0]
    hw = w0 * TAIL_TIP / 2
    tp.moveTo(L)
    tp.qCurveTo((L[0] + slope * drop * 0.55 - w0 * 0.05, (TAIL_CUT + yt) / 2), (tip[0] - hw, yt))
    tp.lineTo((tip[0] + hw, yt))
    tp.qCurveTo((R[0] + slope * drop * 0.45 + w0 * 0.15, (TAIL_CUT + yt) / 2), R)
    tp.closePath()
    out = pathops.op(keep, tail, pathops.PathOp.UNION)
    pen = TTGlyphPen(gs)
    out.draw(Cu2QuPen(pen, 1.0, reverse_direction=False))
    font['glyf'][g] = pen.glyph()
    font['glyf'][g].recalcBounds(font['glyf'])
    # the left side bearing must be the new xMin (the tail reaches further left), or renderers shift the outline to the old one
    font['hmtx'][g] = (font['hmtx'][g][0], font['glyf'][g].xMin)
    # marks below (kasra, kasratan): beside the tail, right of it, a little under the join
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            if type(t).__name__ == 'MarkBasePos' and g in t.BaseCoverage.glyphs:
                for a in t.BaseArray.BaseRecord[t.BaseCoverage.glyphs.index(g)].BaseAnchor:
                    if a is not None and a.YCoordinate < 0:
                        a.XCoordinate = round(lo[1] + 330); a.YCoordinate = round(max(a.YCoordinate, yt * 0.45))
    return True


def add_short_ye(font, r):
    """u06D2.short: ے with its return stroke (right of YE_HEAD, under the letters before it) r times as long, the hook and
    the corner as drawn; used when the ے carries a vowel (فَبِاَےِّ: the reader draws ے only where the print does)."""
    import copy
    from fontTools.pens.recordingPen import RecordingPen
    from fontTools.pens.filterPen import FilterPen
    gs = font.getGlyphSet(); glyf = font['glyf']
    fx = lambda x: x if x <= YE_HEAD else YE_HEAD + (x - YE_HEAD) * r
    class Squeeze(FilterPen):
        def _m(self, pts): return [(fx(x), y) for x, y in pts]
        def moveTo(self, p): self._outPen.moveTo(self._m([p])[0])
        def lineTo(self, p): self._outPen.lineTo(self._m([p])[0])
        def qCurveTo(self, *pts): self._outPen.qCurveTo(*([(fx(x), y) for x, y in pts[:-1]] + [pts[-1] and (fx(pts[-1][0]), pts[-1][1])]))
        def curveTo(self, *pts): self._outPen.curveTo(*self._m(pts))
    pen = TTGlyphPen(gs); gs['u06D2'].draw(Squeeze(pen))
    new = 'u06D2.short'
    font.setGlyphOrder(font.getGlyphOrder() + [new])
    glyf[new] = pen.glyph(); adv, lsb = font['hmtx']['u06D2']; font['hmtx'][new] = (round(fx(adv)), lsb)
    gdef = font['GDEF'].table; gdef.GlyphClassDef.classDefs[new] = gdef.GlyphClassDef.classDefs.get('u06D2', 1)
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            if type(t).__name__ == 'MarkBasePos' and 'u06D2' in t.BaseCoverage.glyphs:
                rec = copy.deepcopy(t.BaseArray.BaseRecord[t.BaseCoverage.glyphs.index('u06D2')])
                for a in rec.BaseAnchor:
                    if a is not None:
                        a.XCoordinate = round(fx(a.XCoordinate))
                t.BaseCoverage.glyphs.append(new); t.BaseArray.BaseRecord.append(rec); t.BaseArray.BaseCount += 1
    calt_swap(font, {'u06D2': new}, [([], ['u06D2'], [] if YE_SHORT_ALL else [YE_VOWELS])])
MARKS = ['u064B', 'u064C', 'u064D', 'u064E', 'u064F', 'u0650', 'u0651', 'u0652', 'u06E1', 'u0670']


def anchors(font):
    """mark glyph -> (x, y) of its anchor in the mark-to-base lookup (the point it is attached by)."""
    out = {}
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            if type(t).__name__ == 'MarkBasePos':
                for i, g in enumerate(t.MarkCoverage.glyphs):
                    if g in MARKS and g not in out:
                        a = t.MarkArray.MarkRecord[i].MarkAnchor
                        out[g] = (a.XCoordinate, a.YCoordinate)
    return out


def main(src, dst):
    font = TTFont(src, recalcTimestamp=False)  # the source font's own date: the same input gives the same file (md5 checked on deploy)
    glyf = font['glyf']; gs = font.getGlyphSet()
    clone_glyph(font, 'u0639', RUKU_AYN, lambda x: x)  # the unpatched ع for the ruku marks, before anything below changes it
    an = anchors(font)
    for g in MARKS:
        if g not in glyf.keys() or g not in an:
            continue
        cx, cy = an[g]; s = MARK_SCALE
        r = math.radians(MARK_ROT if g in SLANTED else 0.0)
        a, b, c, d = s * math.cos(r), s * math.sin(r), -s * math.sin(r), s * math.cos(r)
        # about the glyph's own centre for the turn (its anchor stays where the scale puts it)
        bb = gs[g]; pen0 = __import__('fontTools.pens.boundsPen', fromlist=['BoundsPen']).BoundsPen(gs); bb.draw(pen0)
        x0, y0, x1, y1 = pen0.bounds; mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        # p' = R*(p - m) + m, then scale about the anchor: p'' = s*(p' - A) + A
        tx = mx - (math.cos(r) * mx - math.sin(r) * my); ty = my - (math.sin(r) * mx + math.cos(r) * my)
        tx, ty = s * tx + cx * (1 - s), s * ty + cy * (1 - s)
        pen = TTGlyphPen(gs)
        gs[g].draw(TransformPen(pen, (a, b, c, d, tx, ty)))
        glyf[g] = pen.glyph()
    if KAF_WIDEN:
        for g in KAF:
            gl = glyf[g]; adv, lsb = font['hmtx'][g]
            cut = adv * KAF_CUT; d = round(adv * KAF_WIDEN)
            coords = gl.getCoordinates(glyf)[0]
            ymax = max(y for _, y in coords) or 1; mid = adv * 0.5; t = adv * SARKASH
            for i, (x, y) in enumerate(coords):
                if x > cut:
                    x = x + d
                if t and y > ymax * SARKASH_Y and x < mid:
                    x = x - t * (mid - x) / mid * min(1.0, (y - ymax * SARKASH_Y) / (ymax * 0.25))
                coords[i] = (x, y)
            gl.recalcBounds(glyf)
            font['hmtx'][g] = (adv + d, lsb)
            # the anchors on the kaf (marks, the join) right of the cut move with it
            for lk in font['GPOS'].table.LookupList.Lookup:
                for st in lk.SubTable:
                    t = st.ExtSubTable if lk.LookupType == 9 else st
                    nm = type(t).__name__
                    if nm == 'MarkBasePos' and g in t.BaseCoverage.glyphs:
                        for a in t.BaseArray.BaseRecord[t.BaseCoverage.glyphs.index(g)].BaseAnchor:
                            if a is not None and a.XCoordinate > cut:
                                a.XCoordinate += d
                    if nm == 'CursivePos' and g in t.Coverage.glyphs:
                        r = t.EntryExitRecord[t.Coverage.glyphs.index(g)]
                        for a in (r.EntryAnchor, r.ExitAnchor):
                            if a is not None and a.XCoordinate > cut:
                                a.XCoordinate += d
    # mark-to-mark: the anchors ON a scaled mark (where another mark sits) move with it
    for lk in font['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            t = st.ExtSubTable if lk.LookupType == 9 else st
            if type(t).__name__ == 'MarkMarkPos':
                for i, g in enumerate(t.Mark2Coverage.glyphs):
                    if g in MARKS and g in an:
                        cx, cy = an[g]
                        for a in t.Mark2Array.Mark2Record[i].Mark2Anchor:
                            if a is not None:
                                a.XCoordinate = round(cx + (a.XCoordinate - cx) * MARK_SCALE)
                                a.YCoordinate = round(cy + (a.YCoordinate - cy) * MARK_SCALE)
    if KZ_LAM_GAP is not None:
        lam_kz(font, KZ_LAM_GAP, KZ_LAM_DROP)
    if KZ_LONG:
        add_long_kz(font, KZ_LONG)
    if KZ_SIDE:
        add_kz_side(font, *KZ_SIDE)
    if YE_SHORT:
        add_short_ye(font, YE_SHORT)
    if YE_JOINED:
        add_short_joined_ye(font, YE_JOINED)
    if TAIL_Y:
        for g in CUT_GLYPHS:
            if g in font['glyf'].keys():
                print_tail(font, g, TAIL_Y)
        ayn = add_closed_ayn(font)
        if ayn:
            # a rule (every joined final ع / غ): forms.py --kind ayn found the closed head the print's in 493 of 530 words, the
            # open one in 13 (no letter before it keeps the open head: after ج 19 closed / 2 open), 24 unsure. Run last in 'calt'.
            li = single_lookup(font, ayn)
            for fr in font['GSUB'].table.FeatureList.FeatureRecord:
                if fr.FeatureTag == 'calt':
                    fr.Feature.LookupListIndex.append(li); fr.Feature.LookupCount = len(fr.Feature.LookupListIndex)
    if MEEM_Y:
        add_feature(font, 'ss02', single_lookup(font, add_meem_stem(font)))
    if KAF_TOP:
        for g in KAF_PRINT:
            print_kaf(font, g)
    if MADD_X != 1:
        scale_mark_x(font, 'u0653', MADD_X)
        for g in ('u0622', 'uFE82'):
            madd_in(font, g, MADD_X)
    if AYN_HEAD != 1:
        for g in ('u0639', 'u063A'):
            small_head(font, g, AYN_HEAD, AYN_HEAD_Y)
    if CUT_Y:
        for g in CUT_GLYPHS:
            if g in font['glyf'].keys():
                clip_below(font, g, CUT_Y)
    add_feature(font, RUKU_FEATURE, single_lookup(font, {'u0639': RUKU_AYN}))
    font['name'].setName('Indopak Nastaleeq print (patched, GOLDNET Hifz)', 4, 3, 1, 0x409)
    font.save(dst)
    print('patched', dst, 'mark scale', MARK_SCALE)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
