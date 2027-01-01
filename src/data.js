import { asset } from './base';

// Dış bağlantılar
export const LINKS = {
  site: 'https://hamaratlabs.com',
  instagram: 'https://www.instagram.com/m.yusuf_hamarat/',
  instagramHandle: '@m.yusuf_hamarat',
  contact: 'https://vialess.me/yusuf-hamarat'
};

// Paylaşıyorum'da gömülen Instagram reels'leri. Yenisini öne çıkarmak için linki buraya ekle.
export const INSTAGRAM_POSTS = [
  'https://www.instagram.com/reel/DhI8mLjxti2/',
  'https://www.instagram.com/reel/DhF6dFuBUT8/',
  'https://www.instagram.com/reel/DefTpcnR46O/',
  'https://www.instagram.com/reel/Dejy2XWtqFx/',
  'https://www.instagram.com/reel/DeksxMdMZ4f/',
  'https://www.instagram.com/reel/Debb4DjR9h5/'
];

export const MENU = [
  { id: 'uretiyorum', label: 'Üretiyorum', hint: 'UYGULAMA MAĞAZASI' },
  { id: 'paylasiyorum', label: 'Paylaşıyorum', hint: 'SOSYAL MEDYA' },
  { id: 'anlatiyorum', label: 'Anlatıyorum', hint: 'EĞİTİCİ İÇERİKLER' }
];

// Aşama etiketleri (kartlar, ürün sayfası, tiTimer sayfası ortak kullanır).
// internal: yalnız iç kullanım için geliştirilen, indirilemeyen ve kaynağı yayımlanmayacak araç.
// shelved: durdurulan proje; sayfası kalır, indirme ya da "yakında" vaadi gösterilmez.
export const STAGE_LABELS = { beta: 'Açık beta', dev: 'Geliştirmede', idea: 'Fikir', live: 'Yayında', internal: 'İç kullanım', shelved: 'Rafa kalktı' };

// Öne çıkanlar: şu an en önde olan uygulamalar.
export const FEATURED = [
  {
    name: 'SesVer',
    stage: 'beta',
    lead: 'Ücretsiz, yerel ve açık kaynak Türkçe ses üretimi ve klonlama. Yazdığını kendi bilgisayarında sese çevirir.',
    points: ['Hazır Türkçe sesler', 'Tarif ederek yeni ses tasarla', 'Kendi sesini klonla, referansı mikrofonla kaydet', "Klonladığın referansı ad verip Ses Kütüphanesi'ne ekle", "Windows'ta uygulamanın içinden tek tıkla güncelle", 'Uzun metinler için üretim kuyruğu, TXT/CSV ile toplu aktarma', 'Bilgisayarında çalışır, buluta gönderilmez', 'NVIDIA ve AMD ekran kartıyla hızlanır', 'Arayüz Türkçe dahil 11 dilde', 'Ücretsiz ve açık kaynak',
      "Hazırlanan 1.4.6'da Windows'ta ses üretimi için gereken bileşen bozulursa uygulama içinden onarılabiliyor. TXT/CSV dosyası da üst çubuktan doğrudan kuyruğa eklenebiliyor. Sürüm henüz yayında değil.",
      "Henüz yayımlanmayan 1.4.7 açılışta yalnız seçili dilin ekranını hazırlıyor. Aynı referans sesle peş peşe üretimde kayıt yeniden işlenmiyor."],
    platform: 'macOS · WINDOWS',
    download: 'https://github.com/hamarat52/sesver',
    downloadLabel: "GitHub'dan indir",
    // Ürünün kendi sitesi (/sesver). AppPage bu alan varsa ürünün renginde ek bir CTA gösterir.
    visitUrl: '/sesver',
    visitLabel: 'Ürünü ziyaret et',
    visitAccent: 'linear-gradient(135deg, #ff5c86 0%, #ff8f1f 100%)'
  },
  {
    name: 'WingWire',
    stage: 'dev',
    lead: "Kendi yapay zekâ ajanına Android'den bağlan: sohbet et, onay ver, gerekince ajan seni arasın.",
    points: ['Ajanınla canlı sohbet', 'Oturumlarına telefondan devam et', 'Ajana dokununca ana sohbeti açılır, öbür sohbetlerine oradan geç', 'İşlemleri tek dokunuşla onayla', 'Gerekince ajan seni arar', 'Ajan akışı: önce seni bekleyenler, sonra çalışanlar ve bitenler; soru kartlarını oradan cevapla', "Ana ekran widget'ları: kota, ajanlar, onay, hızlı mesaj", 'İzle ekranı: seni bekleyen sorular ve takılan ajanlar tek listede, oradan cevapla', 'Yapılacaklar: ajanların sana verdiği işler; Yaptım, Yapamam ya da Ertele', 'Ajanı dürt: mesaja çift dokun, yarım kalan işine devam etsin', 'Koyu tema istersen saate göre kendiliğinden açılır', 'Ayarlar › Bağlantılar: bağlı servislerin durumu, senden beklenenler ve kurulum adımları (kurulum bilgisayarda yapılır)', 'Telefon Hermes\'e WingWire üzerinden bağlanır, Hermes şifresi telefonda tutulmaz', "Galeri'de «Video ekle»: birden çok videoyu tek seferde gönder; her biri ayrı iptal edilir ya da yeniden denenir, uygulama kapansa da sıra kaybolmaz", 'Bağlantı durumu üst barda yazıyla (Ajanlar ekranında yalnız kopunca görünür)', 'Ajanın sohbette gönderdiği dosyayı telefona indir, istersen kopyasını başka klasöre kaydet', "Ajanlar listesinden «Yeni ajan» oluştur; Hermes Desktop'taki gruplar listede de görünür", 'Ayarlar › Pil: Anlık, Dengeli ve Tasarruf profilleri, «Yalnız uygulama açıkken» seçeneği ve seçtiğin pil yüzdesinde açılan düşük güç modu', 'Seçtiğin tarihten beri kullanılmayan alt sohbetleri gizle; ayar WingWire Web ile eşitlenir', 'Sunucu adresleri dokunana kadar gizli kalır', 'Mobil veriyi az harcar: ajan listesinde yalnız değişen ajan iner', "Kendi widget'ını ajanınla konuşarak ya da yazarak kur: hava durumu, su sayacı, tek dokunuşla mesaj; onayladıktan sonra ana ekrana koy", 'Bütün sohbetlerin mesajlarında ara', 'Son mesajını düzenle ve yeniden gönder', 'Ajanın sorusunu bildirimden cevapla', 'Kayıtlı sohbetler: son sohbetlerin şifreli kopyası telefonda durur, beklemeden açılır ve bağlantı yokken de okunur; istemezsen Ayarlar\'dan kapat', 'Ajan ve sohbet listesinde okunmamış cevap sayısı; menüden «Okundu yap» ya da «Okunmadı yap»', 'Yarım kalan mesajın saklanır; telefonda başla, WingWire Web\'de sürdür', "Ajanın gönderdiği 3 MB altı görseller Wi-Fi'da kendiliğinden sohbette görünür, büyükleri dokununca iner", 'Ajan çalışırken de görselli mesaj yaz; işi bitince kendiliğinden gider', 'Ajanlar ekranı sade: liste hemen üstte başlar, bekleyen onay, soru ve işler ile çalışan ajanlar altta tek kartta; kota hapı doğrudan değer gösterir', 'Ajanın Telegram botunu telefondan bağla, kapat, aç ya da kaldır; kapatırken etkilenecek işleri adıyla gösterir', 'Yumuşak ekran geçişleri, kayan alt menü işareti ve alttan inen sayfalar; telefonda animasyon kapalıysa hareket etmez', 'Uygulama kilidi: uygulamayı açarken ya da yalnız onay verirken parmak izi veya ekran kilidi ister', 'Birden çok Hermes sunucusu kaydet, yeniden giriş yapmadan aralarında geç'],
    // 0.4.4 (dec9e0dd): okundu/okunmadı a5266e18. 0.4.5 (a5e13a50): Telegram botu dfedff64. 0.4.7 (48ceba4e): hareketler 7da412d4, 95b65067; Telegram iş listesi 5f4c3398. 0.4.8 (40a62cee): sade Ajanlar üstü ve alt kart 6319e6c2. 2026-12-29.
    // 0.4.2 (f6cd27ca): kayıtlı sohbetler varsayılan açık 2b00b6fb, Wi-Fi'da görsel 99749da3. 0.4.3 (0331ac8e): okunmamış 5eb5089d, ortak taslak.
    // 0.4.3'teki «Uygulamalar» ekranı Yusuf'a özel, siteye yazılmaz. 2026-12-27.
    // 0.4.0 (a032f069): widget kurma 8cfa2f91, arama fdf1572f, düzenleme 043c53fb, bildirim 3f1bb36f, kayıtlı sohbetler 693b9d74,
    // kilit b51b1595, sunucular 82d649d7. Herkese açık 0.4.0 APK'sı yok. 2026-12-25.
    // 0.3.55 (4e0b7b59 adres gizleme), 0.3.56 (22b92dc5 veri tüketimi; miktar yazılmaz), 2026-12-23.
    // 0.3.52 (36200cd9, 2c7ef26c dosya indirme; ce29c2ab yeni ajan; bd15ff03 gruplar), 0.3.53 (2a1148f2 alt sohbet filtresi),
    // 0.3.54 (0d247b9f, 54a27278 Pil). Pil kazancı ölçülmedi, süre/yüzde yazılmaz. Sitedeki APK 2026-12-25'te kaldırıldı.
    // 0.3.50 (74abca4, özellik 2dab35f) çoklu video kuyruğu; 0.3.51 (8ffc82d, özellik 7484c82) yeni üst bar. 2026-12-18.
    platform: 'ANDROID',
    // Ürünün kendi sitesi (/wingwire). AppPage bu alan varsa ürünün renginde ek bir CTA gösterir.
    visitUrl: '/wingwire',
    visitLabel: 'Ürünü ziyaret et',
    visitAccent: 'linear-gradient(135deg, #5A86FF 0%, #1F5CFF 100%)'
  }
];

