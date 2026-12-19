#!/bin/bash
# Downloads the Indopak Nastaleeq (Hanafi) font from QUL and patches it to the printed mushaf (patch_font.py) into site/fonts/,
# which the reader loads first. The font is QuranWBW's: it is not in this repository and must not be committed (LICENSE-DATA.md).
# Needs python3 with: pip install fonttools skia-pathops
set -e
cd "$(dirname "$0")/.."
mkdir -p site/fonts
f=site/fonts/indopak-nastaleeq-hanafi.ttf
[ -s "$f" ] || curl -fsSL "https://static-cdn.tarteel.ai/qul/fonts/nastaleeq/Hanafi/normal-v4.2.2/with-waqf-lazmi/font.ttf" -o "$f"
python3 font/patch_font.py "$f" site/fonts/indopak-nastaleeq-hanafi-print.ttf
echo "site/fonts/indopak-nastaleeq-hanafi-print.ttf ready (not for committing)"
