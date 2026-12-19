# Getting the page fonts

The 847 page fonts traced from the Waterval 13-line print are **not published in this repository**. We give them to people and
organisations whose request we have read and agreed to, so that nobody has to trace the mushaf again.

## What you get

| | |
|---|---|
| `fonts/taj13/NNN.woff2` | One font per page (~70 KB). Every word of the page is one glyph, traced as vector outlines from the 800 dpi files the publisher prints from. Header, margin marks and manzil in zero-width glyphs. |
| `fonts/taj13/NNN.json` | Where each glyph goes: per word id (`surah:ayah:word`) its glyph and ink box as fractions of the page; the 13 lines, the frame and the text block. |
| `examples/pagefont.html` | A complete page in about 80 lines with no library: load the font, place each glyph, tap a word to get its text and id. |

Together with `data/taj13/` in this repository (each page's 13 lines with the Unicode text and word ids of every word), that is
the printed page as text: every word **tappable, searchable, copyable and highlightable**, a reciter can be **followed word by
word**, words can be **hidden and revealed** for memorising (each word is its own glyph, so hiding it hides all its ink), and it is
**sharp at any size** (vectors, not pictures). See the screenshots in the [README](../README.md).

## How to ask

Email [info@mikroserv.co.za](mailto:info@mikroserv.co.za?subject=13-line%20Quran%20page%20fonts%20request) with the subject "13-line Quran page fonts request". Say who you are (person or organisation),
what the project is, who will use it, whether it is free for its users, and how you will show the pages.

## What happens next

1. A person at Mikroserv reads the request. **Nothing is approved automatically**, and asking grants nothing.
2. We may ask questions, then answer yes or no by email.
3. If yes, we arrange how to send the files privately. They are for the project you described; do not pass them on.

## Conditions

- Never alter the Quran text, and credit this project ("Open 13-line Mushaf, Mikroserv").
- Report anything that differs from the printed mushaf, so every app gets the fix.
- The permission is for the project you described; ask again for another.
