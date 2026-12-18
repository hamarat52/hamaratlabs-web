---
name: etkilesimli-sunum
description: Use when the user wants a presentation, talk, lesson or pitch deck. Builds an animated web presentation with a QR audience page, live word cloud and a synced presenter/controller screen, after interviewing the user first.
---

# Etkileşimli Web Sunumu (Hamarat Labs)

Hazırlayan: Hamarat Labs · hamaratlabs.com/ogretici/etkilesimli-sunum
Kaynak: "Şiirde Hakikat, Zekâda Yapaylık" sunumu (okulda, edebiyat + yapay zekâ kulübü). Program kullanmadan, tamamen kodla yapıldı.

Bu skill ile kullanıcıya **tarayıcıda açılan, animasyonlu, izleyicinin telefonundan katıldığı** bir sunum kurarsın:

1. **Sunum ekranı:** Projeksiyona yansıyan, tam ekran, adım adım ilerleyen slaytlar. Her slaytın kendine özel animasyonu var.
2. **İzleyici sayfası:** İzleyici ekrandaki QR'ı okutur, telefonunda açılan sayfaya bir kelime ya da kısa cevap yazar. Cevap anında sunum ekranında belirir (kelime bulutu, oylama çubuğu vb.).
3. **Konuşmacı (kontrolcü) ekranı:** Konuşmacının bilgisayarında ikinci pencere. Geçen süre, şu anki ve sonraki slayt, konuşmacı notu, gelen cevaplar ve sunumu ileri/geri götürme. Sunum ekranıyla senkron çalışır.
4. **Yayın kopyası:** İsteğe bağlı. Sunum bir linkle açılır, karşı tarafta hiçbir program gerekmez.

## EN ÖNEMLİ KURAL: Önce sor, sonra üret

Bu skill'in farkı şu: **sunumu kullanıcının kendi konusundan, kendi izleyicisinden ve kendi mesajından üretirsin.** Sormadan üretilen sunum "yapay zekâ işi" gibi görünür: genel başlıklar, her slaytta üç madde, stok ikonlar, mor-mavi gradyan, "Giriş / Gelişme / Sonuç". Bunu YAPMA.

- 1. Aşama bitmeden tek satır kod yazma, tek slayt metni üretme.
- Kullanıcının cevaplarında olmayan bir bilgiyi (rakam, alıntı, isim, tarih, kaynak) sunuma ya da konuşmacı notuna koyma. Gerekirse sor ya da `[DOLDUR: ...]` diye bırak (ekranda görünen bir yer tutucu kutu olarak) ve sonda listele.
- Kullanıcının rakamından **kesin olarak türetilen** sayı serbest (ör. 1.392.000 / 12.742 = 109). İşlemi ekranda ya da notta göster, planda "türetilen" diye listele. Ara değer, zaman ekseni ya da tahmin uydurmak yasak.
- Kullanıcının rakamları kendi içinde çelişiyorsa ekranda onun rakamını bırak, notta `[KONTROL: ...]` yaz ve 2. aşamada sor.
- Cevap kısa ya da genelse ("yapay zekâ hakkında bir sunum") derinleştir: "Bu sunumdan çıkınca izleyici neyi farklı düşünsün?" gibi tek bir takip sorusu sor.

## 1. AŞAMA: SORULAR

Soruları **tek mesajda, numaralı ve kısa** sor. Her sorunun yanına önerdiğin varsayılanı parantez içinde yaz, böylece kullanıcı "varsayılan olsun" diyebilir. Cevaplardan sonra belirsiz kalan **en fazla 3** şeyi ayrıca sor.

