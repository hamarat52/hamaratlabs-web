# SesVer marka yönleri, font çalışması ve yeni ilk ekran (sesver-marka-v2, tur 2)

Tarih: 2026-12-04 · Dal: `design/sesver-hero` · İstek: pm-hamaratlabs · Dayanak: OBS `Projeler/hamaratlabs/SesVer Sayfası Marka Araştırması - 2026-12-04.md`

Tur 1'in avatarlı üç taslağı (`docs/taslak/sesver-hero-v1/`) reddedildi. Bu turda üç ayrı marka yönü var; her biri kendi fontu, rengi, imzası ve ses motifiyle kurulmuş bir ilk ekran. Ayrıca fontu ayrıca seçmek için bir font paftası. React koduna (`src/`) dokunulmadı.

## Önizleme

Tek sunucu, bu klasörün kökünden (`docs/taslak/sesver-marka-v2/`):

```
PORT=4870 node araclar/sunucu.mjs .
```

- `/` dizin sayfası
- `/1/` Perde, `/2/` Tarif, `/3/` Kutu (her birinin `marka.html` paftası yanında)
- `/fontlar/` font paftası

Sunucu bağımlılıksız, Range destekli (mp3 için). Python `http.server` da açar ama eşzamanlı isteklerde ara sıra koptuğu için bu kullanıldı.

## Paftalar ve kareler

| ne | yol |
|---|---|
| Font paftası | `fontlar/pafta.png` (sayfa: `fontlar/index.html`) |
| Marka paftaları | `1/marka.png`, `2/marka.png`, `3/marka.png` |
| İlk ekran, dinlenme | `shots/hero-390-<n>.png`, `shots/hero-1440-<n>.png` |
| İlk ekran, konuşurken | `shots/konusma-390-<n>.png`, `shots/konusma-1440-<n>.png` |
| Karşılaştırma | `shots/pafta-390.png` (üç yön, dinlenme + konuşma), `shots/pafta-1440.png`, `shots/pafta-1440-konusma.png` |
| Hareket azaltma kareleri | `olcum/azalt-<genişlik>-<n>.png` |

Hepsi gerçek tarayıcı çıktısı (başsız Chrome + CDP, `araclar/olc.py`). 390x844 dokunmatik, iPhone UA, DPR 2; 1440x900 masaüstü, Mac UA, DPR 1.

## Üç yönde ortak olan

- Başlık aynı: h1 "Yazdığın, sese dönüşsün." Yönler kimlikle ayrışsın, metinle değil.
- İndirme düğmesi: sitedeki `DownloadCta` ile aynı sistem algılama (`ortak/indir.js`, `SesVerSite.jsx` `detectOs` birebir): Mac'te "Mac için indir" (dmg), Windows'ta "Windows için indir" (exe), telefon/tablet/Linux'ta "Ücretsiz indir" -> `#kur`. Taslakta `#kur` bölümü yok; React'e geçince sitedeki kurulum bölümüne kayar.
- Sesler tek diziden: `ortak/veri.js` `SESVER_SESLER` (sitedeki `src/sesver-site/heroAvatars.js` deseni). Her kayıt `{ id, ad, tarif, src, metin }`. `ad` ve `tarif` uygulamadan birebir (`sesver/locales/_kaynak.json`). pm-sesver'in yeni kayıtları gelince yalnız `src` ve `metin` değişir; `metin` kayıtta okunan cümlenin birebir aynısı olmalı (Yön 2 kelime izlemesi onu gösterir). Şimdilik üçü yer tutucu: sitedeki `demo-*.mp3`, aynı cümle. Dosyalar `ses/` altına kopyalandı.
- Ses motoru tek (`ortak/ses.js`): tek DOM dışı `<audio>`, açılışta oluşturulmaz, `src` yalnız tıklamada verilir; aynı anda tek ses; konuşana yeniden basınca susar; WebAudio yalnız ilk tıklamada açılır; rAF döngüsü yalnız çalarken döner; `prefers-reduced-motion` her karede canlı okunur. iOS 17+ için `navigator.audioSession.type = 'playback'` (sessiz anahtar açıkken de çalsın).
- Kelime izleme (Yön 2 kullanır, motor hepsine verir): kayıtlarda kelime zaman damgası yok. Türkçede her ünlü bir hecedir; ilerleme hece sayısıyla yürür, sesteki duraklar (virgül, nokta) canlı yakalanıp cümle parçasının sonuna oturtulur, kalan hız her durakta yeniden hesaplanır. Yaklaşıktır.
- Erişilebilirlik: her ses öğesi `<button>`, adı "{ad} sesini dinle", çalarken `aria-pressed="true"`, Enter ve Boşluk çalışır, grup adı "Ses seç".
- Fontlar yerel woff2, Türkçe alt küme, çalışma anında dış istek 0. Sayfa ses üretmez, hazır kaydı çalar; Yön 3'te sayaç kaydın süresini gösterir.
- Dalga/ekolayzer çubuğu hiçbir yönde yok; her yön yerine ne koyduğunu aşağıda tek satır yazıyor.

