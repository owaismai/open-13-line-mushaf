# Contributing

Thank you for helping make the 13-line mushaf exact. Three rules come first:

1. **The Quran text is never edited.** Not a letter, not a mark. If you think the text itself is wrong, open an issue; it is checked
   against the source (QUL / Quran.com) and the printed mushaf by qualified people.
2. **Page files in `data/` are never edited by hand.** They are generated. A fix is a row in `corrections/` or a setting in
   `font/patch_font.py`, and the data is exported again.
3. **Every fix names its evidence:** the printed page and line, and a photo or scan of that place.

## Reporting

The easiest way: open the reader (https://hifz.vcom.co.za/open/), tap the place, choose what is wrong, add a photo, send. It needs no
account and is copied to the issues here. Or open an issue with the *Not like the print* form.

Useful words: *harakah* (zabar, zer, pesh), *madd*, *waqf sign* (ط ج ز ص قلے صلے لا), *ruku* (ع in the margin), *rub' / nisf /
thuluth* (the quarter marks of the para), *manzil*, *catchword* (the word under the last line).

## Fixing

| What is wrong | Where the fix goes |
|---|---|
| A line ends on a different word | `corrections/print_breaks_taj13.tsv` (page, line, the word that moves) |
| A و should stand at the end of the line above | `corrections/print_waw_taj13.tsv` |
| A و stands apart inside a line | `corrections/print_wawgap_taj13.tsv` |
| The print writes ے for the final ی | `corrections/print_forms_taj13.tsv` |
| A quarter mark (rub' / nisf / thuluth) is on the wrong line | `corrections/juz_quarters_taj13.tsv` |
| A letter shape is wrong for every word like it | `font/patch_font.py` (a pattern, never one word) |
| Spacing, frame, header, footer, ornaments | `site/js/mushaf.js`, `site/js/ornaments.js`, `site/styles.css` |

Each `.tsv` file starts with comment lines that say its columns and how it was read from the print. Keep that format.

Open a pull request with:
- the issue it fixes;
- the printed page(s) and a picture of the print beside ours after the fix;
- for letter shapes and spacing: the before / after scores of the pages it touches (the maintainers can run the comparison if you
  cannot).

`tools/check_data.py` runs on every pull request (13 lines on every page, every word exactly once and in order, every correction
row pointing at a real word). A maintainer and, for anything that changes how the text is read, a reviewer from the tashih group
approve it. Releases are tagged (`vYYYY.MM.N`) with a changelog.

## Conduct

This is the Quran. Be respectful and patient, in the issues and in the code.