// İsteğe bağlı alan: `audience` (hedef kitle, düz metin). Fikir panosundaki künye notu okur;
// yazılmamışsa satır "doldurulacak" olarak boş kalır.
export const APPS = [
  {
    // İç kullanım aracı (özel repo): indirme/ziyaret linki bilerek yok; download/visitUrl eklenmez.
    name: 'WingWire Web',
    stage: 'internal',
    internal: true,
    short: 'Ajan ekibini tarayıcıdan yönet',
    lead: "Hermes ajanlarımı tarayıcıdan yöneten panel: kendi Mac'imde çalışır, yalnız özel ağım (tailnet) üzerinden erişilir.",
    points: ['Ajanlarla sohbet ve gruplar', 'Ajana tıklayınca ana sohbeti açılır; öbür sohbetlerine geçiş ve «Ana sohbete dön»', 'Ajan akışı: hangi ajan hangisini başlattı, şu an ne çalışıyor', 'Ajanların soruları ve onayları bulunduğun sayfada cevaplanır; sohbette yazma alanının hemen üstünde durur', "Üst bardaki kutu WingWire'ın tamamında arar: ajanlar, sohbet içerikleri, medya, projeler", 'Ajanın gönderdiği görsel, ses ve video sohbette açılır; öbür dosyalar da oradan indirilir', 'Telefondaki gibi yüzen, düzenlenebilir alt menü', 'Bağlantı Merkezi: servisler kategori kategori, sağlık durumu, adım adım kurulum ve «Test et ve kaydet»', 'Yedek model zinciri: cevap veremeyen modelin yerine sıradaki geçer', 'İş ve görev takibi, cron takvimi', 'Yapılacaklar: ay ve hafta takvimi, sohbetten /me ile görev ekleme', "Ajanlar › «Yeni ajan»: yeni Hermes ajanını panelden oluştur", 'Galeriye birden çok dosyayı tek seferde yükle', 'Galeriden indirirken kalite seçimi (videoda 1080p, 720p, 480p)', 'Tek «Oluştur» ekranından görsel, video ve seslendirmeli video', 'Ses Stüdyosu: seslendirme, diyalog, ses efekti, müzik', 'Telefonu QR kodla eşle (telefon paneli şimdilik yalnız okur)', 'Projeler, paylaşımlar ve sağlık paneli', 'Sosyal hesapları panelden bağla ya da kaldır, paylaşımların gönderim günlüğünü gör', 'İzleyici: bütün ajanlar tek duvarda', 'Beyaz tahta: ajan ağacı ve sistem haritası; ajanların dokunduğu dosyalar, hizmetler ve GitHub son 7 güne kadar tek haritada', 'Aynı ajanın tekrar eden kartları tek kümede', 'Ajanı dürt: mesaja çift tıkla, ajan yarım işine devam etsin', 'Seçtiğin tarihten beri kullanılmayan alt sohbetleri gizle; ayar telefonla eşitlenir', 'Sunucu adresleri dokunana kadar gizli kalır', 'Sohbeti menüden yeniden adlandır, arşivle, sessize al ya da içinde ara', 'Son mesajını düzenle ve yeniden gönder', 'Dosyayı pencerenin neresine bırakırsan bırak, açık sohbete eklenir', 'Ajan ve sohbet listesinde okunmamış cevap sayısı; menüden «Okundu yap» ya da «Okunmadı yap»', 'Yarım kalan mesaj saklanır, telefonda da kaldığı yerden sürer',
      'Sohbette önce sağlayıcıyı, sonra modeli seç (Telegram sohbetleri dahil). Kotası dolduğu doğrulanan modeller geçici olarak gizlenir. Kota sayfasında bağlı GPT hesapları görünür.',
      'Sohbette mesajlar önde; ajanın yaptığı işlemleri görmek için «Ayrıntılar»ı aç.',
      'Ajanın Telegram botunu panelden bağla, kapat, aç ya da kaldır; kapatırken etkilenecek işleri adıyla sorar', 'Önizlemeler: ajanların hazırladığı HTML ve görsel taslaklarına bak, iğneyle not bırak, seç', '«Ne durumda?» kartı: duran, senden bekleyen ve süren işler Ajanlar ekranında tek kartta'],
    // Model geçişi ve GPT hesapları 8cd360a9, Telegram sohbetinde model düğmesi f6efb64e, Telegram kapat/aç c50f0f6b ve 4c9caa91, Önizlemeler f01f8d10, Ne durumda kartı 5ee83f31 (Mac'te çalışan sürüm f6efb64e, 2026-12-29).
    // Sohbet menüsü ve düzenleme a0576e12, dosya bırakma 39b22312, okunmamış 3f6fa57b, taslak 49de501b (main, Mac'te çalışan sürüm d6cd32eb, 2026-12-26).
    // Arama 2f21e867, sohbette dosya 108af457, yerinde soru 1144ba1f, alt menü 8f93df08 ve 16168f67 (main, 2026-12-24; Mac'teki sunucuda çalışıyor).
    // Alt sohbet filtresi 96b4dcdd, adres gizleme 571fe0f9 (wingwire-app-web origin/main, 2026-12-22).
    platform: 'WEB · İÇ KULLANIM'
  },
  {
    name: 'Income vs Desires',
    stage: 'beta',
    short: 'Fiyatı çalışma saatine çevir',
    lead: 'Gezinirken gördüğün fiyatları, maaşına göre kaç saat çalışman gerektiğine çevirir.',
    points: ['"500 TL" yerine "1,8 saat" yazar', 'Rakama tıklayınca orijinal fiyat geri gelir', 'Saatlik ücretini kendin girersin', 'Giderleri TL, dolar, euro veya sterlin olarak gir', 'İstersen fiyatı, giderlerden sonra kalan maaşına göre hesaplar', 'Banka, e-posta ve takvim sitelerinde hiç çalışmaz', 'Tanıtım sitesi Türkçe ve İngilizce. Blogda 10 alışveriş sitesinde saha testi ve 2027 asgari ücretiyle 10 ürün için çalışma süresi hesabı var.', "Safari sürümü (Mac, iPhone, iPad) App Store Connect'e yüklendi, henüz yayında değil",
      "Chrome için hazırlanan 0.1.4, kuruşlu maaş ve gider girişlerini düzeltiyor. Yanlış kaydedilmiş olabilecek TL maaşını doğrulamanı istiyor. Henüz mağazada değil."],
    platform: 'CHROME · SAFARI · WEB',
    // Safari 0.1.0: income-vs-desires 287b21a (macOS yapı 1) ve 8f4320d (iOS yapı 2), 2026-11-08. İncelemeye gönderilmedi.
    // Banka dışlaması: income-vs-desires f48c883 (2026-12-01), manifest.json exclude_matches, BDDK/TKBB listesi; CWS listing.md 9989149'da da aynı cümle var.
    // Chrome Web Store taslağı için çekilen gerçek ekranlar (income-vs-desires repo, store-assets/).
    screenshots: [
      { src: asset('/ivd-screens/trendyol.webp'), alt: "Trendyol'da ayakkabı fiyatları gün olarak: 2 gün, 2,6 gün" },
      { src: asset('/ivd-screens/giderler.webp'), alt: 'Giderler sayfası: kira ayın 12 gününü alıyor, halka grafik' },
      { src: asset('/ivd-screens/ayarlar.webp'), alt: 'Eklenti paneli: maaş, para birimi, çalışma düzeni ve gösterim seçenekleri' }
    ],
    // Chrome Web Store'da yayında (0.1.1, pm-ind 2026-12-09; 0.1.2 2026-12-17, mağaza sayfası "0.1.2", income-vs-desires 9015c81).
    download: 'https://chromewebstore.google.com/detail/incomevsdesires/aepcofkmmhpdcdcgbhcacpjngoppdblf',
    downloadLabel: "Chrome'a ücretsiz ekle",
    // Ürünün kendi sitesi: 2026-11-08'den beri public/income-vs-desires/ altında düz HTML (GitHub Pages kopyası kapanıyor).
    // Statik sayfa olduğu için tam URL: '/' ile başlarsa SPA Router yakalar, dosyaya ulaşılmaz.
    visitUrl: 'https://hamaratlabs.com/income-vs-desires/',
    visitLabel: 'Ürünü ziyaret et',
    // Hedef sitenin kendi kimliği: krem zemin + kiremit kırmızısı vurgu (terminal/monospace dil).
    visitAccent: 'linear-gradient(135deg, #C2451F 0%, #962D12 100%)'
  },
  {
    // Rafa kalktı (Yusuf, 2026-12-27; pm-titimer). Hiçbir mağazada yayımlanmadı; iOS 0.1.0 (1) yalnız dahili TestFlight'ta kaldı (titimer 341c7af).
    // "Aynı anda birden çok sayaç" ve ayrı "ters sayaç" iddiaları yanlıştı (README: aynı anda tek sayaç); kaldırıldı.
    name: 'tiTimer',
    stage: 'shelved',
    short: 'Odak ve mola sayacı',
    lead: 'Neye ne kadar zaman ayırdığını sakin biçimde gösteren, tamamen telefonunda çalışan odak ve mola sayacı.',
    points: [
      'Kendi başlıklarını aç, süreni onlara göre tut',
      'Tek sayaç, geri sayımlı Pomodoro akışı',
      'Plansız molalar ayrı kaydedilir',
      'Unuttuğun süreyi tarihiyle elle ekle',
      'Günlük rapor ve haftalık başlık dağılımı'
    ],
    platform: 'ANDROID · iOS',
    devNote: 'Rafa kalktı. Hiçbir mağazada yayımlanmadı, yeni sürüm planı yok.',
    // Gerçek uygulama ağacından üretilen mağaza ekranları (titimer repo: store/ortak/ekran, Android 1080x2400).
    screenshots: [
      { portrait: true, src: asset('/titimer-screens/ana-sayfa.webp'), alt: 'tiTimer ana sayfa: Odak alanların halkaları' },
      { portrait: true, src: asset('/titimer-screens/odak-modu.webp'), alt: 'tiTimer Sayaç: Odaklanıyor · Blok 1, 17:37 kaldı' },
      { portrait: true, src: asset('/titimer-screens/raporlar.webp'), alt: 'tiTimer Raporlar: odak süresi, plansız mola, haftalık dağılım' }
    ],
    // Kendi tanıtım sayfası.
    visitUrl: '/titimer',
    visitLabel: 'Tanıtım sayfası',
    visitAccent: '#2F6D7C'
  },
  {
    name: 'Kitabe',
    // Android 0.1.2 Google Play'de herkese açık (Play sayfası 2026-12-06: sürüm 0.1.2, güncelleme 4 Ara 2026, ücretsiz).
    // pm-kitabe: "açık beta"; iOS henüz herkese açık değil, tarih vaadi yazılmaz (2026-12-06).
    stage: 'beta',
    short: "İstanbul'u okuyarak gez",
    // Arama sonucu başlığı (pm-kitabe SEO planı S1, 2026-12-06).
    seoTitle: "Kitabe: İstanbul'un Osmanlıca kitabeleri",
    lead: "İstanbul'daki çeşme, cami ve sebillerin kitabelerini kaynağıyla birlikte okutan, şehri okuyarak gezdiren bir rehber.",
    points: ['1.957 kitabe kaydı', '839 tarihî yapı', "8.900'ü aşkın fotoğraf, internetsiz", "Ana ekran widget'ları: Günün kitabesi ve Yakınımda", "Keşif'te son baktığın kitabelerin listesi", 'Kitabe metni sadeleştirilmiş Türkçe, 719 kitabede İngilizce de (yapay zekâ yardımıyla, esas olan kaynak metin)', "Google Play'deki 0.1.3 sürümünde metin ekranı iki katlı: üstte Türkçe ya da İngilizce anlamı, altta Latin harfli okunuşu ya da Arap harfli özgün yazı", "Uygulamasız da okunur: kitabe.hamaratlabs.com'da 50 yapının 531 kitabesi, konumu ve kaynağıyla", "Bilgisayar paneli: kitabe.hamaratlabs.com/panel adresinde 1.957 kitabenin tamamını ara, süz, haritada gör"],
    // Panel: kitabe-web 74c9050, yayında 2026-12-19; canlıda "1.957 kitabe · 839 yapı", arama ve süzgeç denendi (2026-12-23).
    // 0.1.3 (a586165, yazı seçici Yön E 7828a15): Play TR sayfası 2026-12-21'de "0.1.3" gösteriyor.
    // 0.1.2 (35cf6b6): Son baktıkların (son_bakilan_deposu.dart), sadelestirme.json trKayit 1955 / enKayit 719, enEtiket YZ ibaresi.
    // Web sitesi: kitabe-web 0a143f0 + 0086c7c, yayında 2026-12-18 (65e5170, Yusuf onayı). Sayı canlı sayfanın açıklamasından: "50 yapı, 531 kitabe".
    // Kart CTA'sını yeni siteye bağlamak ayrı onay (kitabe-web docs/ortak-urun-gercekleri.md); burada yalnız metin.
    // Herkese açık yalnız Android (pm-kitabe 2026-12-06: "yalnız Android/Google Play"). iOS açılınca geri eklenir.
    platform: 'ANDROID',
    devStep: 5,
    devNote: "Android sürümü Google Play'de, kitabeler kitabe.hamaratlabs.com'da tarayıcıda da okunuyor. iOS sürümü henüz herkese açık değil.",
    // referrer: Play Console'da siteden gelen trafiği ayırmak için (utm_source=hamaratlabs, utm_medium=web,
    // utm_campaign=kitabe_sayfa; pm-kitabe kararı). Uygulama Install Referrer okumaz, ölçüm yalnız Play Console'da.
    download:
      'https://play.google.com/store/apps/details?id=com.hamaratlabs.kitabe&referrer=utm_source%3Dhamaratlabs%26utm_medium%3Dweb%26utm_campaign%3Dkitabe_sayfa',
    downloadLabel: "Google Play'den indir",
    // Google Play'deki 0.1.3 mağaza görselleri (Görseller/kitabe/magaza-tam/tr/play-telefon 05, 02, 03, 06; 2026-12-20).
    screenshots: [
      { src: asset('/kitabe-screens/0.1.3-arama.webp'), portrait: true, alt: 'Kitabe arama: Süleymaniye için 38 sonuç; 839 yapı, 1.957 kitabe' },
      { src: asset('/kitabe-screens/0.1.3-metin.webp'), portrait: true, alt: 'Kitabe metin ekranı: üstte bugünkü Türkçesi, altta taştaki yazı ve dil menüsü' },
      { src: asset('/kitabe-screens/0.1.3-harita.webp'), portrait: true, alt: 'Kitabe harita: Süleymaniye Külliyesi, 5 yapı ve 20 kitabe' },
      { src: asset('/kitabe-screens/0.1.3-hat.webp'), portrait: true, alt: 'Kitabe metin ekranı: taştaki satır Arap harfleriyle ve Latin harfli okunuşuyla' }
    ]
  },
  {
    name: 'Focus Bistro',
    stage: 'dev',
    short: 'Sen odaklandıkça işleyen restoran oyunu',
    lead: 'Odak sayacını başlatınca açılan, sen çalıştıkça kazanan küçük bir restoran. Kedi ya da köpek arkadaşın da yanında.',
    points: [
      '25 ya da 50 dakikalık odağı başlat, dükkân açılsın',
      'Süre bitince fişin çıkar: gelir, yemek, personel, kira ve kâr',
      'Kazancınla masa, personel, tarif, bahçe ve arazi al',
      'Kedi ya da köpek arkadaşını kendin tasarla; bilgisayarda masaüstünde gezer',
      "Android'de, sen açarsan, odak sırasında sosyal medyaya girince arkadaşın gelip akışı tatlı tatlı bozar",
      "Android 0.4.14'te menü sağda. Android 13 ve üstünde tarayıcı seçeneğini açarsan Chrome'da Instagram'a girdiğinde Focus Cat de uğrar.",
      'Oyunun dili İngilizce',
      "iPhone 0.4.6 (yapı 3) TestFlight'ta dış beta onayı aldı. Test davetli, herkese açık indirme yok."
    ],
    platform: 'ANDROID · WINDOWS · macOS',
    devNote: "Android, Windows ve Mac'te kapalı denemede. iPhone sürümü TestFlight'ta yalnız davetle denenebiliyor.",
    // Kendi tanıtım sayfası: public/focus-bistro/ altında düz HTML. cardHref: mağaza kartı ürün detayı yerine doğrudan oraya gider.
    cardHref: asset('/focus-bistro/'),
    visitUrl: 'https://hamaratlabs.com/focus-bistro/',
    visitLabel: 'Tanıtım sayfası',
    visitAccent: '#4f6a33'
  },
  {
    name: 'Duo for X',
    stage: 'idea',
    short: '[Kısa açıklama]',
    lead: '[Bir cümlelik tanım]',
    platform: '[PLATFORM]'
  },
  {
    name: 'Düşen Top',
    stage: 'beta',
    short: 'Tavandaki dikenlerden kaçıp platformların arasından düştüğün piksel arcade oyunu',
    // Arama sonucu başlığı (short 65 karakteri aşıyor; metin short + points'teki "Tarayıcıda oynanır"dan).
    seoTitle: 'Düşen Top: tarayıcıda oynanan piksel arcade oyunu',
    lead: 'Platformlar yukarı çıkıyor, dikenler tavanda bekliyor. Boşluklardan aşağı kaçar, eşya toplar, rekorunu kovalarsın. Skor arttıkça dünyanın rengi değişir, zaman geçtikçe oyun hızlanır.',
    points: [
      'Telefonda dokunarak, bilgisayarda ok tuşlarıyla',
      '5 eşya ve tavandan inen dikenler',
      'En yüksek skor kaydı',
      'Tarayıcıda oynanır'
    ],
    platform: 'TARAYICI',
    // İndirilecek bir şey yok, tarayıcıda oynanır: kartta "Yakında" yerine "Oyna →",
    // ürün sayfasında kaçan "İndir" butonu yerine yalnız "Oyna" CTA'sı.
    playable: true,
    // Tek sayfalık statik oyun (p5.js, build gerektirmez) — public/'ten doğrudan servis edilir.
    // Tam URL: SPA router'ı atlayıp gerçek dosyayı yeni sekmede açar.
    visitUrl: 'https://hamaratlabs.com/oyunlar/nostaljik-dikenler/index.html',
    visitLabel: 'Oyna',
    // Oyunun gece zemini (#0a0e2a) ve diken kırmızısı (#c81d25); beyaz yazı ikisinde de okunur.
    visitAccent: 'linear-gradient(135deg, #0a0e2a 0%, #c81d25 100%)'
  }
];

