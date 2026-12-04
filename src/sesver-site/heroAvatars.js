// İlk ekrandaki konuşan avatarların TEK veri kaynağı (?yon=a|b|c taslakları bunu okur).
// Yeni kayıtlar gelince (pm-sesver, her ses için ayrı 1-2 cümle) yalnız bu dizi değişir:
//   id   : sabit kimlik (görsel eşleme bununla yapılır, değiştirme)
//   name : uygulamadaki hazır ses adı (sesver/locales/_kaynak.json), sözlük anahtarıdır
//   src  : public/ altındaki kayıt (asset() ile çözülür; tıklanmadan inmez)
//   text : kayıtta okunan metin, BİREBİR aynı olmalı (balon/altyazı bunu gösterir)
// Şimdilik yer tutucu: üç kayıt da aynı cümleyi okur (SesVerSite.jsx TTS_TEXT ile aynı).
const YER_TUTUCU = 'Merhaba, ben SesVer. Yazdığın her cümleyi kendi bilgisayarında, internete göndermeden Türkçe sese çeviriyorum.';

export const HERO_AVATARS = [
  { id: 'belgesel', name: 'Belgesel Anlatıcı', src: '/audio/sesver/demo-belgesel.mp3', text: YER_TUTUCU },
  { id: 'heyecanli', name: 'Heyecanlı Sunucu', src: '/audio/sesver/demo-heyecanli.mp3', text: YER_TUTUCU },
  { id: 'masalci', name: 'Yaşlı Masalcı', src: '/audio/sesver/demo-masalci.mp3', text: YER_TUTUCU }
];
