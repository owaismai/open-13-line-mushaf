# Rasheed Hifz App

**https://hifz.vcom.co.za**: a free Quran app for memorising and revising, on the South African 13-line mushaf drawn from the page fonts in
this repository. Made by Mikroserv in South Africa, created by Owais Moosagie. Works in any modern browser (phone, tablet, Galaxy Fold, computer); an Android
app adds Do Not Disturb while you recite.

## Reading

- The 13-line mushaf exactly as printed (this repository's page fonts), one or two pages, Whole page or Fill width.
- Swipe like a book (right to left); the para bar shows the juz's pages and its quarter marks; Go to a page, surah, ayah or juz.
- Focus view: the open book, border to border, with the controls on the page's own border.
- Other layouts too: the 15-line Madinah prints and the 15-line Indo-Pak, the colour-coded tajweed 13-line.
- Tap any word: hear it, copy it with its ayah number, or report a problem.

| | |
|---|---|
| ![](screenshots/app-phone.png) | ![](screenshots/app-settings.png) |

## Reciting

- **Recite** listens first and finds where you are anywhere in the Quran (the open page first), then follows you word by word.
- Words show as soon as they are heard; a mistake is marked only when two hearings agree. Kinds: wrong word, missed word, added
  word, missed letters, a slip into a similar verse (mutashabihat, named), word order, corrected at once.
- Relaxed by default (only clear mistakes); levels 1-5 and an Expert mode per mistake kind. *Training mode* explains how a word
  is judged and compares the speech models on your own recording.
- **The teacher's voice** says the correct word as soon as you make a mistake, or (with Keep on track) the next words when you are stuck, like a
  hifz ustad sitting with you.
- Reciting the ayah again, starting over, a sneeze or a cough, a pause: never marked as mistakes.

![Training mode](screenshots/app-train.png)

## Memorising and revising

- **Memorise**: hide the words (the ayah marks stay), reveal the next word or ayah, recite and watch the words come back.
- **Sessions**: every Recite session is kept with its mistakes per page and a score; carry on from the last word, even after the
  phone died. Daily goals and a revision reminder.
- **Listen** to well-known reciters (streamed from quran.com), and hear any single word.

## Privacy

Speech recognition runs on our own server: no third-party speech service, no Claude, no Google. Your recitation is not kept
for improving recognition unless you switch *Help improve recognition* on (off by default), and you can delete it.

## The page fonts

The pages are drawn from fonts traced from the printed pages, so they look like the print and are still text. See the
[README](../README.md).