**A. İzleyici ve amaç**
1. **Kim dinleyecek?** Kaç kişi, yaş/rol, konuya ne kadar hâkimler? (ör. 40 lise öğrencisi, konuya yabancı)
2. **Ortam:** Sınıf, salon, toplantı odası, online? Projeksiyon/TV/akıllı tahta var mı? İzleyici telefonla Wi-Fi'dan mı, mobil veriden mi bağlanacak? (Mobil veri ya da okul/kurum Wi-Fi'ı varsa QR için internetten erişilen adres gerekir: tünel ya da sabit alan adı.)
3. **Süre:** Toplam kaç dakika, soru-cevap dahil mi? (varsayılan: 15 dk konuşma + 5 dk soru)
4. **Tek cümlelik mesaj:** Sunum bitince izleyici neyi düşünsün, hissetsin ya da yapsın? (Bunu cevaplamadan devam etme.)
5. **Sen kimsin bu sunumda?** Öğretmen, danışman, ekip lideri, öğrenci, kurucu? Hangi tonda konuşursun: sakin/akademik, samimi/esprili, ikna edici?

**B. İçerik**
6. **Elindeki malzeme:** Notlar, metinler, veriler, görseller, logolar, daha önceki sunum, makale, şiir, ürün ekranları... Dosya yolunu ver ya da yapıştır. (Yoksa: "Konuyu ve 3-5 ana fikrini yaz.")
7. **Ana bölümler:** Aklındaki 3-6 durak ne? Bilmiyorsan "sen öner" de; ben önerip onayına sunarım.
8. **Somut örnekler:** Anlatacağın gerçek bir hikâye, vaka, deney, rakam ya da karşılaştırma var mı? (Sunumu ezber olmaktan kurtaran şey bunlar.)
9. **Kaçınılacaklar:** Söylememem, göstermemem gereken bir şey var mı? (kurum adı, kişisel veri, hassas konu)

**C. Etkileşim (QR)**
10. **İzleyiciye ne soralım?** Sunumun hangi anında, hangi soruyu soralım? Cevap türü ne olsun: tek kelime (kelime bulutu), çoktan seçmeli (oylama), sayı tahmini (dağılım + gerçek değer), kısa cümle (soru duvarı)? (varsayılan: açılışta 1 tek kelimelik soru + ortada 1 oylama ya da tahmin)
11. **Cevaplar ne olacak?** Sadece ekranda mı görünsün, yoksa sonra bir slaytta karşılaştıralım mı? (ör. "izleyicinin yorumu vs. yapay zekânın yorumu")

**D. Görünüm ve teknik**
12. **Görsel dil:** Kurum renkleri ya da logo var mı? Hangi his: sade-akademik, sıcak-kâğıt dokusu, koyu-teknolojik, oyunbaz? Beğendiğin bir site, afiş ya da sunum örneği? (varsayılan: içerikten türetilmiş tek ana renk + nötr zemin)
13. **Animasyon yoğunluğu:** Az ve zarif mi, yoksa sahne sahne anlatan güçlü animasyonlar mı? (varsayılan: her slaytta bir anlamlı hareket, süs yok)
14. **Sunum bilgisayarı:** İşletim sistemi, Node.js kurulu mu, ikinci ekran (projeksiyon) var mı? Sunumu internetsiz açabilmen gerekiyor mu?
15. **Yayın:** Sonra bir linkle paylaşılsın mı? Kendi siten ya da GitHub Pages/Netlify gibi bir yer var mı? (varsayılan: önce yalnız bilgisayarda)

## 2. AŞAMA: HİKÂYE PLANI (onay bekle)

Cevaplara göre **en fazla bir sayfa** plan yaz ve onay bekle:

- **Mesaj:** 4. sorudaki tek cümle (kullanıcının kelimeleriyle).
- **Akış tablosu:** Her slayt için: numara · süre (sn) · ekranda ne var · konuşmacı ne söylüyor (1 cümle) · **animasyon fikri** · etkileşim var mı. Toplam süre 3. soruya uymalı.
- **Etkileşim anları:** Hangi slaytta hangi soru, cevap türü, ekranda nasıl görünecek, sonra nerede kullanılacak. Telefonu olmayanlar için konuşmacının "elle ekle" ile sözlü cevap toplaması plana yazılsın.
- **QR adresi kararı:** 2. sorudaki ağ cevabına göre: mobil veri ya da kurum Wi-Fi'ı varsa tünel ya da sabit alan adı zorunlu; aynı ev/ofis Wi-Fi'ı ise yerel IP yeterli. Yedek her zaman yazılsın.
- **Görsel dil:** 1 ana renk + 1 vurgu, 2 yazı tipi (başlık/metin), zemin dokusu. Neden bu konuya uyduğu (1 cümle).
- **Eksikler:** Kullanıcıdan gelmesi gereken dosya/bilgi listesi (`[DOLDUR]`).