export const LOG = [
  {
    // sesver v1.4.3 (GitHub sürümü 2026-11-30, Latest), CHANGELOG 1.4.3. Sürüm notuna göre Mac DMG hâlâ 1.4.0.
    tag: 'KASIM 2026 · SESVER',
    text: "SesVer 1.4.3 yayında. Aynı anda tek ses çalıyor: başka bir oynatıcıda oynata basınca önceki ses duruyor. Yeniden üretilen ses eski yerden değil baştan başlıyor. 900-1100 px genişliğindeki küçük pencerede düzen bozulmuyor. Ayarlar'da donanım taranırken kısa bir «Donanım taranıyor…» iletisi çıkıyor. Windows kurulum dosyası 1.4.3, Mac dosyası Apple onayına kadar 1.4.0."
  },
  {
    // sesver v1.4.2 (GitHub sürümü 2026-11-26), CHANGELOG 1.4.1 + 1.4.2. Mac DMG sürüm notuna göre hâlâ 1.4.0.
    tag: 'KASIM 2026 · SESVER',
    text: "SesVer 1.4.2 yayında. Ses Oluştur ve Ses Klonlama'da referans ses doğrudan mikrofonla kaydedilebiliyor, kayıt yalnız bilgisayarda kalıyor. Aday kartlarında seed ve üretim süresi görünüyor, tek bir aday yeniden üretilebiliyor. Ayarlar'da «Güncellemeleri şimdi denetle» düğmesi var. Mac kurulum dosyası şimdilik 1.4.0, Mac 1.4.2 Apple onayını bekliyor."
  },
  {
    tag: 'KASIM 2026 · SESVER',
    text: 'SesVer 1.4.0 yayında. Uzun metinler üretim kuyruğuyla sırayla seslendiriliyor, TXT ve CSV dosyalarından toplu aktarma var. Açılışta tıklayınca geçilen kısa bir karşılama ekranı geliyor, çalışma alanı daha geniş. Ürün sayfasında kısa bir tanıtım videosu var.'
  },
  {
    tag: 'KASIM 2026 · TITIMER',
    text: "İlk iPhone sürümü (0.1.0) TestFlight'a yüklendi, şimdilik yalnız iç denemede. Android sürümü mağaza hazırlığında."
  },
  {
    tag: 'KASIM 2026 · INCOME VS DESIRES',
    text: "Safari sürümü 0.1.0 Mac ve iPhone/iPad için App Store Connect'e yüklendi. Henüz incelemeye gönderilmedi, App Store'da yok."
  },
  {
    tag: 'KASIM 2026 · WINGWIRE',
    text: "Android uygulamasına 8 ana ekran widget'ı geldi. 0.3.3 ile alt menüde hangi bölümlerin duracağı seçilebiliyor. 0.3.4'te Diğer menüsü alt barın sonuna taşındı, uygulama içi güncelleme eklendi. 0.3.5 ile web'deki Yapılacaklar listesi telefona geldi: hızlı ekleme ve düzenleme. 0.3.6 ile 0.3.10 arasında alt bar sadeleşti: en çok dört öğe var, «Diğer»e basınca bar yukarı doğru açılıyor. 0.3.11'de Ayarlar yenilendi: üstte dört hızlı karo (Koyu tema, Servisler, Bağlantı, Anahtarlar), altında gruplanmış liste. 0.3.13 ile medya indirirken kalite seçiliyor, dosya doğrudan Galeriye kaydediliyor, ilerleme bildirimde görünüyor. 0.3.16 ile sohbetteki ataç düğmesi galeri ızgarası ve dosya sekmesi olan bir ekleme sayfası açıyor. 0.3.17'de Santral'a yüzen bir sesli buton geldi: basılı tutup konuşuluyor, beklerken yıldız akışı oynuyor. 0.3.20 ile videolar Reels tarzı tam ekran izleniyor: çift dokunuşla 10 sn ileri ya da geri, basılı tutunca 2 kat hız. 0.3.21'de Santral alt çubuğun içine yerleşti. 0.3.33'te Santral konuşurken tepki veriyor: yıldızlar ve buton mavi yanıyor, 2 sn ses gelmezse «Sesin gelmiyor» uyarısı çıkıyor. 0.3.35 ile bir model cevap veremeyince sıradaki modele geçiliyor; sohbette cevabın hangi modelden geldiği görünüyor, yedeğe düşülünce uyarı çıkıyor. 0.3.36'da Ajan akışı geldi: hangi ajanın hangisini başlattığı ve şu an neyin çalıştığı Şerit ya da Ağaç görünümünde, dallar açılıp kapanıyor. 0.3.37 ile Ajan akışı telefona göre düzenlendi: önce seni bekleyenler, sonra çalışanlar, en sonda bitenler geliyor; bitenler profile göre toplanabiliyor."
  },
  {
    tag: 'KASIM 2026 · KİTABE',
    text: "iOS sürümü 0.1.1 App Store Connect'e yüklendi. iPhone'da Siri ve Kestirmeler ile yakındaki tarihî yapılar listelenebiliyor."
  },
  {
    tag: 'KASIM 2026 · WINGWIRE WEB',
    text: 'Yapılacaklar modülü eklendi: ay ve hafta takvimi, sağ panelden hızlı ekleme, sohbetten /me ile görev. Paylaşımlar takviminde gönderiye tıklayınca önizleme açılıyor, yayınlanan gönderinin linki görünüyor. Görsel, video ve seslendirmeli video tek bir Oluştur ekranından üretiliyor; Ses Stüdyosu eklendi. Ayarlar telefonla aynı düzene geçti: dört hızlı karo ve gruplar. Galerideki İndir menüsünden kalite seçiliyor. Panelde Ajan akışı var: hangi ajanın hangisini başlattığı Şerit ya da Ağaç görünümünde; Genel bakışta «Sen yokken» kartı, sol panelde «N ajan çalışıyor · M seni bekliyor» hapı. Sohbette bir model cevap veremeyince yedek modele geçiliyor ve bu görünüyor.'
  },
  {
    tag: 'EKİM 2026 · KİTABE',
    text: "Mağaza paketi hazır, Google Play'e ilk yükleme sırada. Gizlilik ve destek sayfaları yayında."
  },
  {
    tag: 'EKİM 2026 · SESVER',
    text: 'SesVer 1.1.0 yayında: Windows kurulum dosyası, NVIDIA/AMD ekran kartı hızlandırma ve Türkçe dahil 11 dilde arayüz. Mağaza paketi için 6 tanıtım videosu hazır.'
  },
  {
    tag: 'EKİM 2026 · INCOME VS DESIRES',
    text: 'Giderler artık TL, dolar, euro ya da sterlinle girilebiliyor; kur servisine ulaşılamazsa iki yedek kaynak deneniyor. Chrome Web Store ekranları hazır.'
  },
  {
    tag: 'EKİM 2026 · MARKA',
    text: 'Marka kitabı v1.0 tamamlandı. Logo sürümleri, renkler ve profil ikonu netleşti.'
  },
  {
    tag: 'INCOME VS DESIRES',
    text: "App Store için iPhone ve iPad ekran görüntüleri gerçek Safari'den çekildi; tanıtım videoları hazırlanıyor."
  },
  {
    tag: 'KANALLAR',
    text: 'Instagram hesabı açıldı. YouTube kanalı sırada; haftada bir uzun video planlanıyor.'
  }
];

