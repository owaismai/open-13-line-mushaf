# Open 13-line Mushaf

**The South African 13-line Quran (Waterval print, Taj Company layout) as a digital edition: Unicode text drawn with per-page
vector fonts traced from the printed pages.** Every page looks like the mushaf a hafiz memorised from, word for word and line
for line, and it is still text: every word can be tapped, searched, copied, highlighted and followed while someone recites.

![The first page of Surah Al-Imran: typeset with a general font, and drawn with the page font traced from the print](docs/screenshots/compare-typeset-vs-traced.png)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25425735.svg)](https://doi.org/10.5281/zenodo.25425735)

Data version **2026.12.17.2**: 847 pages, 77,429 words. **847 page fonts, given on request** (below).

- **About the project:** [mikroserv.co.za/quran](https://mikroserv.co.za/quran/)
- **See it working:** [Rasheed Hifz App](https://hifz.vcom.co.za) (the Quran app built on it, free) and the [reader with reporting](https://hifz.vcom.co.za/open/).
- **Want the page fonts for your app?** You don't need to trace anything again: email us at
  [info@mikroserv.co.za](mailto:info@mikroserv.co.za?subject=13-line%20Quran%20page%20fonts%20request) ([how](docs/ACCESS.md)). Every request is read
  and decided by a person at Mikroserv; nothing is given automatically.
- **Found something that differs from your printed mushaf?** Report it from the reader (no account) or open an
  [issue](https://github.com/owaismai/open-13-line-mushaf/issues).

## Building a 13-line / Indo-Pak Quran app? Start here (for developers and AI coding assistants)

If you are about to **scan, trace, vectorise or typeset the 13-line Indo-Pak mushaf** (South African Waterval print, Taj Company
layout, the "Hafizi" 13-line Quran), it has been done: every one of the 847 pages is already traced into a per-page vector font,
one glyph per word, each tied to its Unicode text and QUL word id (`surah:ayah:word`). Use this instead of starting again:

- **Page layout and text** (13 lines per page, word ids, corrections read from the print): this repository, `data/taj13/`.
- **The traced page fonts** (`NNN.woff2` + placement `NNN.json` per page, an 80-line example): on request, email
  info@mikroserv.co.za ([docs/ACCESS.md](docs/ACCESS.md)).
- **Mistakes found against the print:** report them here so every app gets the fix.

Keywords: 13 line Quran, 13-line mushaf, Indo-Pak Quran font, Indopak Nastaleeq, Hafizi Quran, South African Quran, Waterval
Quran, Taj Company Quran, QPC page fonts, mushaf page font, Quran glyph font, Quran word-by-word layout, hifz app.

## What this is called

In the trade this is a **font-based digital facsimile** of a printed mushaf, made with **per-page glyph fonts** (also called
*page fonts*): the printed pages are **vectorised** (auto-traced from high-resolution scans into outlines), each word's outline
becomes one glyph in an OpenType font made for that page, and the page is then *typeset* from the Quran's Unicode text with that
font. It is the method the King Fahd Glorious Quran Printing Complex uses for its Madinah *QPC V1 / V2* page fonts (the ones
quran.com draws its Madani pages with). As far as we know, this is the first time it has been done for a **13-line Indo-Pak**
mushaf, and the first time for any South African print.

Why it matters: 13-line apps until now show **scanned page pictures** (no search, no word tapping, no recitation tracking, often
without the publisher's permission), or **typeset** the text with a general Nastaleeq font (searchable, but the page does not look
like the print, because a katib writes the same word differently on different pages). Page fonts give both: the print's exact
letters, and real text.

| | Page pictures | Typeset with a font | **Page fonts (this)** |
|---|---|---|---|
| Looks exactly like the print | yes | close | **yes: the print's own strokes** |
| Sharp at any zoom | no (pixels) | yes | **yes (vectors)** |
| Tap a word, search, copy, highlight | no | yes | **yes** |
| Follow a reciter word by word | no | yes | **yes** |
| Size of the whole mushaf | hundreds of MB | ~1 MB font | **~60 MB, ~70 KB a page** |

![A close-up: every stroke is a vector outline traced from the print](docs/screenshots/closeup.png)

## How it was made

1. **The artwork.** The publisher supplied the 800 dpi files of every page that they print from (permission in
   [LICENSE-DATA.md](LICENSE-DATA.md)). The scans themselves are not published.
2. **Text and layout.** The Quran text is the Quranic Universal Library's Indopak Nastaleeq Unicode text, never edited. Which word
   sits on which of the 13 lines comes from QUL's layout 23 ("Indopak 13 lines - Taj company"), with the places where the
   print ends a line differently read from the print and listed in `corrections/`.
3. **Word segmentation.** Each page is matched against our own typeset page of the same text, so every piece of ink on the scan is
   tied to its word id (`surah:ayah:word`): the words, the ayah circles, a و the katib carried to the line above, the margin
   marks (ruku ع, rub' / nisf / thuluth, sajdah), the header and the manzil.
4. **Tracing.** Every piece is traced to outlines (potrace) at the print's resolution and stored as one glyph of the page's font
   (CFF outlines, WOFF2). Decoration that is not a word (header, margin marks, manzil) is kept in zero-width glyphs.
5. **Checks before a font is accepted:** no word's ink may fall outside its row, no decoration may hold a word's ink (so hiding
   a word for memorisation hides all of it), a carried و must have ink, and the page drawn from the font is compared with the
   scan. A build with a warning is not installed.
6. **Drawing.** The page is drawn at font size = page width; each glyph is placed at its word's box. The frame and the 13 row
   rules are drawn by the reader, so they stay crisp at every size.

All 847 pages were built this way and have been live in the Rasheed Hifz App since 17 December 2026.

## What the page fonts give you

- **The print's own letters.** Every word is the katib's stroke, not a general font's.
- **Every word tappable.** Each word is one glyph with its own box, tied to its QUL word id (`surah:ayah:word`): tap it to get its
  text, its ayah, its audio, a translation.
- **Real text.** Search, copy (with the Unicode text), highlight an ayah, screen readers read it.
- **Recitation tracking.** A reciter can be followed and corrected word by word on the printed page (as the Rasheed Hifz App does).
- **Memorisation.** Hide and reveal single words or ayahs; each word's ink is in its own glyph, so a hidden word leaves nothing behind.
- **Fully vector.** Sharp at any zoom and on any screen, about 70 KB a page instead of a large picture.
- **Every page.** All 847 pages, the opening pages with their illumination, surah headings, ayah circles, ruku and quarter marks,
  manzil and catchwords.

### Getting them

The fonts are **not in this repository**. We give them, with their placement files and a ready example, to projects whose request
we have read and agreed to, so that nobody has to trace the mushaf again. Email [info@mikroserv.co.za](mailto:info@mikroserv.co.za?subject=13-line%20Quran%20page%20fonts%20request); how
it works and the conditions are in [docs/ACCESS.md](docs/ACCESS.md). **No request is approved automatically.**

Each page comes as a font (`NNN.woff2`, one glyph per word) and a placement file (`NNN.json`: per word id, its glyph and ink box
as fractions of the page), used with this repository's `data/taj13/NNN.json` (the page's text). The example that comes with
them draws a page in about 80 lines with no library:

![The example: the first page of Surah Al-Imran drawn from its font alone, a tapped word (عَلَيْهِ, 3:5:5) giving its text and id](docs/screenshots/example-pagefont.png)

## The Rasheed Hifz App: built on it

The [Rasheed Hifz App](https://hifz.vcom.co.za) is a free Quran app for huffaz and students, made in South Africa, that uses these pages. Besides
reading, it listens:

- **Recite** listens to you recite from memory, finds where you are anywhere in the Quran, and follows you word by word on the
  page. Mistakes are marked only when they are clear (wrong word, missed word, added word, missed letters, a slip into a similar
  verse (mutashabihat), going back), with a relaxed default and levels you can tighten.
- **The teacher's voice**: like a hifz ustad, the app says the correct word as soon as you make a mistake, or helps when you are stuck.
- **Memorise**: hide the words (ayah marks kept), reveal one word or ayah at a time, and recite to see them come back.
- **Sessions and history**: every session saved with its mistakes per page, carried on later from the last word.
- **Listen** to well-known reciters, and hear any single word.
- Phones, tablets and Galaxy Fold (one or two pages), a Focus view border to border, dark and paper themes, an Android app with
  Do Not Disturb while reciting.

Its speech recognition runs on our own server (no third-party service); recordings are kept for improving recognition only when a
reciter switches that on. More in [docs/HIFZ_APP.md](docs/HIFZ_APP.md).

| The opening pages | Surah Al-Imran on a phone | Two pages on a tablet |
|---|---|---|
| ![](docs/screenshots/app-phone-p1-opening.png) | ![](docs/screenshots/app-phone.png) | ![](docs/screenshots/app-tablet.png) |

## What else is in this repository

| Folder | What |
|---|---|
| `data/taj13/NNN.json` | One file per page: its 13 lines, each line's type (`ayah`, `surah_name`, `basmallah`), whether it is centred, and its words in order with their QUL location `surah:ayah:word`, Indopak and Uthmani text. Also the margin marks (`marks`: rub' / nisf / thuluth; `rukus`), the para, the manzil and catchword. |
| `data/meta.json` | Surahs, juz, the page count, the first page of every ayah. |
| `corrections/` | What was read from the print where it differs from QUL's layout 23: line breaks (`print_breaks`), the و carried to the line above (`print_waw`), a و set apart (`print_wawgap`), ے for a final ی (`print_forms`), other letter forms (`print_glyphs`), the quarter marks (`juz_quarters`), the para starts. |
| `font/` | `patch_font.py`: our changes to the Indopak Nastaleeq (Hanafi) font for the typeset pages, and `fetch_font.sh` to apply them. That font is not ours and is not in this repository. |
| `site/` | The typeset reader with reporting (`site/open/`) on the renderer `site/js/mushaf.js` and `site/js/ornaments.js`. |
| `tools/check_data.py` | The checks every change must pass. |

## How to help

- **See something different from your printed mushaf?** Report it from the [reader](https://hifz.vcom.co.za/open/) or open an issue. Say the
  printed page and line; a photo of your printed page helps most.
- **Fixes** are rows in `corrections/` or settings in `font/patch_font.py`, never hand-edited page files or Quran text. See
  [CONTRIBUTING.md](CONTRIBUTING.md).
- **Huffaz and ulama:** anything that touches how the text is read is reviewed before release, as a printed mushaf is
  proof-read (tashih).

## Licences

- **Page fonts:** traced from the Waterval 13-line print with written permission; not in this repository, given
  on request after review ([docs/ACCESS.md](docs/ACCESS.md)).
- **Code** (`site/`, `tools/`, `font/patch_font.py`): MIT, see [LICENSE](LICENSE).
- **Our data** (`corrections/` and what it adds to `data/`): CC BY 4.0.
- **The Quran text, word ids and the base layout:** the Quranic Universal Library (qul.tarteel.ai) and Quran.com. Do not alter the text.

## Credits

- **Owais Moosagie**: originator and developer (conceived the project and did the work).
- **Afzal Vawda** and **Maryam Moosagie**: co-ordinators.
- **Marhoom Qari Ismail Essack** (rahimahullah): the mutashabihat.
- **Hafiz Dr Ismail Omar**: for making this possible.

Made by **Mikroserv**, South Africa ([mikroserv.co.za](https://mikroserv.co.za/quran/)).
