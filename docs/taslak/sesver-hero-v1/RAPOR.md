# SesVer ilk ekranı: konuşan avatarlar, 3 taslak (sesver-hero-v1)

Tarih: 2026-12-04 · Dal: `design/sesver-hero` · İstek: pm-hamaratlabs

Üç yön aynı derlemede, aynı sayfada:

- `/sesver?yon=a` Karakterler
- `/sesver?yon=b` Ses halkaları
- `/sesver?yon=c` Altyazılı sahne
- `/sesver` (parametresiz): bugünkü canlı ilk ekran, değişmedi (ölçüm aşağıda)

Dil ile birlikte de çalışır: `/sesver?yon=c&lang=ar`.

## Ortak olanlar (üç yönde aynı)

- Başlık değişmedi: h1 "Yazdığın, sese dönüşsün." (`routeMeta.js` ile eşit kaldı, dokunulmadı).
- Birincil indirme düğmesi `DownloadCta` (sistem algılama aynen): masaüstü Mac'te "Mac için indir", telefonda "Ücretsiz indir". Altında mevcut satır "macOS · Windows · ücretsiz ve açık kaynak (MIT)".
- Eyebrow, uzun açıklama ve "GitHub'da incele" ilk ekrandan çıktı. Yeni iddia yok; görünen metinlerin hepsi sözlükte zaten vardı.
- Avatarlar uygulamadaki üç hazır ses: Belgesel Anlatıcı, Heyecanlı Sunucu, Yaşlı Masalcı. Hepsi kodla çizilmiş SVG; fotoğraf, stok ya da yapay zekâ yüzü yok.
- Ses: tek `<audio>` (DOM dışı), açılışta oluşturulmaz; `src` yalnız tıklamada verilir. Aynı anda tek avatar konuşur; konuşana yeniden basınca susar; başkasına basınca öncekisi susar. Avatar başlarken sayfadaki ses/video durur; sayfada başka bir ses başlarsa avatar susar.
- Hareket sesi izler: WebAudio `AnalyserNode` yalnız ilk tıklamada açılır; ses seviyesi ve konuşma bandı (yaklaşık 90 Hz-2 kHz) her karede ölçülür, rAF döngüsü yalnız ses çalarken döner, durunca görsel sıfırlanır. Değerler CSS değişkeni (`--lvl`) ya da `transform` olarak yazılır; tüm hareket transform/opacity.
- `prefers-reduced-motion`: ses yine çalar, hiçbir sesle hareket yazılmaz; konuşan avatar hareketsiz bir işaretle belli olur (A: hale + açık ağız, B: tam halka çizgisi, C: turuncu çerçeve). Tercih sayfa açıkken değişirse de her karede canlı okunur.
- Erişilebilirlik: her avatar `<button>`, erişilebilir adı "{ad} sesini dinle" (10 dile çevrildi), çalarken `aria-pressed="true"`, Enter ve Boşluk çalışır, grup adı mevcut "Ses seç".
- Yönler tembel yüklenir: parametresiz sayfa yönlerin JS/CSS parçalarını hiç indirmez (ölçüldü, aşağıda). Yön başına ek ağırlık (gzip): A 2,1 KB JS + 1,7 KB CSS, B 1,9 + 1,3, C 2,2 + 1,7; ortak ses kancası ayrı parça.

### Avatar veri dizisi (tek kaynak)

`src/sesver-site/heroAvatars.js` › `HERO_AVATARS`: her kayıt `{ id, name, src, text }`.
Yeni kayıtlar gelince yalnız bu dizi değişir (`src` ve `text`). `text`, kayıtta okunan metnin birebir aynısı olmalı: A balonda, C altyazıda bunu gösterir. Şimdilik üçü de yer tutucu olarak bugünkü `demo-*.mp3` dosyalarını ve onların okuduğu ortak cümleyi kullanır (`SesVerSite.jsx` `TTS_TEXT` ile aynı metin). `id` görsel eşlemenin anahtarıdır (karakter/küre/portre), değiştirilmez; 4. bir ses eklenirse her yönde o `id` için bir görsel çizilmesi gerekir.

## Yön A · Karakterler

Kareler: `shots/hero-1440-a.png`, `shots/hero-390-a.png`, `shots/konusma-1440-a.png`, `shots/konusma-390-a.png`

Üç sevimli karakter, her biri sesinin adından bir ipucu taşır: Belgesel Anlatıcı uzun, koyu, gözlüklü, atkılı; Heyecanlı Sunucu yuvarlak, pembe-turuncu, kaşları kalkık; Yaşlı Masalcı geniş kubbe, ak kaş, ak bıyık. Üstte bir konuşma balonu: dinlenmede üç nokta, konuşurken cümle.

