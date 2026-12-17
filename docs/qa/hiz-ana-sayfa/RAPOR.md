# Ana sayfa mobil hız düzeltmesi: ölçüm ve görsel kanıt

Tarih: 2026-12-17. Dal: `perf/ana-sayfa-mobil` (taban `origin/main` caf5205). Brief: seo `anhn-vaka/HIZ-BRIEF.md`.

## Ne değişti
1. Kristal küre (`CrystalizedBall.jsx`): WebGL bağlamı ve shader'lar küre görünür alana 600 px yaklaşınca kurulur
   (IntersectionObserver). `visible` başlangıcı IO cevabına bağlandı; kurulunca t = 0 karesi hemen çizilir.
   DOM ve ön-render değişmedi (düğme yerinde, yalnız tuval geç eklenir; kutu boyu CSS'ten, kayma yok).
2. Kar (`PixelSnow`): GL kodu `snowEngine.js`'e taşındı (shader ve benzetim satır satır aynı). Tuval
   `transferControlToOffscreen` ile `snow.worker.js`'e devredilir: bağlam kurulumu (~200 ms) ve her kare çizimi
   ana iş parçacığından çıkar. Kurulum `requestIdleCallback` sonrası (en geç 1,2 sn). OffscreenCanvas/worker ya da
   worker'da WebGL2 yoksa aynı motor ana iş parçacığında çalışır. `glow={0}` iken 5 parıltı geçişi atlanır
   (composite'te hale × 0, çıktı aynı). DPR, piksel boyu, kare hızı DEĞİŞMEDİ (brief'teki dpr=1 / 30 fps
   önerileri görünümü değiştireceği için uygulanmadı; worker yeterli oldu).
3. Kart (`Lanyard`): `--ly-sheen/--ly-foil/--ly-foil-glow` yalnız değeri değişince yazılır (çıktı aynı);
   kart görseline `fetchPriority="high"`; `prerender-routes.mjs` yalnız `/` için
   `<link rel="preload" as="image" href="/brand/yusuf-kart-kesilmis.webp" fetchpriority="high">` ekler.
   Esinti süresi ve CSS (will-change) değişmedi.

## Lighthouse (lab)
Ortam: `npm run build` dist kopyaları `npx serve@14` ile (brotli sıkıştırmalı) 4601 = önce, 4602 = sonra;
Lighthouse 12.8.2, brief'teki komut (mobil simulate), önce/sonra dönüşümlü (`araclar/lh_ab.sh`). Makine yükü
koşular sırasında 10-45 arası (başka ajanlar); dönüşüm iki tarafa eşit dağıtır. Tam tablo `lighthouse-ozet.md`.

| mobil, 5 koşu | perf medyan | TBT medyan | en kötü TBT | FCP | LCP |
|---|---|---|---|---|---|
| önce | 82 | 542 | 841 | 1910 | 2468 |
| sonra | **96** | **19** | **90** | 1885 | 2529 |

Medyan koşuda ana iş parçacığı betik süresi 1395 -> 400 ms, `index-*.js` toplam 1776 -> 827 ms (`lighthouse-ayrinti.md`).
LCP değişmedi (fark gürültü içinde): LCP'nin asıl kalan nedeni React bağlanana kadar boş sayfa (hydrate, kapsam dışı).

| masaüstü (--preset=desktop), 2 tur × 3 koşu | perf | TBT | FCP | LCP |
|---|---|---|---|---|
| önce tur 1 / tur 2 medyan | 99 / 98 | 79 / 109 | 431 / 440 | 538 / 553 |
| sonra tur 1 / tur 2 medyan | 99 / 100 | 42 / 0 | 484 / 433 | 618 / 541 |

## Görsel eşitlik (`araclar/qa.py`, `diff.py`, `satir.py`)
Başsız Chrome (Metal GPU), 390×844 DPR 2 ve 1280×800; ≥ 10 sn bekleme + sayfa sonuna kadar kaydırıp başa dönme;
tam sayfa görüntü. Kanal farkı > 8 olan piksel "farklı" sayıldı.
- Hareket azaltılmış (deterministik: kar durağan, kart düz asılı, küre t = 0): önce↔sonra farkı yalnız kart kutusunda,
  ve önce↔önce farkıyla aynı büyüklükte (390: önce-önce %0,18, önce-sonra %0,02-0,19; kartın alt piksel oturması).
  Kar, küre ve sayfanın geri kalanı piksel piksel aynı. -> `prefers-reduced-motion` korunuyor.
- Normal hareket: farklı piksel yalnız hareketli bölgelerde (kar/kart, küre, alt bilgi karuseli); önce↔önce ile aynı
  bölgeler (390: önce-önce %2,09, önce-sonra %3,69; 1280: %0,53 / %0,46); bu üç bölgenin dışında fark yok.
  İlk ekranda kar pikseli sayısı: 390 önce 2831 / 2822, sonra 2869; 1280 önce 723, sonra 736.
- Göz kontrolü: `gorsel/390-ilk-ekran-once-sonra-onceb.jpg`, `gorsel/1280-ilk-ekran-once-sonra.jpg`,
  küre `gorsel/390-kure-once-sonra.jpg`, `gorsel/1280-kure-once-sonra.jpg`: aynı tasarım.
- Ön-render: 202 HTML'in görünür metni, title, canonical, description aynı (`araclar/prerender_karsilastir.py`);
  tek fark titimer.html'deki derleme saati (sayfanın kendi saati, bu işle ilgisiz). `seo-kontrol: 31 sayfa tamam`.

## Etkileşim (CDP gerçek girdi olaylarıyla, 390 ve 1280, önce ve sonra)
- Kart sürükleme: kart imleci izliyor (390: tutarken merkez 147/148,319 önce/sonra), bırakınca savruluyor, 8 sn
  sonra askıya dönüyor; önce ve sonra aynı davranış.
- Kar: işaretçi hero üstünde gezdirildi, hata yok (worker'a işaretçi iletiliyor).
- Ses düğmesi: tıklayınca `aria-pressed=true`, `is-speaking` (önce ve sonra). Not: `/audio/anlatiyorum-ses.mp3`
  repoda ve canlıda yok (canlı 404, ayrı bulgu); test için dist kopyalarına geçici mp3 kondu.
- Küre: kaydırmadan önce tuval yok (sonra), görünür alana gelince 179×179 tuval kurulup çiziliyor.
- Konsol: önce ve sonra hata yok (mp3 404 dışında).

## Bilinen sınırlar
- Lab ölçümü yerel sunucuda; canlıda (Cloudflare) FCP/LCP farklı, TBT kazancı aynı yönde beklenir.
- Kar worker'da: OffscreenCanvas + WebGL2 olmayan tarayıcıda (eski Safari) ana iş parçacığına düşer, görünüm aynı.
