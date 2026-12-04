#!/bin/bash
# Taslak yönlerinin kabul ölçümleri. Kullanım:
#   bash dogrula.sh <yeni-taban-url> <eski-taban-url> <cikti-klasoru>
# yeni: bu dalın derlemesi (vite preview), eski: değişiklikten önceki derlemenin kopyası.
# Kareler <cikti>/../shots/ altına, ölçüm JSON'ları <cikti>/ altına yazılır.
set -e
YENI="$1"; ESKI="$2"; OUT="$3"
cd "$(dirname "$0")"
SHOTS="$OUT/../shots"
mkdir -p "$OUT" "$SHOTS" "$OUT/esitlik"

# Animasyonları sıfırda dondur (piksel karşılaştırması için deterministik kare).
DONDUR='(() => { document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; }); return document.getAnimations().length; })()'
HERO_PARCA="performance.getEntriesByType('resource').filter((e) => /Hero[ABC]-/.test(e.name)).map((e) => e.name.split('/').pop())"

for y in a b c; do
  for w in 390 1440; do
    python3 olc.py "$YENI/sesver?yon=$y" $w '[
      ["bekle",1.5],["olc","1_ilk"],["kare","'$SHOTS'/hero-'$w'-'$y'.png"],
      ["bas",1],["bekle",2.4],["olc","2_konusma"],["kare","'$SHOTS'/konusma-'$w'-'$y'.png"],
      ["bas",0],["bekle",1.6],["olc","3_ikinci_avatar"],
      ["bas",0],["bekle",0.8],["olc","4_ayni_avatar_susar"],
      ["tus",2,"Enter"],["bekle",1.6],["olc","5_klavye_enter"],
      ["tus",2," "],["bekle",0.8],["olc","6_klavye_bosluk_susar"],
      ["js","'"$HERO_PARCA"'"]
    ]' "$OUT/yon-$y-$w.json" > /dev/null
    echo "yon $y $w tamam"
  done
  # Hareket azaltma: ses yine çalar, --lvl/transform yazılmaz, konuşan belli olur.
  # (1) Ayar sayfa açılmadan önce açık (gerçek kullanıcı), (2) ayar sayfa açıkken değişir (canlı okuma).
  REDUCE_JS='[...document.querySelectorAll(\"[data-avatar]\")].map((b) => b.dataset.avatar + \":\" + (b.style.cssText || \"-\") + \"|transform=\" + [...b.querySelectorAll(\"[style*=transform]\")].filter((e) => e.style.transform).length).join(\" ; \")'
  HAREKET=reduce python3 olc.py "$YENI/sesver?yon=$y" 390 '[
    ["bekle",1.2],["bas",1],["bekle",2],["olc","reduce_konusma"],
    ["js","'"$REDUCE_JS"'"],
    ["kare","'$OUT'/reduce-390-'$y'.png"]
  ]' "$OUT/reduce-$y-390.json" > /dev/null
  python3 olc.py "$YENI/sesver?yon=$y" 390 '[
    ["bekle",1.2],["bas",1],["bekle",1.2],["js","'"$REDUCE_JS"'"],["hareket","reduce"],["bekle",0.8],["olc","reduce_konusma"],
    ["js","'"$REDUCE_JS"'"]
  ]' "$OUT/reduce-canli-$y-390.json" > /dev/null
  echo "reduce $y tamam"
done

# Parametresiz /sesver: eski ve yeni derleme aynı mı (animasyonlar sıfırda donmuş, 390 ve 1440).
for w in 390 1440; do
  for t in eski yeni; do
    if [ $t = eski ]; then B="$ESKI"; else B="$YENI"; fi
    python3 olc.py "$B/sesver" $w '[["bekle",2],["js","'"$DONDUR"'"],["bekle",0.5],["olc","ilk"],["js","'"$HERO_PARCA"'"],["kare","'$OUT'/esitlik/'$t'-'$w'.png"]]' "$OUT/esitlik/$t-$w.json" > /dev/null
  done
  # Kontrol: aynı (eski) derleme iki kez; ölçüm yönteminin kendi gürültüsü.
  python3 olc.py "$ESKI/sesver" $w '[["bekle",2],["js","'"$DONDUR"'"],["bekle",0.5],["kare","'$OUT'/esitlik/eski2-'$w'.png"]]' "$OUT/esitlik/eski2-$w.json" > /dev/null
  python3 fark.py "$OUT/esitlik/eski-$w.png" "$OUT/esitlik/yeni-$w.png" "$OUT/esitlik/fark-$w.png" | tee "$OUT/esitlik/fark-$w.txt"
  python3 fark.py "$OUT/esitlik/eski-$w.png" "$OUT/esitlik/eski2-$w.png" | tee "$OUT/esitlik/kontrol-$w.txt"
done

# Dil ve yön: Arapça (RTL) ve Japonca'da üç yön; konsol ve taşma.
for y in a b c; do
  for l in ar ja en; do
    python3 olc.py "$YENI/sesver?yon=$y&lang=$l" 390 '[["bekle",2.5],["olc","ilk"],["bas",0],["bekle",1.5],["olc","konusma"],["kare","'$OUT'/dil-'$l'-390-'$y'.png"]]' "$OUT/dil-$l-$y.json" > /dev/null
  done
  echo "dil $y tamam"
done
