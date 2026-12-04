#!/bin/bash
# 390'da parametresiz /sesver: eski ve yeni derlemeyi dönüşümlü N kez çeker, karelerin özetini (md5) yazar.
# Aynı derlemenin kendi içinde de iki farklı kare verdiği (gradyan rasterleme oynaması) görülürse,
# eşitlik "iki derleme aynı kare kümesini üretiyor" diye okunur.
# Kullanım: bash esitlik-tekrar.sh <yeni-taban> <eski-taban> <cikti-klasoru> [N]
set -e
YENI="$1"; ESKI="$2"; OUT="$3"; N="${4:-4}"
cd "$(dirname "$0")"
mkdir -p "$OUT"
D='(() => { document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; }); return 1; })()'
for i in $(seq 1 "$N"); do
  for t in eski yeni; do
    if [ $t = eski ]; then B="$ESKI"; else B="$YENI"; fi
    python3 olc.py "$B/sesver" 390 '[["bekle",2],["js","'"$D"'"],["bekle",0.5],["kare","'$OUT'/'$t'-'$i'.png"]]' > /dev/null
    echo "$t-$i $(md5 -q "$OUT/$t-$i.png")"
  done
done | tee "$OUT/md5.txt"