Animasyonu süs olarak değil **anlatı aracı** olarak düşün. Hareketi "şu buton şuradan şuraya gelsin" diye değil, neyi anlattığıyla yaz:
- Kötü: "Başlık fade-in olsun."
- İyi: "İnternetin arşivlenmesi: ekranda akan metin satırları hızlanır, KB → MB → GB → PB sayacı tırmanır, sonra hepsi tek bir bloğa sıkışıp kilitlenir. Üstünde 'eğitim kesim noktası' yazar. Bu, modelin neden yeni bilgiyi bilmediğini tek görüntüde anlatır."
- Her animasyon için giriş (in), bekleme ve çıkış (out) düşün; sahne geçişleri konuşmacının tıklamasıyla adım adım ilerlesin.

## 3. AŞAMA: KURULUM (onaydan sonra)

Ayrıntılı mimari ve kod iskeletleri: `references/mimari.md`. Kalite ölçütleri: `references/kalite.md`. İkisini kurulumdan önce oku; mimari.md sonundaki "Gerçek testlerden çıkan tuzaklar" bölümünü atlama.

Özet mimari:
- **Tek proje klasörü**, dışa bağımlılık az. Varsayılan yığın: React + `motion` (animasyon) + esbuild (derleme) + bağımlılıksız Node `http` sunucusu. Kullanıcının bilgisayarında Node yoksa: tek HTML + vanilla JS + CSS animasyonları (aynı üç ekran, sunucu yine Node ya da hiç yoksa yalnız yerel mod).
- **Üç sayfa, aynı köken:** `/` sunum, `/konusmaci/` kontrolcü, `/k/` izleyici (QR'ın açtığı sayfa).
- **Senkron:** Sunum ↔ konuşmacı ekranı aynı tarayıcıda `BroadcastChannel` ile (internet gerekmez). İzleyici cevapları sunucuya `POST /api/gonder`, sunum ve konuşmacı ekranı `GET /api/akis` (SSE) ile canlı alır.
- **QR:** `qrcode-generator` ile ekranda çizilir; adres çalışma anında belirlenir: sabit alan adı > `cloudflared` hızlı tünel > aynı Wi-Fi'daki yerel IP. Konuşmacı ekranında hangi adresin kullanıldığı görünür ve değiştirilebilir.
- **Gezinme:** → / boşluk / PageDown ileri (adım adım), ← geri, F tam ekran, S konuşmacı ekranını aç. Slayt ve adım konumu URL hash'inde (`#7.2`), yenileyince kaldığı yerden açılır.
- **Yedekler:** İnternet yoksa yerel Wi-Fi QR'ı; o da yoksa konuşmacı ekranında "elle cevap ekle". Sunum bunlardan hiçbiri olmadan da baştan sona oynar.

Kurulum sırası (her adımdan sonra bir satır durum yaz: ne yapıldı, nasıl doğrulandı, sonuç):
1. Proje iskeleti + derleme komutu (`npm run dev`, `npm run derle`).
2. Deck motoru: slayt listesi, adım sistemi, ölçeklenen 1920×1080 sahne, gezinme, hash.
3. İçerik dosyası (`src/icerik.ts`): bütün metinler tek yerde, kullanıcının cevaplarından.
4. Slaytlar: önce iskelet (metin doğru mu), sonra her slaytın animasyonu.
5. Konuşmacı ekranı: süre, şimdiki/sonraki önizleme, not, canlı panel.
6. Sunucu + izleyici sayfası + canlı kelime bulutu/oylama.
7. QA (aşağıda) ve kullanıcıya prova talimatı.

## 4. AŞAMA: DOĞRULA ("bitti" demeden)

- Derleme hatasız, tip denetimi temiz.
- Tarayıcı otomasyonuyla (Playwright ya da puppeteer) her slaytın her adımından ekran görüntüsü al; kendin bak: taşan yazı, üst üste binen öğe, okunmayan kontrast, boş slayt var mı?
- Yazı boyutu: projeksiyonda en arka sıradan okunmalı (1920×1080 sahnede gövde metni ≥ 34 px, başlık ≥ 64 px). Kontrast ≥ 4.5:1.
- Canlı test: sunucuyu aç, izleyici sayfasından 5 farklı cevap gönder (biri boş, biri çok uzun, biri tekrar), bulutun ve konuşmacı ekranının anında güncellendiğini gör. Aynı cihazdan ikinci gönderim ve kapalı soruya gönderim reddediliyor mu?
- `DOLDUR` aramasının sonucunu rapora yaz. Test için girilen örnek cevapları sil, etkinlikte bulut boş başlasın.
- **Kullanıcıya prova maddesi:** QR'ı kendi telefonuyla, Wi-Fi kapalıyken (mobil veriyle) okut. Bilgisayarın güvenlik duvarı (macOS "gelen bağlantılar", Windows "Özel ağ" izni) Node'u engelliyorsa yerel IP hiç açılmaz; sunucu açılışta bunu kendisi denesin ve konuşmacı ekranında uyarsın.
- Senkron testi: konuşmacı ekranından ileri git, sunum ekranı da gitti mi? Süre sayacı doğru mu?
- Süre: akış tablosundaki toplam süre 3. sorudaki süreyi aşmıyor mu?
- Sonuç raporu: açılış komutu, tuşlar, etkinlik günü kontrol listesi, `[DOLDUR]` kalanlar, ekran görüntülerinin yolu.

## ÇALIŞMA KURALLARI

1. Bilmediğini uydurma; kütüphane API'sini emin değilsen belgesinden kontrol et.
2. İzleyiciden kişisel veri toplama (isim, e-posta yok). Cevaplar yalnız kelime/sayı; tekrar gönderimi engellemek için rastgele cihaz kimliğinin özeti yeter.
3. Yönetim işlemleri (bulutu sıfırla, cevap sil, aktif soruyu değiştir) yalnız konuşmacının bilgisayarından yapılabilsin; tünelden gelen istekle yapılamasın. İzleyici girdisini normalleştir (kırp, uzunluk sınırı, küfür/HTML engeli).
4. Para harcatma: ücretli servis gerekiyorsa önce fiyatını ve ücretsiz alternatifini söyle.
5. Yayınlamadan, bir yere yüklemeden önce onay al.
6. Sade Türkçe konuş (kullanıcı başka dil kullanıyorsa onun dilinde). Teknik terimi ilk geçtiği yerde bir cümleyle açıkla.

---

<!-- references/mimari.md -->
# Mimari ve kod iskeletleri

Bu dosya, "Şiirde Hakikat, Zekâda Yapaylık" sunumunda gerçekten çalışan yapının sadeleştirilmiş hâlidir. Birebir kopyalamak zorunda değilsin; kullanıcının bilgisayarına ve sunumuna göre uyarla.

## Klasör yapısı

```
sunum/
  package.json          scripts: dev, derle, etkinlik, test
  araclar/derle.mjs     esbuild: 3 giriş -> dist/ (IIFE, göreli yollar; file:// ile de açılır)
  sunucu/sunucu.mjs     bağımlılıksız Node http: dist/ + /k + /api/*
  ortak/normal.mjs      izleyici cevabını normalleştirme (sunucu ve istemci aynı kuralı kullanır)
  src/
    icerik.ts           BÜTÜN metinler burada (slayt metni, konuşmacı notu, sorular)
    giris-sunum.tsx     /           sunum ekranı
    giris-konusmaci.tsx /konusmaci/ kontrolcü
    giris-mobil.tsx     /k/         izleyici sayfası (telefon)
    sunum/Deck.tsx      sahne ölçekleme, adım sistemi, gezinme
    sunum/slaytlar.ts   slayt listesi: { id, bilesen, adim, sureSn, not, atlanabilir? }
    sunum/gezinme.ts    hash <-> konum, tuşlar, BroadcastChannel mesajları
    canli/depo.ts       canlı durum: sunucu varsa SSE, yoksa localStorage + BroadcastChannel
    canli/Bulut.tsx     kelime bulutu
  veri/                 canlı cevapların yedeği (bulut.json), gitignore
  testler/              node --test + tarayıcı testleri
```

## Sahne ve adımlar

- Tasarımı sabit **1920×1080** sahnede yap; `transform: scale(min(innerWidth/1920, innerHeight/1080))` ile ekrana sığdır, ortala, kenarda zemin rengi. Böylece her projeksiyonda aynı görünür.
- Her slaytın `adim` sayısı var. Ok tuşu önce slayt içindeki adımı ilerletir, adımlar bitince sonraki slayta geçer. Konum: `#<slayt>.<adim>` (ör. `#7.2`).
- Slayt bileşeni `adim` prop'unu alır, animasyonları ona bağlar (`motion` ile `animate={adim >= 2 ? "goster" : "gizle"}`).
- `prefers-reduced-motion` açıksa animasyonları kısalt, içerik yine görünsün.

## Gezinme ve konuşmacı senkronu (BroadcastChannel)

```ts
export const KANAL = "sunum.v1";
type Mesaj =
  | { tip: "konum"; hash: string }        // sunum -> konuşmacı: şu an buradayım
  | { tip: "git"; hash: string }          // konuşmacı -> sunum: şuraya git
  | { tip: "komut"; eylem: "ileri" | "geri" }
  | { tip: "selam" };                     // yeni açılan pencere konum ister
// Gelen her mesajı doğrula (tip ve hash biçimi /^#\d{1,3}(\.\d{1,2})?$/), bilinmeyeni yok say.
```

Sunum penceresi her konum değişiminde `konum` yayınlar. Konuşmacı ekranı açılınca `selam` gönderir, sunum cevap verir. Konuşmacı ekranında tuşlar da çalışır ve `komut` gönderir. Sunum kendi gezinme kuralıyla uygular, böylece adım mantığı tek yerde kalır.

## Konuşmacı (kontrolcü) ekranı: sunumun yıldızı

Asgari içerik:
- **Süre:** başlat/duraklat/sıfırla. Geçen süre + plana göre "şu an olman gereken slayt" (sapma varsa renk: yeşil/sarı/kırmızı). Süreyi `localStorage`'da tut, sayfa yenilense de kaybolmasın.
- **Şimdiki ve sonraki slayt:** gerçek bileşenin küçültülmüş önizlemesi (aynı bileşeni `scale` ile çiz, ekran görüntüsü değil).
- **Konuşmacı notu:** büyük, okunur, bu slayt için.
- **Canlı panel:** kaç kişi cevap verdi, cevap listesi (en sık en üstte), tek cevabı kaldır, bu soruyu sıfırla, elle cevap ekle, QR adresi ve tercihi (sabit adres / tünel / yerel Wi-Fi).
- **İleri/geri düğmeleri** ve slayt listesine tıklayıp gitme.

## Canlı sunucu (bağımlılıksız Node)

```js
// sunucu/sunucu.mjs (özet)
import { createServer } from "node:http";
const akislar = new Set();               // SSE bağlantıları
const durum = { aktif: null, oturumlar: {} }; // oturum: { kisi, kelimeler: Map, cihazlar: Map }

function yayinla() { const v = `event: durum\ndata: ${JSON.stringify(anlik())}\n\n`; for (const r of akislar) r.write(v); }

createServer(async (req, res) => {
  const yol = new URL(req.url, "http://x").pathname;
  if (yol === "/api/akis") {             // SSE
    res.writeHead(200, { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" });
    res.write(`retry: 2000\nevent: durum\ndata: ${JSON.stringify(anlik())}\n\n`);
    akislar.add(res); req.on("close", () => akislar.delete(res)); return;
  }
  if (yol === "/api/gonder" && req.method === "POST") {
    // govdeyi oku (en fazla 2 KB), normallestir(kelime), cihaz kimliği: localStorage id + HttpOnly çerez özeti
    // aynı cihaz aynı soruya ikinci kez -> 409; geçersiz -> 422; tamam -> say, kaydet (veri/bulut.json, atomik yaz), yayinla()
  }
  if (yol.startsWith("/api/yonetim/")) {
    // YALNIZ yerel: req.socket.remoteAddress loopback OLMALI ve cf-ray / cf-connecting-ip / x-forwarded-for başlığı OLMAMALI
    // (tünelden gelen istek de loopback'ten girer ama bu başlıkları taşır)
  }
  // statik: dist/ (yol normalize, dist dışına çıkma yok), /k -> dist/k/index.html
}).listen(PORT, "0.0.0.0");
setInterval(() => { for (const r of akislar) r.write(": ping\n\n"); }, 15000); // proxy'ler bağlantıyı kesmesin
```

- SSE kesilirse istemci 2 sn'de bir `/api/durum` yoklasın; bağlantı dönünce SSE'ye geçsin.
- Dış adres seçimi: `DIS_ADRES` verilmişse o; `--tunel` ile `cloudflared tunnel --url http://localhost:PORT` (hızlı tünel, hesap gerekmez; ağ kısıtlıysa `--protocol http2`) çıktısından `https://*.trycloudflare.com` adresini yakala; ikisi de yoksa `os.networkInterfaces()` ile yerel IPv4 (aynı Wi-Fi). Seçilen adres `/api/durum` içinde dönsün, QR onu çizsin.

## İzleyici sayfası (/k)

- Telefonda tek ekran: sorunun metni (sunumdaki aktif soru), tek giriş kutusu, büyük gönder düğmesi, gönderince teşekkür + "ekrana bak".
- Gönderim sonrası aynı soru için tekrar göndermeyi kapat (409'u nazikçe göster).
- Hafif olsun: yazı tipi yükleme yok ya da tek alt küme; 3G'de 2 sn'de açılmalı.
- `meta robots noindex`, `referrer no-referrer`.

## Kelime bulutu

- Sıklık → boyut (en sık en büyük, 4-5 kademe), kelime genişliğini canvas `measureText` ile ölç, çakışmasız spiral yerleşim.
- Yeni kelime "mürekkep gibi" belirsin (opacity + blur + hafif ölçek), diğerleri yaylı (spring) hareketle yeni yerlerine kaysın. Hiçbir şey zıplayıp titremesin.
- Yazı tipleri yüklenince (`document.fonts.ready`) yerleşimi yeniden ölç.
- 0 cevapta boş ekran değil: soru büyük, altında QR ve "ilk cevabı sen yaz".

## Normalleştirme (ortak/normal.mjs)

Kırp, çoklu boşluğu teke indir, Unicode NFC, `toLocaleLowerCase(dil)`, en fazla N kelime (tek kelimelik soruda 1-3), en fazla 40 karakter, HTML/URL reddet, basit küfür listesi. Sunucu ve istemci aynı fonksiyonu kullansın; testle kilitle.

## Derleme ve yayın

- `npm run derle`: `dist/` (sunum + konuşmacı + izleyici).
- `npm run etkinlik`: derle + sunucuyu sabit adres/tünel ile aç + sunum ve konuşmacı pencerelerini aç.
- `npm run yayin`: `dist-yayin/` statik kopya: konuşmacı ekranı ve notlar YOK, canlı slaytlar son kaydedilen cevapları (ya da "canlı sunumda yapıldı" notunu) gösterir. Alt klasörde çalışması için bütün yollar göreli.
- Çevrimdışı yedek: `dist/` zip'i; çift tıkla `index.html` açılır (canlı kısım yerel modda).

## Soru türleri ve aktif soru

- Soru tanımları `ortak/sorular.mjs` içinde durur (sunucu doğrulama için okur; `src/icerik.ts` oradan alır): `{ id, slayt, tur: "kelime" | "oylama" | "sayi" | "cumle", metin, secenekler?: [{id, metin}], birim?, gercek? }`.
- **Oylama:** sunucu yalnız listedeki seçenek id'sini kabul eder (değilse 422); seçenekler 0 oyla hazır gelir, sıra hep tanım sırası (çubuklar yer değiştirmez). Konuşmacı ekranında el kaldırma için +1/-1.
- **Sayı tahmini:** Türkçe girişi kabul et (ondalık virgül, binlik nokta, "25 m" gibi birim soneki); aralık sütunlarıyla dağılım çiz, sonraki adımda gerçek değeri işaretle, en yakın tahmini ve ortancayı göster.
- **Yaşam döngüsü:** Sunum penceresi soru slaytına girince o soruyu açar; soru bir sonraki soru açılana kadar açık kalır; kapalı soruya gönderim 423. Telefonlar SSE ile sayfa yenilemeden yeni soruya geçer. Aktif soruyu YALNIZ ana sunum penceresi değiştirir, konuşmacı önizlemesi değiştirmez.

## Gerçek testlerden çıkan tuzaklar (iki farklı konuda denendi)

- **Port:** `PORT` adı başka araçlarla çakışabilir; `SUNUM_PORT` kullan.
- **Yerel IP:** `os.networkInterfaces()` sanal arayüzleri de döndürür (VM, WSL, Tailscale/utun, 100.64/10). `en*`, `wlan*`, `Wi-Fi`, `Ethernet` adlılarını öne al, hepsini konuşmacı ekranında seçilebilir yap. Güvenlik duvarı kendi IP'sine bile bağlantıyı kesebilir: açılışta kendi yerel adresine istek at, olmazsa uyar.
- **Yönetim uçları:** loopback + proxy başlığı yok kontrolüne ek olarak özel `x-yonetim: 1` başlığı zorunlu olsun (CSRF'e karşı).
- **Cihaz kuralı:** localStorage kimliği ve HttpOnly çerez özetinin ikisini de sakla; ikisinden biri görüldüyse 409. Kişi sayısı ayrı sayaç.
- **Sondaki eğik çizgi:** `/k` ve `/konusmaci` adreslerini `/k/` ve `/konusmaci/` adresine 301 ile yönlendir; yoksa göreli betik yolu kökten istenir ve sayfa boş açılır.
- **İzleyici sayfası React'siz:** düz HTML + küçük JS (birkaç KB). React paketi ~375 KB, mobil veride yavaş.
- **Konuşmacı önizlemesi:** önizlemede slayt son hâlini çizsin (animasyonları atla: `MotionGlobalConfig.skipAnimations` ya da `onizleme` prop'u); canvas/rAF ve zamanlayıcılı slaytlar yoksa boş kalır. Önizleme yan etki (soru açma, sayaç) üretmez.
- **Yazı tipleri çevrimdışı:** `@fontsource` woff2 dosyalarını göm; Türkçe için `latin` ve `latin-ext` alt kümelerinin ikisi de gerekir (ı latin'de, ğ ve ş latin-ext'te). file:// yedeğinde `link rel=preload crossorigin` kullanma (CORS hatası), fontu yalnız CSS'ten yükle.
- **Windows uyumu:** npm betiklerinde kabuk sözdizimi (`&`, `open`) yok; her şey Node betiği. Test: `node --test "testler/*.test.mjs"`.
- **Akıllı tahta:** dokunarak gezinme (sağ yarı ileri, sol kenar geri).
- **Okunurluk denetimi otomatik olsun:** her adımda DOM'u gez, sahnedeki 34 px altı yazıyı, sahne dışına taşan ve `clip-path`/`overflow` içinde kesilen metni raporla (gözle bakmak kesilen etiketleri kaçırıyor). QR adresi ve küçük eksen etiketleri istisna listesinde; konuşmacı ekranı muaf.
- **Tarayıcı otomasyonu:** SSE açıkken `networkidle0` dolmaz; `load` + sabit bekleme kullan. Arka plan sekmesi animasyonları dondurur: Chrome'u `--disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows` ile aç, konuşmacı ekranını `window.open` ile ayrı pencerede aç. BroadcastChannel testi için iki sayfa aynı profilde; her sanal izleyici ayrı `BrowserContext`. 409 konsol kaydını hata sayma. Her adımda animasyon süresi kadar bekle.
- **Yayın kopyası:** yalnız toplam sayıları göm, cihaz izi asla. Boş durumda "Cevaplar canlı sunumda toplandı" yaz.

---

<!-- references/kalite.md -->
# Kalite ölçütleri: "yapay zekâ işi" gibi görünmesin

## Yapma
- Her slaytta başlık + 3 madde. Madde listesi bir slaytta en fazla bir kez ve gerçekten liste olan içerik için.
- "Giriş / Gelişme / Sonuç", "Teşekkürler", "Sorularınız?" gibi şablon slaytlar (kapanış, mesajın kendisiyle bitsin).
- Konuyla ilgisiz stok ikonlar, emoji yağmuru, mor-mavi gradyan, cam efekti, her şeyin ortada durduğu düzen.
- Kullanıcının söylemediği rakam, alıntı, tarih, kaynak, "araştırmalar gösteriyor ki".
- Her öğeye aynı fade-in. Anlamı olmayan döndürme, zıplama, parıltı.
- Uzun paragraf. Ekrandaki metin konuşmacının söyleyeceğinin özeti değil, izleyicinin göreceği tek fikir.

## Yap
- **Bir slayt = bir fikir.** Başlık, iddia cümlesi olsun ("Modeller aynı dizeyi seçti" > "Analiz Sonuçları").
- **İçerikten türeyen görsel dil.** Şiir sunumunda kâğıt dokusu, serif yazı, mürekkep gibi beliren kelimeler; veri sunumunda net ızgara, tek vurgu rengi; çocuk atölyesinde büyük şekiller. Rengi ve yazı tipini neden seçtiğini 1 cümleyle söyleyebilmelisin.
- **Kullanıcının kendi malzemesi ekranda.** Kendi metni, kendi verisi, kendi fotoğrafı, kendi logosu. Gerçek alıntıyı tırnak içinde ve kaynağıyla göster.
- **Animasyon bir şey anlatsın:** süreç (adım adım oluşan şema), karşılaştırma (iki sütunun yan yana dolması), ölçek (sayacın tırmanması), dönüşüm (A'nın B'ye dönüşmesi). Hareket konuşmacının tıklamasıyla ilerlesin, konuşmanın ritmine uysun.
- **Hareket dili:** Öğe girişi 250-600 ms, çıkış girişten kısa. Süreç ya da ölçek anlatan hareket (yolculuk, sayaç) 1-3 sn olabilir ve tıklamayla başlar. Ease-out girişte, ease-in çıkışta; yaylı (spring) yerleşimde aşırı sekme yok. Aynı anda en fazla bir ana hareket.
- **Etkileşim sunumun parçası olsun:** İzleyicinin cevabı sonraki slaytta kullanılsın ("Sizin en çok yazdığınız kelime 'yalnızlık'; modellerin en çok yazdığı 'özlem'").
- **Okunurluk:** Gövde ≥ 34 px, başlık ≥ 64 px (1920×1080 sahnede), satır uzunluğu ≤ 60 karakter, kontrast ≥ 4.5:1, rakamlar hizalı (`font-variant-numeric: lining-nums tabular-nums`).
- **Konuşmacı notu her slaytta:** konuşmacının o slaytta söyleyeceği 1-3 cümle ve süre.

## Kendi kendini denetleme (teslimden önce)
1. Ekran görüntülerine bak: Bu sunum başka bir konuya 10 dakikada uyarlanabilir mi? Uyarlanabiliyorsa fazla genel; kullanıcıya özgü malzemeyi artır.
2. Her slayt için: "Bu slayt olmasa izleyici neyi kaçırır?" Cevap yoksa çıkar.
3. Her animasyon için: "Bu hareket neyi anlatıyor?" Cevap yoksa sadeleştir.
4. Rakam ve alıntıların hepsinin kaynağı kullanıcının verdiği malzemede var mı?

## Yaşlı ya da konuya yabancı izleyici
Gövde ≥ 40 px, QR ≥ 380 px, aynı anda tek hareket, hızlı ve küçük öğe yok, jargon yerine kullanıcının kendi kelimeleri.