- Vurucu an: karaktere dokununca ağzı sesin gerçek seviyesiyle açılıp kapanıyor, gövdesi sesle esniyor ve söylediği cümle balonda beliriyor; ses bir kişiliğe dönüşüyor.
- Zayıf yan: en "oyuncaklı" yön; sesin kalitesinden çok karakteri öne çıkarır, öğretmen ya da sesli kitap hazırlayan biri için çocuksu kaçabilir. Karakter görünüşleri ses adlarından türetilmiş yorum (uygulamada bu seslerin görseli yok). Dinlenmede boş balon yer kaplar. Heyecanlı Sunucu dinlenirken ağzı düz durur, "heyecanlı" okunmuyor.

## Yön B · Ses halkaları

Kareler: `shots/hero-1440-b.png`, `shots/hero-390-b.png`, `shots/konusma-1440-b.png`, `shots/konusma-390-b.png`

Yüzü olmayan üç küre; içinde beyaz bir simge (dünya, parıltı, hilal ve yıldız), çevresinde 40 çubukluk halka. Telefonda üçgen dizilim (sunucu üstte büyük), masaüstünde ortadaki yukarıda.

- Vurucu an: küreye dokununca çevresindeki halka sesin o anki frekanslarıyla atıyor, küre sesle hafifçe büyüyor, halkanın dışında dönen nokta cümlenin neresinde olunduğunu gösteriyor; ekranda tek kelime yok, yalnız ses.
- Zayıf yan: yüz yok; "avatar"dan çok "ses düğmesi" gibi okunabilir. Okunan cümle görünmez, "yazdığın sese dönüşür" bağını görsel kurmaz. Ortadaki küre büyük olduğu için sesler arasında hiyerarşi varmış gibi durur.

## Yön C · Altyazılı sahne

Kareler: `shots/hero-1440-c.png`, `shots/hero-390-c.png`, `shots/konusma-1440-c.png`, `shots/konusma-390-c.png`

Üç portre kartı: yüzsüz soyut figür + tek aksesuar (atkı, kulaklık-mikrofon, açık kitap); kartın alt şeridinde küçük bir dalga. Altta altyazı kutusu: dinlenmede soluk satır izleri, konuşurken cümle.

- Vurucu an: karta dokununca kart öne çıkıyor, alt şeridindeki dalga sesle atıyor ve cümle altyazı gibi kelime kelime yanıyor; "yazdığın sese dönüşüyor" ekranda yaşanıyor.
- Zayıf yan: kelime vurgusu harf sayısına göre yaklaşık (kayıtlarda kelime zaman damgası yok); bazı kelimelerde sesten biraz önde ya da geride kalabilir. Yüzsüz figürler üç yönün en az sevimli olanı. Dinlenmede boş altyazı kutusu yer kaplar.

## Ölçümler

Yöntem: başsız Chrome + CDP (`araclar/olc.py`), `vite preview` ile bu dalın derlemesi. 390x844 dokunmatik, iPhone UA, DPR 2; 1440x900 masaüstü, Mac UA. Kelime sayımı: görünüm alanıyla kesişen, görünür metin düğümleri; "hero" sütunu yalnız ilk ekran bölümü (PM'in "bugün 49" sayısıyla aynı yöntem: bugünkü sayfa 390'da hero 49, nav dahil 53 ölçüldü). Tüm ham çıktılar `olcum/*.json`, özet `olcum/ozet.md` (`araclar/ozet.py` üretir), tekrar için `araclar/dogrula.sh`.

### İlk ekran (dinlenme)

| yön | genişlik | kelime (hero) | kelime (nav dahil) | başlık görünür | indirme düğmesi | avatar kutuları (g×y px) | scrollWidth/innerWidth | açılışta mp3 | dış istek | konsol |
|---|---|---|---|---|---|---|---|---|---|---|
| a | 390 | 18 | 22 | evet | Ücretsiz indir (görünür) | 114×169, 114×169, 114×169 | 390/390 | 0 | 0 | 0 |
| a | 1440 | 19 | 29 | evet | Mac için indir (görünür) | 200×273, 200×273, 200×273 | 1440/1440 | 0 | 0 | 0 |
| b | 390 | 18 | 22 | evet | Ücretsiz indir (görünür) | 165×171, 205×234, 165×171 | 390/390 | 0 | 0 | 0 |
| b | 1440 | 19 | 29 | evet | Mac için indir (görünür) | 199×230, 249×280, 200×230 | 1440/1440 | 0 | 0 | 0 |
| c | 390 | 18 | 22 | evet | Ücretsiz indir (görünür) | 113×175, 113×175, 113×175 | 390/390 | 0 | 0 | 0 |
| c | 1440 | 19 | 29 | evet | Mac için indir (görünür) | 197×289, 197×289, 197×289 | 1440/1440 | 0 | 0 | 0 |

