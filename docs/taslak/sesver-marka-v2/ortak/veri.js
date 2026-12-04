// SesVer marka v2 taslakları: konuşan seslerin TEK veri kaynağı
// (sitedeki src/sesver-site/heroAvatars.js deseni; React'e geçince bu dizi oraya taşınır).
// Yeni kayıtlar gelince (pm-sesver, her ses kendi 1-2 cümlesi) yalnız src ve metin değişir.
//   id    : sabit kimlik, görsel eşleme bununla yapılır (değiştirme)
//   ad    : uygulamadaki hazır ses adı (sesver/locales/_kaynak.json)
//   tarif : uygulamadaki hazır ses açıklaması, birebir (_kaynak.json, "Derin, tok erkek sesi; ...")
//   src   : kayıt; taslak kökü (sesver-marka-v2/) altındaki ses/ klasörüne göreli, tıklanmadan inmez
//   metin : kayıtta okunan metin, BİREBİR aynı olmalı (kelime izleme bunu kullanır)
// Şimdilik yer tutucu: üç kayıt da aynı cümleyi okur (sitedeki demo-*.mp3).
(function () {
  var YER_TUTUCU = 'Merhaba, ben SesVer. Yazdığın her cümleyi kendi bilgisayarında, internete göndermeden Türkçe sese çeviriyorum.';
  window.SESVER_SESLER = [
    { id: 'belgesel', ad: 'Belgesel Anlatıcı', tarif: 'Derin, tok erkek sesi; belgesel ve tarih anlatımı', src: 'ses/demo-belgesel.mp3', metin: YER_TUTUCU },
    { id: 'heyecanli', ad: 'Heyecanlı Sunucu', tarif: 'Enerjik, hızlı; sosyal medya girişleri ve tanıtım', src: 'ses/demo-heyecanli.mp3', metin: YER_TUTUCU },
    { id: 'masalci', ad: 'Yaşlı Masalcı', tarif: 'Sıcak, sakin, yavaş; masal ve çocuk hikâyeleri', src: 'ses/demo-masalci.mp3', metin: YER_TUTUCU }
  ];
})();
