### İlk ekran (dinlenme): taslak | React

| taraf | genişlik | görünen kelime | indirme düğmesi | tasvir kutuları | çizim kutusunda | scrollWidth/innerWidth | açılışta mp3 | dış istek | konsol |
|---|---|---|---|---|---|---|---|---|---|
| taslak | 390 | 19 | Ücretsiz indir | 83×347 | hepsi | 390/390 | 0 | 0 | 0 |
| taslak | 1440 | 20 | Mac için indir | 165×513 | hepsi | 1440/1440 | 0 | 0 | 0 |
| react | 390 | 19 | Ücretsiz indir | 83×347 | hepsi | 390/390 | 0 | 0 | 0 |
| react | 1440 | 20 | Mac için indir | 165×513 | hepsi | 1440/1440 | 0 | 0 | 0 |

React görünen kelimeler (390): SesVer Yazdığın, sese dönüşsün. Bir karaktere dokun. Belgesel Anlatıcı Heyecanlı Sunucu Yaşlı Masalcı Tasarlanan ses Ücretsiz indir Açık kaynak.

### Konuşurken (3 sn her karede tasvir sınırı): taslak | React

| kare | taraf | çalan | inen mp3 | izlenen kare | en kötü taşma px | çakışan kare | scrollWidth | konsol |
|---|---|---|---|---|---|---|---|---|
| konusma-390-belgesel | taslak | belgesel | avatar-belgesel | 41 | 0 | 0 | 390 | 0 |
| konusma-390-belgesel | react | belgesel | avatar-belgesel | 31 | 0 | 0 | 390 | 0 |
| konusma-390-heyecanli | taslak | heyecanli | avatar-heyecanli | 44 | 0 | 0 | 390 | 0 |
| konusma-390-heyecanli | react | heyecanli | avatar-heyecanli | 43 | 0 | 0 | 390 | 0 |
| konusma-390-masalci | taslak | masalci | avatar-masalci | 44 | 0 | 0 | 390 | 0 |
| konusma-390-masalci | react | masalci | avatar-masalci | 43 | 0 | 0 | 390 | 0 |
| konusma-390-tasarim | taslak | tasarim | avatar-tasarim-kadin | 49 | 0 | 0 | 390 | 0 |
| konusma-390-tasarim | react | tasarim | avatar-tasarim-kadin | 46 | 0 | 0 | 390 | 0 |
| konusma-1440 | taslak | tasarim | avatar-tasarim-kadin | 42 | 0 | 0 | 1440 | 0 |
| konusma-1440 | react | tasarim | avatar-tasarim-kadin | 44 | 0 | 0 | 1440 | 0 |

### Bütün sayfa: taslak | React

| taraf | genişlik | ilk ekran kelime | sayfa kelime | sayfa boyu px | ekran | açılışta aktarılan | kaydırınca aktarılan | açılışta mp3 | sonda mp3 | scrollWidth | dış istek | konsol |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| taslak | 390 | 19 | 260 | 4044 | 4.79 | 136.8 KB | 136.8 KB | 0 | 0 | 390/390 | 0 | 0 |
| taslak | 1440 | 20 | 252 | 4044 | 4.49 | 219 KB | 219 KB | 0 | 0 | 1440/1440 | 0 | 0 |
| react | 390 | 19 | 261 | 4067 | 4.82 | 268.4 KB | 268.4 KB | 0 | 0 | 390/390 | 0 | 0 |
| react | 1440 | 20 | 253 | 4044 | 4.49 | 350.5 KB | 350.5 KB | 0 | 0 | 1440/1440 | 0 | 0 |

Bölüm başına kelime, taslak 390: ust 19, nasil 31, bolum--video 5, repertuvar 40, klon 49, yerel 39, kur 74, ayak 3

Bölüm başına kelime, react 390: ust 19, nasil 31, bolum--video 5, repertuvar 40, klon 49, yerel 38, kur 75, ayak 4

React 390 inen dosyalar (KB): fonts/geist-latin.woff2 28.9; fonts/geist-latin-ext.woff2 16.4; assets/index-CNIb_euk.js 114.8; assets/index-Cf9jMt1_.css 12.6; assets/SesVerSite-uRHHZeVh.js 11.3; assets/SesVerSite-CwNi3WRK.css 4.2; 127.0.0.1:4872/favicon.svg 1.0; sesver/newsreader-baslik.woff2 29.1; sesver/familjen-grotesk.woff2 20.2; sesver/sesver-tanitim-1.4.0-kapak-960.webp 28.1