## Yön 1 · Perde

Kareler: `shots/hero-390-1.png`, `shots/hero-1440-1.png`, `shots/konusma-390-1.png`, `shots/konusma-1440-1.png` · Pafta: `1/marka.png`

- Bu yön şu gerçekten çıktı: SesVer tek uygulamada birçok sese bürünür (hazır sesler, tarifle yeni ses, kendi sesin); Karagöz perdecisi gibi bütün karakterleri tek kaynak seslendirir.
- Kimlik: karanlık oda (#120D0A), kandille aydınlanan perde (#F8E1A0 -> #EFC067 -> #B97A33), boyalı deriden oyma tasvirler (çivit #22357F, lal #B3261E, yeşil #2D6A43, her birinde ikinci renk ve ışık geçiren delik deseni), kehribar düğme (#F2C14E). Başlık ve imza Newsreader (optik boy 72, ağırlık 380), ad/düğme Familjen Grotesk. İşaret: aydınlık perde önünde, ağzı açık bir profil.
- Ses motifi: dinlenmede tasvirler perdeden biraz uzak (gölge yumuşak); dokununca o tasvir perdeye yapışır (keskinleşir), çenesi sesin gücüyle açılıp kapanır, kolu hece başlarında jest yapar, gövdesi çubuk ucundaki gibi kalkıp eğilir, adı kehribar yanar. Dalga çubuğu yerine: konuşan bir yüz ve el.
- Vurucu an: tasvire dokununca perdeye yapışıp keskinleşiyor ve çenesi sesle açılıp kapanıyor; ekranda bir perdeci karakterini konuşturuyor.
- Zayıf yan: tasvirler kodla elle çizildi; telefonda birbirine biniyor (Belgesel'in değneği Sunucu'nun önünden geçiyor), "çocuk tiyatrosu" gibi okunabilir. Ekranda yazı yok, "metni sese çevirir" bağını görsel kurmaz. 4. bir ses (klon, tarifle ses) eklenirse yeni tasvir çizmek gerekir.
- Kalıp riski: folklor süsüne dönme (Karagöz göndermesi ağır gelirse); koyu zemin + parlama (perdenin kehribar ışık halesi "koyu zemin + mor parlama" kalıbına yakın, ama ışık kaynağı olarak gerekçeli); tur 1'deki "jenerik maskot" eleştirisi karakterli tek yön bu.

## Yön 2 · Tarif

Kareler: `shots/hero-390-2.png`, `shots/hero-1440-2.png`, `shots/konusma-390-2.png`, `shots/konusma-1440-2.png` · Pafta: `2/marka.png`

- Bu yön şu gerçekten çıktı: SesVer'de bir ses kelimelerle tarif edilir; uygulamadaki her hazır sesin yanında kendi tarifi yazar ("Derin, tok erkek sesi", "Enerjik, hızlı", "Sıcak, sakin, yavaş").
- Kimlik: yalnız yazı. Beyaz (#FFFFFF), mürekkep (#111111), söylenmemiş kelime grisi (#A3A39F), tek vurgu mercan (#F25C3B, uygulamanın bugünkü rengi; krem ve gradyan alınmadı). Tek font Host Grotesk (Element Type, İstanbul), değişken ağırlık. İmza "sesver": "ses" 300, "ver" 700 (yazı ince, seslenen kalın); başlık da aynı kuralla. İşaret: "s" ince + "v" kalın, altında mercan satır (`2/isaret.svg`, fonttan yola çevrildi: `araclar/imza-yolu.py`).
- Ses motifi: tarife dokununca başlık çekilir, yerine o an söylenen kelime büyük durur; ağırlığı sesin gücünü izler (300 -> 780). Altında cümlenin tamamı: söylenen kelimeler mürekkep, sıradaki gri, o anki mercan altı çizili. Dalga çubuğu yerine: yazının kendisi; ses harfin kalınlığında görünür.
- Vurucu an: tarife dokununca başlığın yerinde o an söylenen kelime dev boyda beliriyor ve sesin gücüyle kalınlaşıp inceliyor; yazı gözünün önünde sese dönüşüyor.
- Zayıf yan: kelime izleme yaklaşık (hece + durak); bir kelime önde ya da geride kalabilir ve büyük kelimede bu fark edilir. Dinlenmede çok sade, "boş/jenerik İsviçre" diye okunabilir; kimliğin neredeyse tamamı fonta yaslanıyor. Ses adları görünmüyor (tarif görünüyor; ad erişilebilir adda).
- Kalıp riski: başlıkta ağırlık karşıtlığı ("Yazdığın," ince, "sese dönüşsün." kalın) "başlıkta tek vurgulu kelime" kalıbına yakın; burada imzayla aynı kural, ses motifinin dinlenme hâli. Mercan "turuncu vurgu" kalıbına komşu (zemin krem değil, beyaz).

## Yön 3 · Kutu

Kareler: `shots/hero-390-3.png`, `shots/hero-1440-3.png`, `shots/konusma-390-3.png`, `shots/konusma-1440-3.png` · Pafta: `3/marka.png`

- Bu yön şu gerçekten çıktı: SesVer sesi kendi bilgisayarında üretir; metnin, ses kayıtların ve ürettiğin sesler hiçbir yere gönderilmez, hesap ve telemetri yok (sesver README, Gizlilik bölümü).
- Kimlik: masaüstü nesnesi. Açık gri masa (#D9DBD8), kırık beyaz gövde (#F3F3F0), koyu hoparlör ızgarası (#18191A), tek vurgu kobalt (#2E4BFF, LED ve düğme). Başlık/imza/etiket Anybody (dar genişlik), sayaç ekranı Martian Mono. İşaret: hoparlör ızgarası, ortadaki delik kobalt. Not satırı: "Metnin bilgisayarından çıkmaz." ("internetsiz" denmedi: kurulum ve ilk model indirmesi internet ister.)
- Ses motifi: tuş basılı kalır, LED kobalt yanar, sayaç kaydın süresini sayar; ızgaradaki delikler sesin gücüyle büyüyüp aydınlanır, güç ortadan kenara gecikmeyle yayılır (zar gibi). Dalga çubuğu yerine: sesin çıktığı yer, hoparlörün kendisi.
- Vurucu an: tuşa basınca tuş içeri gömülüyor, LED yanıyor, sayaç sayıyor ve hoparlörün delikleri sesle nefes alıyor; ses masadaki kutudan geliyor.
- Zayıf yan: SesVer bir donanım değil; kutu "bu bir cihaz mı?" sorusu doğurabilir (araştırma kuralı: teknolojiyi yanlış anlatan metafor yok). Izgaradaki yayılma tur 1'in B yönündeki halkalara akraba. Fontlar en ağır yön (104 KB).
- Kalıp riski: Teenage Engineering taklidi gibi durma (araştırma notunda iyi örnek olarak geçiyor); ızgara yayılması "sebepsiz nabız" değil (sesten geliyor) ama dinlenmede durgun.

## Font çalışması

Pafta: `fontlar/pafta.png` (10 font, hepsi aynı metinle: başlık "Yazdığın, sese dönüşsün.", 54 px Türkçe sınama satırı "Ğ ğ Ş ş İ ı Ö ö Ü ü Ç ç", gövde cümlesi). Hepsinde Türkçe glifler var (cmap denetimi `fontlar/fontlar.json` `turkce_eksik: []`; çizim paftada gözle kontrol edildi, İ noktası ve ğ kancası düzgün). Alt küme: U+0020-017F + tipografik noktalama + ₺, değişken eksenler korunur (`araclar/fontlari-hazirla.py`). Lisans dosyaları: `fontlar/dosyalar/<font>/LICENSE.txt`. Kaynaklar 2026-12-04'te indirildi.

| font | dökümhane | lisans | woff2 | kaynak | kullanım |
|---|---|---|---|---|---|
| Host Grotesk | Element Type (İstanbul) | SIL OFL 1.1 | 24,0 KB | https://github.com/google/fonts/tree/main/ofl/hostgrotesk | Yön 2, başlık + gövde |
| Newsreader | Production Type | SIL OFL 1.1 | 157,8 KB (Yön 1 kesiti: optik boy 72, ağırlık 380, 28,8 KB) | https://github.com/google/fonts/tree/main/ofl/newsreader | Yön 1, başlık + imza |
| Familjen Grotesk | Familjen STHLM | SIL OFL 1.1 | 20,0 KB | https://github.com/google/fonts/tree/main/ofl/familjengrotesk | Yön 1, ad + düğme + not |
| Anybody | Etcetera Type Co | SIL OFL 1.1 | 61,0 KB | https://github.com/google/fonts/tree/main/ofl/anybody | Yön 3, başlık + imza + etiket |
| Martian Mono | Evil Martians | SIL OFL 1.1 | 43,0 KB | https://github.com/google/fonts/tree/main/ofl/martianmono | Yön 3, sayaç ekranı |
| Hasköy | Ertekin Erdin / zerobytes (İstanbul) | SIL OFL 1.1 | 30,1 KB | https://github.com/ertekinno/haskoy (lisans: https://ertekin.xyz/fonts/haskoy) | yedek, Yön 2 için |
| Gloock | Duarte Pinto | SIL OFL 1.1 | 27,4 KB | https://github.com/google/fonts/tree/main/ofl/gloock | yedek, Yön 1 için |
| Karrik | Phantom Foundry + Bretagne Type, Velvetyne | SIL OFL 1.1 | 25,5 KB | https://gitlab.com/phantomfoundry/karrik_fonts | yedek, Yön 3 için |
| Young Serif | Bastien Sozeau / noirblancrouge | SIL OFL 1.1 | 29,2 KB | https://github.com/google/fonts/tree/main/ofl/youngserif | yedek |
| Big Shoulders Display | Patric King | SIL OFL 1.1 | 49,8 KB | https://github.com/google/fonts/tree/main/ofl/bigshouldersdisplay | yedek |

Seçim notları: Gloock ilk aday olarak Yön 1'e konmuştu; tek ağırlığı çok siyah, "800-900 ağırlıkta bağıran başlık" işaretine düşüyor, Newsreader'ın ince optik boy kesitiyle değiştirildi. Karrik Yön 3 için denendi; Familjen Grotesk'e çok yakın durdu (Yön 1 ile ayrışmıyordu), yerine Anybody'nin dar genişliği alındı. Kaçınılanlar: Inter, Geist, Space Grotesk, Instrument Serif/Sans, Fraunces, yuvarlak sistem fontları.

## Ölçümler

Yöntem: `araclar/dogrula.sh` (her koşuda bütün kareleri ve `olcum/*.json`'u yeniden yazar), özet `olcum/ozet.md` (`araclar/ozet.py`). Kelime sayımı: görünüm alanıyla kesişen, görünür (opaklık > 0,05) metin düğümleri, imza tek kelime. Konuşma karesi tıklamadan 2,4-3,2 sn sonra.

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

### Ses akışı (aynı oturumda sırayla; "çalan" = `<audio>` `playing` olayı gelmiş)

| yön | genişlik | açılışta mp3 (Resource Timing) | 1 sunucuya bas | 2 belgesele bas | 3 belgesele yine bas | 4 masalcı Enter | 5 masalcı Boşluk | inen mp3 (sıra) | konsol |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 390 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |
| 1 | 1440 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |
| 2 | 390 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |
| 2 | 1440 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |
| 3 | 390 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |
| 3 | 1440 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci | 0 |

### Hareket azaltma (prefers-reduced-motion: reduce, sayfa açılmadan önce verildi)

İki an (0,9 sn arayla) arasında hareket yazan her şey karşılaştırıldı: SVG `transform`'ları, Yön 2'nin kelime ağırlığı, Yön 3'ün tuvali. Aynı sınama hareketli kipte üç yönde de "farklı" verdi (sınamanın ayırt ettiği doğrulandı).

| yön | genişlik | görsel aynı (hareket yok) | çalan | konsol |
|---|---|---|---|---|
| 1 | 390 | evet | masalci | 0 |
| 1 | 1440 | evet | masalci | 0 |
| 2 | 390 | evet | belgesel | 0 |
| 2 | 1440 | evet | belgesel | 0 |
| 3 | 390 | evet | heyecanli | 0 |
| 3 | 1440 | evet | heyecanli | 0 |

Hareket azaltmada hangi sesin çaldığı: Yön 1 tasvir keskin + çene sabit açık + ad kehribar; Yön 2 tarif kalın + mercan durdur işareti + cümle tek parça; Yön 3 LED + basılı tuş + sayaç + ızgara tek düze yanık.

### Ağırlık (ses dosyası hariç)

| yön | fontlar | HTML + CSS + JS (ham / gzip) |
|---|---|---|
| 1 | 48,8 KB | 29,1 KB / 10,3 KB |
| 2 | 24,1 KB | 20,8 KB / 7,5 KB |
| 3 | 104,0 KB | 23,4 KB / 8,6 KB |

Kayıtlar: demo-belgesel 154 KB, demo-heyecanli 111 KB, demo-masalci 124 KB; yalnız tıklanan iner.

## Yöntem notları ve sınırlar

- Başsız Chrome `--mute-audio` ile koştu; ses çalar, çıkış susturulur. WebAudio seviyesi gerçek kayıttan ölçüldü.
- Yön 2'nin kelime vurgusu yaklaşık (yukarıda); iyi sonuç için yeni kayıtların virgül ve noktada belirgin durak vermesi yeter.
- Yön 1'de tasvirlerin kutuları perde yüksekliğinde (dokunma hedefi büyük); telefonda bir tasvirin çizimi (Belgesel'in değneği) komşu kutuya taşar; dokunma, basılan kutunun sesini çalar.
- İşaretler/favicon: Yön 1 ve 3 satır içi SVG, Yön 2 `2/isaret.svg` (Host Grotesk'ten yola çevrildi).
- Tekrar için: `sh araclar/dogrula.sh` sonra `sh araclar/paftalar.sh` (sunucu açıkken).

## Açık sorular

1. Hangi yön? Karşılaştırma: `docs/taslak/sesver-marka-v2/shots/pafta-390.png` (telefon, dinlenme + konuşma), `docs/taslak/sesver-marka-v2/shots/pafta-1440.png` ve `docs/taslak/sesver-marka-v2/shots/pafta-1440-konusma.png`. Hareket canlıda görülür (önizleme yukarıda).
2. Font: yönle gelen font mu kalsın, paftadan başka biri mi? `docs/taslak/sesver-marka-v2/fontlar/pafta.png`
3. Yön 3 seçilirse: kutu "SesVer bir cihaz" gibi okunur mu? Okunursa ızgara aynı kalıp kutunun gövdesi bir dizüstü ekranına çevrilebilir. `docs/taslak/sesver-marka-v2/3/marka.png`
4. Yön 1 seçilirse: perdeci fikri yalnız görselde mi kalsın, yoksa ilk ekranın altında kısa bir satırla mı anlatılsın (kelime bütçesi 20'de 18 dolu)? `docs/taslak/sesver-marka-v2/1/marka.png`