export const SERIES = [
  { platform: 'YOUTUBE + REELS', cover: 'Kendi agent sunucunu kur.', box: '0 TL', title: "0 TL'ye kendi agent sunucun", when: 'PAZARTESİ · DÖNÜŞÜMLÜ' },
  { platform: 'REELS + YOUTUBE', cover: 'Takvim, todo ve Gmail tek sohbette.', box: 'Telegram', title: "Telegram'dan kişisel asistan", when: 'PAZARTESİ · DÖNÜŞÜMLÜ' },
  { platform: 'REELS + YOUTUBE', cover: 'Bir uygulamayı yapay zekâyla baştan sona yaz.', box: 'Süreç', title: 'Yapay zekâyla uygulama geliştirme', when: 'PAZARTESİ · DÖNÜŞÜMLÜ' },
  { platform: 'REELS', cover: 'Bu hafta öne çıkan araçlar.', box: 'Haftalık', title: 'Haftanın araçları', when: 'HER ÇARŞAMBA' }
];

// Öneriyorum sekmesi: kullandığım, ücretsiz veya açık kaynak ÜÇÜNCÜ TARAF araçlar (kendi ürünlerim değil).
// TASLAK LİSTE: Yusuf'un onayı/düzenlemesi bekleniyor; yayına hazır "kesin" bir liste değildir.
// license: 'Açık kaynak' (kaynak kodu açık lisanslı) | 'Ücretsiz' (ücretsiz ama kapalı kaynak).
export const TOOLS = [
  { name: 'Ollama', category: 'YAPAY ZEKÂ', license: 'Açık kaynak', lead: 'Açık dil modellerini tek komutla kendi bilgisayarında çalıştırır.', url: 'https://ollama.com' },
  { name: 'LM Studio', category: 'YAPAY ZEKÂ', license: 'Ücretsiz', lead: 'Yerel dil modellerini arayüzden indirip sohbet ettiren masaüstü uygulaması.', url: 'https://lmstudio.ai' },
  { name: 'Whisper', category: 'YAPAY ZEKÂ', license: 'Açık kaynak', lead: "OpenAI'ın konuşmayı metne çeviren açık kaynak modeli; Türkçe de destekler.", url: 'https://github.com/openai/whisper' },
  { name: 'Hermes Agent', category: 'YAPAY ZEKÂ', license: 'Açık kaynak', lead: "Nous Research'ün terminalde ve mesajlaşma uygulamalarında çalışan açık kaynak yapay zekâ ajanı.", url: 'https://hermes-agent.nousresearch.com' },
  { name: 'Obsidian', category: 'PRODÜKTİVİTE', license: 'Ücretsiz', lead: 'Notlarını kendi bilgisayarında düz Markdown dosyaları olarak tutan, birbirine bağlayan not uygulaması.', url: 'https://obsidian.md' },
  { name: 'VS Code', category: 'PRODÜKTİVİTE', license: 'Ücretsiz', lead: "Microsoft'un eklentilerle genişleyen ücretsiz kod düzenleyicisi; kaynak kodu MIT lisanslı.", url: 'https://code.visualstudio.com' },
  { name: 'OBS Studio', category: 'İÇERİK ÜRETİMİ', license: 'Açık kaynak', lead: 'Ekran kaydı ve canlı yayın için ücretsiz, açık kaynak yazılım.', url: 'https://obsproject.com' },
  { name: 'Audacity', category: 'İÇERİK ÜRETİMİ', license: 'Açık kaynak', lead: 'Ses kaydı ve düzenleme için ücretsiz, açık kaynak ses editörü.', url: 'https://www.audacityteam.org' }
];