### Ses akışı, ilk ekran (React)

| genişlik | açılışta mp3 | 1 sunucu | 2 belgesel | 3 belgesel yine | 4 tasarlanan Enter | 5 tasarlanan Boşluk | 6 masalcı | inen mp3 | konsol |
|---|---|---|---|---|---|---|---|---|---|
| 390 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=tasarim çalan=tasarim | basılı=- çalan=- | basılı=masalci çalan=masalci | avatar-heyecanli → avatar-belgesel → avatar-tasarim-kadin → avatar-masalci | 0 |
| 1440 | 0 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=tasarim çalan=tasarim | basılı=- çalan=- | basılı=masalci çalan=masalci | avatar-heyecanli → avatar-belgesel → avatar-tasarim-kadin → avatar-masalci | 0 |

### Sayfada akış ve video (React)

| genişlik | adımlar (basılı / çalan / video) | inen mp3 | konsol |
|---|---|---|---|
| 390 | ilk ekran belgesel: belgesel/belgesel; #nasil masalcı: ornek-masalci/ornek-masalci; #klon klon: klon/klon; #klon kaynak Enter: kaynak/kaynak; kaynak Boşluk: -/-; #nasil belgesel: ornek-belgesel/ornek-belgesel; video oynat düğmesi: -/- video=oynuyor; #nasil sunucu (video oynarken): ornek-heyecanli/ornek-heyecanli video=durdu; video yeniden oynat (ses çalarken): -/- video=oynuyor | avatar-belgesel → demo-masalci → klon-demo → kaynak-ses → demo-belgesel → demo-heyecanli | 0 |
| 1440 | ilk ekran belgesel: belgesel/belgesel; #nasil masalcı: ornek-masalci/ornek-masalci; #klon klon: klon/klon; #klon kaynak Enter: kaynak/kaynak; kaynak Boşluk: -/-; #nasil belgesel: ornek-belgesel/ornek-belgesel; video oynat düğmesi: -/- video=oynuyor; #nasil sunucu (video oynarken): ornek-heyecanli/ornek-heyecanli video=durdu; video yeniden oynat (ses çalarken): -/- video=oynuyor | avatar-belgesel → demo-masalci → klon-demo → kaynak-ses → demo-belgesel → demo-heyecanli | 0 |

### Hareket azaltma (React, tasarlanan ses konuşurken)

| kip | genişlik | 0,9 sn arayla hareket izi aynı | çalan | konsol |
|---|---|---|---|---|
| reduce | 390 | evet | tasarim | 0 |
| reduce | 1440 | evet | tasarim | 0 |
| hareketli (sınamanın ayırt ettiği) | 390 | hayır (hareket var) | - | 0 |

### Diller (React, 390)

| dil | ilk ekran kelime | html lang/dir | h1 | scrollWidth/innerWidth | konuşurken çalan | sayfa kelime | sayfa boyu | konsol |
|---|---|---|---|---|---|---|---|---|
| en | 25 | en/ltr | What you write becomes speech. | 390/390 | heyecanli | 361 | 4194 | 0 |
| ar | 23 | ar/rtl | ما تكتبه يصير صوتًا. | 390/390 | heyecanli | 323 | 3848 | 0 |

Dil seçici (tr → de → tr): tr (parametresiz, h1 "Yazdığın, sese dönüşsün.", sw 390/390) → de (?lang=de, h1 "Was du schreibst, wird zu Sprache.", sw 390/390) → tr (parametresiz, h1 "Yazdığın, sese dönüşsün.", sw 390/390); konsol 0

### Ağırlık ve kelime: bugünkü canlı | React (yerel derleme)

