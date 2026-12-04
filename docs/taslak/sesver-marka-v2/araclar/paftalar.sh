#!/bin/sh
# Font paftası ve üç marka paftasını PNG'ye çeker (marka paftaları shots/konusma-1440-<n>.png'yi gösterir:
# önce araclar/dogrula.sh). Önizleme sunucusu açık olmalı. Kullanım: sh araclar/paftalar.sh [taban-url]
set -e
cd "$(dirname "$0")/.."
TABAN="${1:-http://127.0.0.1:4870}"
python3 araclar/olc.py "$TABAN/fontlar/" 1440 '[["bekle",1.5],["tam","fontlar/pafta.png"]]' olcum/pafta-fontlar.json > /dev/null
for n in 1 2 3; do
  python3 araclar/olc.py "$TABAN/$n/marka.html" 1440 "[[\"bekle\",1.5],[\"tam\",\"$n/marka.png\"]]" "olcum/pafta-marka-$n.json" > /dev/null
done
python3 araclar/pafta.py shots/pafta-390.png 1000 shots/hero-390-1.png shots/konusma-390-1.png shots/hero-390-2.png shots/konusma-390-2.png shots/hero-390-3.png shots/konusma-390-3.png
python3 araclar/pafta.py shots/pafta-1440.png 600 shots/hero-1440-1.png shots/hero-1440-2.png shots/hero-1440-3.png
python3 araclar/pafta.py shots/pafta-1440-konusma.png 600 shots/konusma-1440-1.png shots/konusma-1440-2.png shots/konusma-1440-3.png
for f in olcum/pafta-*.json; do printf '%s konsol=%s dış=%s\n' "$f" "$(grep -c '"tur"' "$f" || true)" "$(grep -c 'http' "$f" | head -1)"; done