Hero kelimeleri: başlık 3 + avatar adları 6 + düğme 2 ya da 3 + alt satır 7. Alt satır ("macOS · Windows · ücretsiz ve açık kaynak (MIT)") kaldırılırsa 11-12'ye iner. Nav kelimeleri (390'da 4, 1440'ta 10) kapsam dışı bırakıldı, değişmedi. Bütün avatar hedefleri 390'da en az 113×169 px (eşik 44).

### Ses akışı (aynı oturumda sırayla; "çalan" = `<audio>` `playing` olayı gelmiş)

| yön | genişlik | 1 sunucuya bas | 2 belgesele bas | 3 belgesele yine bas | 4 masalcı Enter | 5 masalcı Boşluk | inen mp3 (sıra) |
|---|---|---|---|---|---|---|---|
| a | 390 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |
| a | 1440 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |
| b | 390 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |
| b | 1440 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |
| c | 390 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |
| c | 1440 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |

Açılışta 0 mp3; her basışta yalnız o avatarın dosyası indi, konsol 0, yatay kayma yok (her adımda `scrollWidth == innerWidth`).

Sayfadaki öbür medyayla çakışma (A, 1440, `olcum/medya-cakisma-a-1440.json`): avatar konuşurken ses demosu başlatıldı, avatar sustu (`çalan` boş); sonra avatara basıldı, demo durdu (`paused: true`).

### Hareket azaltma (390)

- Ayar açılışta açık: üç yönde de ses çaldı (`çalan=heyecanli`), avatarlara satır içi `--lvl`/`transform` hiç yazılmadı (0), konsol 0. Kare: `olcum/reduce-390-{a,b,c}.png`.
- Ayar konuşurken açıldı: önce A'da `--lvl`, B'de 41, C'de 14 satır içi transform vardı; ayar açılınca hepsi 0'a indi, ses sürdü.

### Diller (390, ilk avatara basıldı)

ar (sağdan sola), ja, en; üç yönde: h1 ve düğme çevrilmiş, `scrollWidth` 390/390, ses çaldı, konsol 0. Hero kelimesi en'de ve ar'da 20, ja'da 9 (kelime boşluğu yok). Balon ve altyazıdaki cümle her dilde Türkçe (`lang="tr"`), çünkü ses Türkçe. Kareler `olcum/dil-{ar,ja,en}-390-{a,b,c}.png`.

### Parametresiz /sesver bugünküyle aynı mı

Eski derleme (bu dalın değişiklikten önceki hâli, 399dceb) ile yeni derleme, animasyonlar sıfırda dondurulup karşılaştırıldı (`araclar/fark.py`):

- 1440: 0 farklı piksel (kontrol: eski-eski 0).
- 390: `dogrula.sh` turunda eski-yeni 90.790 piksel (%6,9) farklı, en büyük fark 2/255 renk düzeyi, bütün kareye yayılı. Aynı fark eski derlemenin kendi iki çekimi arasında da çıktı: başsız Chrome bu sayfayı 390'da birkaç farklı gradyan rasterlemesiyle çiziyor. `araclar/esitlik-tekrar.sh` ile eski ve yeni dönüşümlü 5'er kez çekildi (`olcum/esitlik/tekrar-390-n/md5.txt`): eski derleme 4 farklı kare verdi; yeni derlemenin 5 karesinin her biri eski derlemenin çektiği bir kareyle bayt bayt aynı (md5). Ayrıca `olcum/esitlik/tekrar-390/fark.txt`: eski-B ile yeni-B 0 piksel.
- İki genişlikte de hero kelimesi (49 / 50), `scrollHeight` (8683 / 8960), mp3 0, konsol 0 eşit; yön parçaları (`Hero[ABC]-*.js/css`) indirilmedi.

### Derleme ve lint

- `npm run build`: geçti (tek uyarı, chunk boyutu, değişiklikten önceki derlemede de vardı).
- `npx eslint src/sesver-site/`: 0 hata, 0 uyarı. Aynı komut `.worktrees/main-push`'ta (d78e985): 0 hata, 0 uyarı. Yeni hata 0.

## Akış önerisi (sayfanın geri kalanı, kod yok)

Bugün: 494 görünür kelime, masaüstünde 6041 px (~6,7 ekran). Avatarlı ilk ekran üç sesi zaten duyurduğu için:

