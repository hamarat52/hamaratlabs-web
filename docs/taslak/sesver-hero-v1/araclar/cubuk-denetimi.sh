#!/bin/bash
# Ek karar denetimi: üç yönün ilk ekranında dalga çubuğu (sv-bars ya da sınıfında "bar" geçen öğe) var mı.
# Dinlenmede ve konuşurken ölçer. Kullanım: bash cubuk-denetimi.sh <taban-url> <cikti-klasoru>
set -e
B="$1"; OUT="$2"
cd "$(dirname "$0")"
J='(() => { const h = document.querySelector("[data-hero]"); return "sv-bars=" + h.querySelectorAll(".sv-bars, .sv-bars__bar").length + " bar-sinifi=" + [...h.querySelectorAll("*")].filter((e) => /bar/i.test(e.getAttribute("class") || "")).length + " hero-oge=" + h.querySelectorAll("*").length; })()'
J=${J//\"/\\\"}
for y in a b c; do
  for w in 390 1440; do
    python3 olc.py "$B/sesver?yon=$y" $w '[["bekle",1],["js","'"$J"'"],["bas",1],["bekle",1.5],["js","'"$J"'"]]' "$OUT/cubuk-$y-$w.json" > /dev/null
    echo "$y $w dinlenme: $(grep -o '"sonuc": "[^"]*"' "$OUT/cubuk-$y-$w.json" | sed -n 1p) | konusma: $(grep -o '"sonuc": "[^"]*"' "$OUT/cubuk-$y-$w.json" | sed -n 2p)"
  done
done | tee "$OUT/cubuk-denetimi.txt"
