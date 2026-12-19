// The static copy of the reader (exported by the Hifz app's tools/open_mushaf/export.js). Pages from ../../data; the font patched
// to the print from ../fonts (made by font/fetch_font.sh, not in git), else the font as published on QUL's CDN.
export default {
  mushaf: 'taj13',
  data: 'static',
  dataBase: '../../data',
  fonts: { hanafi: { file: '../fonts/indopak-nastaleeq-hanafi-print.ttf', fallback: 'https://static-cdn.tarteel.ai/qul/fonts/nastaleeq/Hanafi/normal-v4.2.2/with-waqf-lazmi/font.ttf' } },
  // reports without a GitHub account are sent from the live reader (https://hifz.vcom.co.za/open/); here: "Open on GitHub"
  reportApi: null,
  repo: 'owaismai/open-13-line-mushaf',
};