1. Ses demosu bölümü (1074 px; üç ses aynı cümleyi okuyor, kaydırmaya bağlı okuma) kalkar: işini ilk ekran yapıyor ve aynı üç kaydı çalıyor. Kayıtlar avatarlara özel cümlelerle yenilenince tekrar da olmaz.
2. Klon demosu ilk ekranın hemen altına gelir, 1074 px'lik yapışkan kaydırma yerine tek ekran: "Kaynak ses" ve "Klon" iki düğme, aynı dalga görseli, benzerlik sayısı.
3. Etik notu ayrı bölüm olmaktan çıkar, klonun altında tek satırlık not olur (izin kutucuğu + "AI ile üretildi" etiketi cümlesi kalır).
4. Tanıtım videosu (yalnız Türkçe) klondan sonra kalır; ilk ekranı ve klonu dinleyen ziyaretçi için "uygulamanın içi" kanıtı.
5. Dört özellik kartı (Hazır sesler, Tarif ederek tasarla, Efektler, WAV indir) üçe iner: "Hazır sesler" ilk ekranda gösterildiği için çıkar; kalanlar ikonlu tek satırlık şerit.
6. "Neden yerel" (869 px) üç ikonlu tek satıra iner (Bulut yok · Hesap ve ücret yok · Güçlü model); model sayıları (2B, 30 dil, 48 kHz) küçük kalır, lisans kutusu kapalı kalır.
7. Kurulum (907 px, 125 kelime): `DownloadPick` kalır; algılanan sistemin 3 adımı açık, öbürü kapalı (`details`); RAM notları tek satırda birleşir.
8. Yeni sıra: ilk ekran (avatarlar) → klon (+ etik notu) → video → özellik şeridi → neden yerel → kur.
9. Ölçü hedefi: sayfa ≤ 300 kelime, masaüstünde ≤ 4 ekran, telefonda her bölüm ≤ 1 ekran (tahmin, kod yazılınca ölçülür).

## Değişen ve eklenen dosyalar

- `src/sesver-site/SesVerSite.jsx`: `?yon=a|b|c` seçimi ve tembel yükleme (`HERO_YON`, `HeroDraft`); parametresiz yol aynı `Hero`.
- `src/sesver-site/heroAvatars.js`: avatar veri dizisi.
- `src/sesver-site/yon/useAvatarVoice.js`: ortak ses + seviye kancası, `wordTimeline`.
- `src/sesver-site/yon/HeroA.jsx` + `yon-a.css`, `HeroB.jsx` + `yon-b.css`, `HeroC.jsx` + `yon-c.css`: yönler, her biri kendi önekiyle (`.sv-ya`, `.sv-yb`, `.sv-yc`).
- `src/sesver-site/locales/*.json` (10 dil): yeni tek anahtar "{ad} sesini dinle".
- `docs/taslak/sesver-hero-v1/`: bu rapor, `shots/`, `olcum/`, `araclar/` (olc.py, dogrula.sh, ozet.py, fark.py, pafta.py, esitlik-tekrar.sh, sozluk-ekle.sh), `_kullanilmayan/` (ilk ölçüm turunun kareleri ve JSON'ları).

Seçim sonrası kaldırma: seçilmeyen yönün `HERO_YON` satırı + `yon/Hero<X>.jsx` + `yon/yon-<x>.css`; seçilen yön parametresiz hâle gelince `HeroDraft`/`readYon` ve `data-yon` de kalkar.

## Sorular

1. Hangi yön? A Karakterler (`shots/konusma-390-a.png`, `shots/konusma-1440-a.png`), B Ses halkaları (`shots/konusma-390-b.png`, `shots/konusma-1440-b.png`), C Altyazılı sahne (`shots/konusma-390-c.png`, `shots/konusma-1440-c.png`). Karşılaştırma paftası: `shots/pafta-390.png`, `shots/pafta-1440-konusma.png`.
2. A seçilirse: karakterlerin görünüşü (gözlük ve atkı, kalkık kaşlar, ak kaş ve bıyık) ses adlarından türetilmiş bir yorum; uygulamada bu seslerin görseli yok. Uygun mu? (`shots/hero-1440-a.png`)
3. C seçilirse: kelime vurgusu şimdilik yaklaşık. pm-sesver yeni kayıtlarla birlikte kelime zaman damgası verebilir mi (ör. SesVer'in kendi yazıya dökme özelliğiyle)? Verirse `heroAvatars.js` kaydına eklenir, vurgu sesle tam eşleşir.
4. İlk ekrana 4. avatar olarak "Senin sesin" (klon: `kaynak-ses.mp3` → `klon-demo.mp3`) eklensin mi? Eklenirse 7. bölümdeki klon bölümü ilk ekranda erir; eklenmezse öneri yukarıdaki gibi.
5. İlk ekrandaki alt satır ("macOS · Windows · ücretsiz ve açık kaynak (MIT)") kalsın mı? Telefonda "Ücretsiz indir" gören ziyaretçiye masaüstü uygulaması olduğunu söyleyen tek yer; kaldırılırsa hero 11-12 kelimeye iner.
