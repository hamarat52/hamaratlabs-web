#!/bin/sh
# SesVer marka v2: üç yönün ölçümü + kareleri. Önizleme sunucusu açık olmalı:
#   PORT=4870 node araclar/sunucu.mjs .        (sesver-marka-v2/ kökünden)
# Kullanım: sh araclar/dogrula.sh [taban-url]   (varsayılan http://127.0.0.1:4870)
# Çıktılar: olcum/*.json, shots/*.png. Her koşuda hepsi yeniden yazılır.
set -e
cd "$(dirname "$0")/.."
TABAN="${1:-http://127.0.0.1:4870}"
mkdir -p olcum shots

# Konuşma karesinde çalınacak ses (indeks: 0 belgesel, 1 heyecanlı, 2 masalcı) ve bekleme (sn).
kare_sesi() { case "$1" in 1) echo 2;; 2) echo 0;; 3) echo 1;; esac; }
kare_bekle() { case "$1" in 1) echo 2.4;; 2) echo 3.2;; 3) echo 2.6;; esac; }

for n in 1 2 3; do
  for w in 390 1440; do
    s=$(kare_sesi $n); b=$(kare_bekle $n)
    # 1) Açılış + dinlenme ölçümü + kare, sonra konuşma karesi.
    python3 araclar/olc.py "$TABAN/$n/" $w "[[\"bekle\",1.2],[\"olc\",\"dinlenme\"],[\"kare\",\"shots/hero-$w-$n.png\"],[\"bas\",$s],[\"bekle\",$b],[\"olc\",\"konusma\"],[\"kare\",\"shots/konusma-$w-$n.png\"]]" "olcum/hero-$w-$n.json" > /dev/null
    # 2) Ses akışı: 1'e bas, 0'a bas (1 susar), 0'a yine bas (susar), 2 Enter, 2 Boşluk (susar).
    #    Her adımdan sonra basılı düğme (aria-pressed) ve çalan ses (data-konusan) okunur.
    D='(() => { const k = document.querySelector("[data-hero]"); const b = [...document.querySelectorAll("[data-avatar]")].filter((x) => x.getAttribute("aria-pressed") === "true").map((x) => x.dataset.avatar); return { basili: b.join(",") || "-", calan: k.dataset.konusan || "-" }; })()'
    python3 araclar/olc.py "$TABAN/$n/" $w "[[\"bekle\",1],[\"js\",\"performance.getEntriesByType('resource').filter((r) => r.name.includes('.mp3')).length\"],[\"bas\",1],[\"bekle\",1.2],[\"js\",\"$(echo "$D" | sed 's/"/\\"/g')\"],[\"bas\",0],[\"bekle\",1.2],[\"js\",\"$(echo "$D" | sed 's/"/\\"/g')\"],[\"bas\",0],[\"bekle\",0.6],[\"js\",\"$(echo "$D" | sed 's/"/\\"/g')\"],[\"tus\",2,\"Enter\"],[\"bekle\",1.2],[\"js\",\"$(echo "$D" | sed 's/"/\\"/g')\"],[\"tus\",2,\" \"],[\"bekle\",0.6],[\"js\",\"$(echo "$D" | sed 's/"/\\"/g')\"]]" "olcum/akis-$w-$n.json" > /dev/null
    # 3) Hareket azaltma: konuşurken kare + kökte hareket yazılmadığının kanıtı (iki an arası transform aynı mı).
    HAREKET=reduce python3 araclar/olc.py "$TABAN/$n/" $w "[[\"bekle\",1],[\"bas\",$s],[\"bekle\",1.6],[\"js\",\"window.__iz1 = [...document.querySelectorAll('[data-hero] [transform], [data-hero] .soz__k')].map((e) => (e.getAttribute('transform') || '') + getComputedStyle(e).fontWeight).join('|') + '#' + (document.querySelector('canvas') ? document.querySelector('canvas').toDataURL().length : 0)\"],[\"bekle\",0.9],[\"js\",\"[window.__iz1 === ([...document.querySelectorAll('[data-hero] [transform], [data-hero] .soz__k')].map((e) => (e.getAttribute('transform') || '') + getComputedStyle(e).fontWeight).join('|') + '#' + (document.querySelector('canvas') ? document.querySelector('canvas').toDataURL().length : 0)), document.querySelector('[data-hero]').dataset.konusan]\"],[\"kare\",\"olcum/azalt-$w-$n.png\"]]" "olcum/azalt-$w-$n.json" > /dev/null
    echo "yön $n $w tamam"
  done
done
python3 araclar/ozet.py > olcum/ozet.md
cat olcum/ozet.md
