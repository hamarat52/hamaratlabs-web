### İlk ekran (dinlenme)

| yön | genişlik | görünen kelime | başlık görünür | indirme düğmesi | ses öğeleri (g×y px) | scrollWidth/innerWidth | açılışta mp3 | dış istek | konsol | inen fontlar |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 390 | 18 | evet | Ücretsiz indir (görünür) | 112×327, 112×327, 112×327 | 390/390 | 0 | 0 | 0 | familjen-grotesk.woff2, newsreader-baslik.woff2 |
| 1 | 1440 | 19 | evet | Mac için indir (görünür) | 209×475, 209×475, 209×475 | 1440/1440 | 0 | 0 | 0 | familjen-grotesk.woff2, newsreader-baslik.woff2 |
| 2 | 390 | 18 | evet | Ücretsiz indir (görünür) | 339×56, 339×56, 339×56 | 390/390 | 0 | 0 | 0 | host-grotesk.woff2 |
| 2 | 1440 | 19 | evet | Mac için indir (görünür) | 481×70, 481×70, 481×70 | 1440/1440 | 0 | 0 | 0 | host-grotesk.woff2 |
| 3 | 390 | 16 | evet | Ücretsiz indir (görünür) | 96×89, 96×89, 96×89 | 390/390 | 0 | 0 | 0 | anybody.woff2, martian-mono.woff2 |
| 3 | 1440 | 17 | evet | Mac için indir (görünür) | 130×98, 130×98, 130×98 | 1440/1440 | 0 | 0 | 0 | anybody.woff2, martian-mono.woff2 |

Görünen kelimeler (390):

- Yön 1: SesVer Yazdığın, sese dönüşsün. Bir karaktere dokun. Belgesel Anlatıcı Heyecanlı Sunucu Yaşlı Masalcı Ücretsiz indir Açık kaynak, hesapsız.
- Yön 2: sesver Yazdığın, sese dönüşsün. Derin, tok erkek sesi Enerjik, hızlı Sıcak, sakin, yavaş Ücretsiz indir Hesapsız, açık kaynak.
- Yön 3: SesVer Yazdığın, sese dönüşsün. Ücretsiz indir Metnin bilgisayarından çıkmaz. 00:00 Belgesel Anlatıcı Heyecanlı Sunucu Yaşlı Masalcı

### Konuşma anı

| yön | genişlik | tıklanan | çalan (data-konusan) | inen mp3 | scrollWidth/innerWidth | konsol |
|---|---|---|---|---|---|---|
| 1 | 390 | masalci | masalci | demo-masalci.mp3 | 390/390 | 0 |
| 1 | 1440 | masalci | masalci | demo-masalci.mp3 | 1440/1440 | 0 |
| 2 | 390 | belgesel | belgesel | demo-belgesel.mp3 | 390/390 | 0 |
| 2 | 1440 | belgesel | belgesel | demo-belgesel.mp3 | 1440/1440 | 0 |
| 3 | 390 | heyecanli | heyecanli | demo-heyecanli.mp3 | 390/390 | 0 |
| 3 | 1440 | heyecanli | heyecanli | demo-heyecanli.mp3 | 1440/1440 | 0 |

### Ses akışı (aynı oturumda sırayla)

| yön | genişlik | açılışta mp3 (Resource Timing) | 1 sunucuya bas | 2 belgesele bas | 3 belgesele yine bas | 4 masalcı Enter | 5 masalcı Boşluk | inen mp3 (sıra) | konsol |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 390 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |
| 1 | 1440 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |
| 2 | 390 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |
| 2 | 1440 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |
| 3 | 390 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |
| 3 | 1440 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |

### Hareket azaltma (prefers-reduced-motion: reduce, sayfa açılmadan önce)

| yön | genişlik | 0,9 sn arayla görsel aynı (hareket yok) | çalan | konsol |
|---|---|---|---|---|
| 1 | 390 | evet | masalci | 0 |
| 1 | 1440 | evet | masalci | 0 |
| 2 | 390 | evet | belgesel | 0 |
| 2 | 1440 | evet | belgesel | 0 |
| 3 | 390 | evet | heyecanli | 0 |
| 3 | 1440 | evet | heyecanli | 0 |