| sayfa | genişlik | açılışta aktarılan (ses/video hariç) | kaydırınca aktarılan | dosya sayısı | sayfa kelime (sonuna kadar) | dış istek |
|---|---|---|---|---|---|---|
| canlı (tr) | 390 | 271.4 KB | 271.4 KB | 14 | 428 | static.cloudflareinsights.com |
| React (tr) | 390 | 268.4 KB | 268.4 KB | 10 | 261 | 0 |
| canlı (tr) | 1440 | 353.5 KB | 353.5 KB | 14 | 377 | static.cloudflareinsights.com |
| React (tr) | 1440 | 350.5 KB | 350.5 KB | 10 | 253 | 0 |
| canlı (en) | 390 | 248.4 KB | 248.4 KB | 14 | 597 | static.cloudflareinsights.com |
| React (en) | 390 | 243.4 KB | 243.4 KB | 11 | 361 | 0 |

### Ad satırı ile tasvir hizası (React, 390; konuşan tasvir ve kehribar adın yazısının yatay merkezi)

| dil | konuşan | tasvir merkezi px | vurgulanan ad | ad yazısının merkezi px | fark px | aynı sütun |
|---|---|---|---|---|---|---|
| ar (rtl) | belgesel | 70.1 | belgesel (راوي الأفلام الوثائقية) | 70.1 | 0.0 | evet |
| ar (rtl) | heyecanli | 153.4 | heyecanli (المقدّم المتحمّس) | 153.4 | 0.0 | evet |
| ar (rtl) | masalci | 236.6 | masalci (الحكواتي العجوز) | 236.6 | 0.0 | evet |
| ar (rtl) | tasarim | 319.9 | tasarim (الصوت المصمَّم) | 319.8 | -0.1 | evet |
| en (ltr) | belgesel | 70.1 | belgesel (Documentary Narrator) | 70.1 | 0.0 | evet |
| en (ltr) | heyecanli | 153.4 | heyecanli (Excited Host) | 153.4 | 0.0 | evet |
| en (ltr) | masalci | 236.6 | masalci (Old Storyteller) | 236.6 | 0.0 | evet |
| en (ltr) | tasarim | 319.9 | tasarim (Designed voice) | 319.9 | 0.0 | evet |
| tr (ltr) | belgesel | 70.1 | belgesel (Belgesel Anlatıcı) | 70.1 | 0.0 | evet |
| tr (ltr) | heyecanli | 153.4 | heyecanli (Heyecanlı Sunucu) | 153.4 | 0.0 | evet |
| tr (ltr) | masalci | 236.6 | masalci (Yaşlı Masalcı) | 236.6 | 0.0 | evet |
| tr (ltr) | tasarim | 319.9 | tasarim (Tasarlanan ses) | 319.8 | -0.1 | evet |

AR dört adın yazı merkezi (soldan): belgesel 70.1 px (راوي الأفلام الوثائقية), heyecanli 153.4 px (المقدّم المتحمّس), masalci 236.6 px (الحكواتي العجوز), tasarim 319.8 px (الصوت المصمَّم)

### Alt bilgi (React, 390)

- tr: HamaratLabs → /, Gizlilik → /sesver/gizlilik/, GitHub → https://github.com/hamarat52/sesver; görünür True, sw 390/390
- en: HamaratLabs → /, Privacy → /sesver/privacy/, GitHub → https://github.com/hamarat52/sesver; görünür True, sw 390/390

### Diğer sayfalar: eski derleme | yeni derleme

| sayfa | genişlik | eski konsol | yeni konsol | eski sw/iw | yeni sw/iw | eski boy | yeni boy |
|---|---|---|---|---|---|---|---|
| / | 390 | 0 | 0 | 390/390 | 390/390 | 6727 | 6727 |
| / | 1440 | 0 | 0 | 1440/1440 | 1440/1440 | 5418 | 5418 |
| /uretiyorum | 390 | 0 | 0 | 390/390 | 390/390 | 5775 | 5775 |
| /uretiyorum | 1440 | 0 | 0 | 1440/1440 | 1440/1440 | 4699 | 4699 |
| /wingwire | 390 | 0 | 0 | 390/390 | 390/390 | 4183 | 4183 |
| /wingwire | 1440 | 0 | 0 | 1440/1440 | 1440/1440 | 4970 | 4970 |
| /titimer | 390 | 0 | 0 | 390/390 | 390/390 | 7643 | 7643 |
| /titimer | 1440 | 0 | 0 | 1440/1440 | 1440/1440 | 5955 | 5955 |
