// /sesver konuşan seslerinin TEK veri kaynağı (Perde; taslak: docs/taslak/sesver-marka-v2/ortak/veri.js).
// Kayıt değişince yalnız bu dosya değişir.
//   id     : sabit kimlik, görsel eşleme bununla yapılır (değiştirme)
//   ad     : görünen ad, sözlük anahtarıdır (hazır seslerde uygulamadaki ad, sesver/locales/_kaynak.json)
//   etiket : (isteğe bağlı) düğmenin erişilebilir adı, sözlük anahtarı; yoksa "{ad} sesini dinle"
//   src    : public/ altındaki kayıt (asset() ile çözülür); tıklanmadan inmez
//   metin  : kayıtta okunan metin, BİREBİR aynı (kelime izleme bunu kullanır; Türkçe olmayan arayüzde
//            çevirisi altyazı olarak gösterilir, ses Türkçe kalır)

// İlk ekran tasvirleri. Kayıtların hepsi SesVer'in kendisiyle üretildi (pm-sesver teslimi, 2026-12-04).
export const PERDE_SESLERI = [
  { id: 'belgesel', ad: 'Belgesel Anlatıcı', src: '/audio/sesver/avatar-belgesel.mp3', metin: 'Ben bilgisayarında çalışırım. Yazdığın metin hiçbir sunucuya gitmez.' },
  { id: 'heyecanli', ad: 'Heyecanlı Sunucu', src: '/audio/sesver/avatar-heyecanli.mp3', metin: 'Hesap açmak yok, abonelik yok. SesVer tamamen ücretsiz ve açık kaynak!' },
  { id: 'masalci', ad: 'Yaşlı Masalcı', src: '/audio/sesver/avatar-masalci.mp3', metin: 'Bir varmış, bir yokmuş. Sen masalını yaz, ben sana okuyayım.' },
  { id: 'tasarim', ad: 'Tasarlanan ses', etiket: 'Tarifle tasarlanmış sesi dinle', src: '/audio/sesver/avatar-tasarim-kadin.mp3', metin: "Ben birkaç seçimle tasarlandım. Sen de SesVer'de kendi sesini tasarlayabilirsin." }
];

// #nasil: üç hazır ses aynı cümleyi okur.
export const ORNEK_CUMLE = 'Merhaba, ben SesVer. Yazdığın her cümleyi kendi bilgisayarında, internete göndermeden Türkçe sese çeviriyorum.';
export const ORNEK_SESLER = [
  { id: 'ornek-belgesel', ad: 'Belgesel Anlatıcı', src: '/audio/sesver/demo-belgesel.mp3', metin: ORNEK_CUMLE },
  { id: 'ornek-heyecanli', ad: 'Heyecanlı Sunucu', src: '/audio/sesver/demo-heyecanli.mp3', metin: ORNEK_CUMLE },
  { id: 'ornek-masalci', ad: 'Yaşlı Masalcı', src: '/audio/sesver/demo-masalci.mp3', metin: ORNEK_CUMLE }
];

// #klon: kaynak kayıt ve klonla okunan yeni cümle (metinleri sayfada yok).
export const KLON_SESLERI = [
  { id: 'kaynak', ad: 'Kaynak', etiket: 'Kaynak kaydı dinle', src: '/audio/sesver/kaynak-ses.mp3', metin: '' },
  { id: 'klon', ad: 'Klon', etiket: 'Klonla okunan yeni cümleyi dinle', src: '/audio/sesver/klon-demo.mp3', metin: '' }
];
