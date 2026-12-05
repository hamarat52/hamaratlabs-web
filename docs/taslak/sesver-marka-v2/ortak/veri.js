// SesVer marka v2 taslakları: konuşan seslerin TEK veri kaynağı
// (sitedeki src/sesver-site/heroAvatars.js deseni; React'e geçince bu diziler oraya taşınır).
//   id     : sabit kimlik, görsel eşleme bununla yapılır (değiştirme)
//   ad     : görünen ad (hazır seslerde uygulamadaki ad, sesver/locales/_kaynak.json)
//   etiket : (isteğe bağlı) düğmenin erişilebilir adı; yoksa "{ad} sesini dinle"
//   tarif  : uygulamadaki açıklama ya da tasarımdaki seçimler, birebir
//   src    : kayıt; taslak kökü (sesver-marka-v2/) altındaki ses/ klasörüne göreli, tıklanmadan inmez
//   metin  : kayıtta okunan metin, BİREBİR aynı olmalı (kelime izleme bunu kullanır)
(function () {
  // İlk ekran tasvirleri. Kayıtların hepsi SesVer'in kendisiyle üretildi (pm-sesver teslimi, 2026-12-04);
  // yayın için Yusuf'un son onayını bekliyor. Klon kaydı (Yusuf) izinsiz olduğu için burada YOK.
  window.SESVER_SESLER = [
    { id: 'belgesel', ad: 'Belgesel Anlatıcı', tarif: 'Derin, tok erkek sesi; belgesel ve tarih anlatımı', src: 'ses/avatar-belgesel.mp3', metin: 'Ben bilgisayarında çalışırım. Yazdığın metin hiçbir sunucuya gitmez.' },
    { id: 'heyecanli', ad: 'Heyecanlı Sunucu', tarif: 'Enerjik, hızlı; sosyal medya girişleri ve tanıtım', src: 'ses/avatar-heyecanli.mp3', metin: 'Hesap açmak yok, abonelik yok. SesVer tamamen ücretsiz ve açık kaynak!' },
    { id: 'masalci', ad: 'Yaşlı Masalcı', tarif: 'Sıcak, sakin, yavaş; masal ve çocuk hikâyeleri', src: 'ses/avatar-masalci.mp3', metin: 'Bir varmış, bir yokmuş. Sen masalını yaz, ben sana okuyayım.' },
    { id: 'tasarim', ad: 'Tasarlanan ses', etiket: 'Tarifle tasarlanmış sesi dinle', tarif: 'Kadın, genç, podcast, sıcak, berrak (Ses Oluştur, Seçimlerle tarif et)', src: 'ses/avatar-tasarim-kadin.mp3', metin: "Ben birkaç seçimle tasarlandım. Sen de SesVer'de kendi sesini tasarlayabilirsin." }
  ];

  // Sayfanın geri kalanındaki örnekler (bugün sitede olan kayıtlar).
  var CUMLE = 'Merhaba, ben SesVer. Yazdığın her cümleyi kendi bilgisayarında, internete göndermeden Türkçe sese çeviriyorum.';
  window.SESVER_ORNEKLER = [
    { id: 'ornek-belgesel', ad: 'Belgesel Anlatıcı', src: 'ses/demo-belgesel.mp3', metin: CUMLE },
    { id: 'ornek-heyecanli', ad: 'Heyecanlı Sunucu', src: 'ses/demo-heyecanli.mp3', metin: CUMLE },
    { id: 'ornek-masalci', ad: 'Yaşlı Masalcı', src: 'ses/demo-masalci.mp3', metin: CUMLE },
    { id: 'kaynak', ad: 'Kaynak ses', etiket: 'Kaynak kaydı dinle', src: 'ses/kaynak-ses.mp3', metin: '' },
    { id: 'klon', ad: 'Klon', etiket: 'Klonla okunan yeni cümleyi dinle', src: 'ses/klon-demo.mp3', metin: '' }
  ];
})();