// Footer'daki kayan şerit: Yusuf'un çektiği fotoğraflar.
// src: özgün JPG (yedek). variants: build öncesi üretilen WebP'ler (scripts/optimize-images.mjs);
// FlexCarousel kartın ekrandaki piksel yüksekliğine yetecek en küçüğünü seçer.
const ilham = n => ({
  src: asset(`/ilham/${n}.jpg`),
  variants: [640, 960].map(height => ({ src: asset(`/ilham/opt/${n}-${height}.webp`), height }))
});
export const INSPIRATION = [
  'Ördek',
  'Vapurda',
  'Ay ve sokak lambası',
  'Gece satıcısı',
  'Mozaik lambalar',
  'Kız Kulesi',
  'Taş duvarda lamba',
  'Ben sen yokuz, biz varız.',
  'Taş merdiven',
  'Kedi',
  'Yılbaşı vitrini',
  'Sarman',
  'Kız Kulesi, gece'
].map((title, i) => ({ ...ilham(String(i + 1).padStart(2, '0')), alt: title, title }));

// Okul Projeleri (/okul-projeleri): okul ve ders kapsamında yapılan projeler. Yeni proje = bu listeye bir kayıt.
// links: '/' ile başlayan adres sitedeki statik sayfadır (aynı sekmede tam yükleme), https:// dış adrestir (yeni sekme).
// note: düğmenin altındaki küçük not. image: public/okul-projeleri-screens/ altındaki gerçek ekran görüntüsü.
export const SCHOOL_PROJECTS = [
  {
    name: 'Şiirde Hakikat, Zekâda Yapaylık',
    lead: 'ÖzÜ Edebiyat ve Yapay Zekâ Kulübü ortak etkinliği (17 Aralık 2026): dört şiir, salonun kelime bulutu ve sekiz yapay zekâ modelinin okuması. Fotoğraflar, sunum ve araştırma tek yazıda.',
    image: { src: asset('/okul-projeleri-screens/siirde-hakikat-salon-720.webp'), srcSet: `${asset('/okul-projeleri-screens/siirde-hakikat-salon-720.webp')} 720w, ${asset('/okul-projeleri-screens/siirde-hakikat-salon-1200.webp')} 1200w`, width: 1200, height: 750, alt: 'ÖzÜ B27 salonu: perdede "Şiirde Hakikat, Zekâda Yapaylık" kapak slaytı, solda mikrofonla konuşan Murat Narcı, sahnede Yusuf Hamarat' },
    links: [
      // Yazı sayfası (fotoğraflar, gömülü sunum, araştırma): public/okul-projeleri/siirde-hakikat/index.html.
      // Sunum .../sunum/ (Projeler/siirde-hakikat-sunum kaynak/yayin/sunum kopyası), analizler .../analizler/
      // (workspace/siirde-hakikat/analizler-yap.mjs ile üretilir). Hepsi noindex, sitemap'te yok.
      { label: 'Yazıyı oku', url: '/okul-projeleri/siirde-hakikat/' },
      { label: 'Sunum', url: '/okul-projeleri/siirde-hakikat/sunum/' }
    ]
  },
  {
    name: 'KADER',
    lead: 'Amstrad CPC için bir hayat simülasyonu. Oyuncu karakteri yönetmez, kaderi oynar: niyet karakterin, sonuç kaderin (retroISTANBUL 2026).',
    image: { src: asset('/okul-projeleri-screens/kader-640.webp'), srcSet: `${asset('/okul-projeleri-screens/kader-640.webp')} 640w, ${asset('/okul-projeleri-screens/kader-1280.webp')} 1280w`, width: 1280, height: 800, alt: 'KADER başlık görseli: yandan görünen, yüzük parmağı kesik bir kuklacı eli; dört ip aşağı inip karanlıkta soluyor' },
    links: [
      // Statik tanıtım (İngilizce, sunum modu): public/okul-projeleri/kader/. Oyun repo: ~/Desktop/Projeler/kader
      { label: 'Tanıtım', url: '/okul-projeleri/kader/' }
    ]
  },
  {
    name: 'Fibi',
    lead: 'Yapay zekâ asistanlı kişisel finans ve birikim uygulaması (okul projesi, konsept).',
    image: { src: asset('/okul-projeleri-screens/fibi-pano-720.webp'), srcSet: `${asset('/okul-projeleri-screens/fibi-pano-720.webp')} 720w, ${asset('/okul-projeleri-screens/fibi-pano-1200.webp')} 1200w`, width: 1200, height: 750, alt: 'Fibi uygulamasının ana panosu: asistan önerisi, birikim hesabı, kampanyalar (örnek verilerle)' },
    links: [
      // Statik tanıtım: public/okul-projeleri/fibi/ (proje repo'sundaki dist-tanitim-fibi kopyası). Eski /okul-projeleri/akce/ yolu public/_redirects ile 301.
      { label: 'Tanıtım', url: '/okul-projeleri/fibi/' },
      { label: 'Uygulamayı dene', url: 'https://fibi.hamaratlabs.com', note: 'Erişim kodu gerekir' }
    ]
  },
  {
    name: 'RICAMBIO',
    lead: 'Artık üretilmeyen klasik araç plastik parçaları için doğrulanmış 3D dosya kütüphanesi ve baskı servisi (okul projesi, prototip).',
    image: { src: asset('/okul-projeleri-screens/ricambio-720.webp'), srcSet: `${asset('/okul-projeleri-screens/ricambio-720.webp')} 720w, ${asset('/okul-projeleri-screens/ricambio-1200.webp')} 1200w`, width: 1200, height: 750, alt: 'RICAMBIO tanıtım sayfasının açılışı: rozetsiz kırmızı bir hatchback ve "Twenty years on the road" başlığı' },
    links: [
      { label: 'Tanıtım', url: '/okul-projeleri/ricambio/' },
      { label: 'Uygulamayı dene', url: '/okul-projeleri/ricambio/app/', note: 'Demo verisiyle, giriş gerekmez' }
    ]
  },
  {
    name: 'Kuveyt Türk API Portal Redesign',
    lead: 'Kuveyt Türk geliştirici portalı için UX/UI denetimi ve iki yönlü yeniden tasarım: yapay zekâ ile kurulum, ürün ve vaka sayfaları (okul projesi, konsept).',
    image: { src: asset('/okul-projeleri-screens/kuveytturk-api-portal-720.webp'), srcSet: `${asset('/okul-projeleri-screens/kuveytturk-api-portal-720.webp')} 720w, ${asset('/okul-projeleri-screens/kuveytturk-api-portal-1200.webp')} 1200w`, width: 1200, height: 750, alt: 'Yeniden tasarlanmış API portalının açılışı: ödeme ve onay kartları, "Sandbox anahtarı alın" düğmesi' },
    links: [
      // Statik konsept: public/okul-projeleri/kuveytturk-api-portal/ (kaynak: Projeler/kuveytturk-dev-portal-mock/tur2, yayın kopyası noindex + "bağımsız konsept" şeridiyle)
      { label: 'Projeyi gez', url: '/okul-projeleri/kuveytturk-api-portal/', note: 'Kuveyt Türk ile bağlantısı yoktur' }
    ]
  },
  {
    name: 'Swapline',
    lead: 'Yapay zekâ ajanlarının başka uzman ajanları işe aldığı pazar yeri: ödeme parayla, işlem gücüyle ya da işin karşılığında işle. From Idea to Startup Hackathon birincisi (ÖzU Ventures, Lovie, 27 Kasım 2026; Swapline çalışma adı).',
    image: { src: asset('/okul-projeleri-screens/swapline-720.webp'), srcSet: `${asset('/okul-projeleri-screens/swapline-720.webp')} 720w, ${asset('/okul-projeleri-screens/swapline-1200.webp')} 1200w`, width: 1200, height: 750, alt: 'Swapline tanıtım sayfasının açılışı: "Most visitors here aren\'t people" başlığı, uzman ajanı temsil eden siyah kutu ve istek kaydı' },
    links: [
      // Kaynaklar: Projeler/agent-pazari-landing (site), agent-pazari-sunum (deck), agent-pazari-demo (dist), Video Projeleri/agent-pazari-tanitim. Yayın kopyası public/agent-market/ (noindex).
      { label: 'Tanıtım', url: '/agent-market/' },
      { label: 'Sunum', url: '/agent-market/deck/', note: 'Ok tuşlarıyla gezilir' },
      { label: 'Demoyu dene', url: '/agent-market/demo/?tour=1', note: 'Rehberli tur, giriş gerekmez' },
      { label: 'Tanıtım videosu', url: '/agent-market/swapline-tanitim.mp4', note: '1:22, İngilizce' },
      { label: 'Birincilik belgesi', url: '/okul-projeleri-screens/swapline-birincilik.webp', note: 'From Idea to Startup Hackathon, İstanbul' }
    ]
  }
];

export const slugOf = name =>
  name
    .toLowerCase()
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// Giscus yorumları: giscus.app'ten alınan kimlikler buraya. Boşken yorum alanı görünmez.
export const GISCUS = {
  repo: 'hamarat52/hamaratlabs-web',
  repoId: 'R_kgDOVO3Xgw',
  category: 'Announcements',
  categoryId: 'DIC_kwDOVO3Xg84DI8cO'
};
