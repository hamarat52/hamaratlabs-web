// Öğretici / "Nasıl Yaptık" yazıları. Yeni yazı eklemek için:
//   1. src/ogretici/yazilar/<slug>.md dosyasını yaz (düz markdown: #, ###, **kalın**, `kod`, 1. / - listeler).
//      Metin içinde tek başına satır olarak `::figure <ad>` görsel, `::prompt` kopyalanabilir dosya kutusu koyar.
//   2. Aşağıdaki listeye bir girdi ekle (slug = dosya adı). Görseller public/ogretici/<slug>/ altında durur.
// Yol: /ogretici (liste) ve /ogretici/<slug> (yazı). Sitemap bu dosyadaki `slug:` satırlarını okur.
// Not: Bu dosya ana pakete girer; yazı metinleri ve sayfa bileşeni ayrı parça olarak yüklenir (OgreticiPage).

export const POSTS = [
  {
    slug: 'gece-ajanlar',
    title: "Gece 1'de Ben Yatıyorum, Ajanlarım Çalışıyor",
    sub: 'Hermes Agent + Obsidian + WingWire: kendi AI ajan ekibim ve kurulum prompt\'u',
    description:
      'Bilgisayarımda her biri ayrı işten sorumlu yapay zeka ajanları çalışıyor. Sistemin parçaları, kırmızı çizgiler ve Claude Code ya da Codex ile kendi ajan ekibini kurman için hazır prompt.',
    kind: 'NASIL YAPTIK',
    date: 'ARALIK 2026',
    cover: '/ogretici/gece-ajanlar/ajan-agi.jpg',
    // TODO(Yusuf): Instagram post linki gelince '#' yerine yaz.
    instagram: '#',
    figures: {
      kanca: {
        type: 'compare',
        items: [
          { src: '/ogretici/gece-ajanlar/gece-1-kanca.jpg', width: 720, height: 1280, alt: 'Kilit ekranında saat 00:57; üstte "Gece 1. Ben yatıyorum, ajanlarım çalışıyor." yazısı.', caption: '0 sn · saat 00:57' },
          { src: '/ogretici/gece-ajanlar/ajan-agi.jpg', width: 720, height: 1280, alt: 'WingWire ajan haritası: soldaki kasa, projeler ve araçlardan sağdaki ajanlara uzanan renkli bağlantılar.', caption: 'WingWire ajan haritası' }
        ],
        caption: 'Videonun açılışı ve WingWire ajan haritası.'
      },
      ag: {
        type: 'compare',
        items: [
          { src: '/ogretici/gece-ajanlar/dis-hizmetler.jpg', width: 720, height: 1280, alt: 'Dış hizmetler paneli: GitHub, Telegram, web arama, tarayıcı, siteler ve API, ElevenLabs.', caption: 'Ajanların kullandığı dış hizmetler' },
          { src: '/ogretici/gece-ajanlar/emulator.jpg', width: 720, height: 1280, alt: 'Ekranda Android emülatöründe test edilen uygulama ve yanda ajan uygulaması.', caption: 'Mobil ajan emülatörde test ediyor' }
        ],
        caption: 'Hangi ajan hangi araca bağlı, ve o sırada yaptığı iş.'
      },
      hizmetler: {
        type: 'image',
        src: '/ogretici/gece-ajanlar/kontak.jpg',
        width: 2160,
        height: 960,
        alt: 'Videodan 4 saniyede bir alınmış 16 kare: ajan haritası, dış hizmetler, emülatör ve tarayıcı ekranları.',
        caption: 'Videonun her 4 saniyesinden bir kare (0-60 sn).'
      }
    },
    prompt: {
      file: '/ogretici/gece-ajanlar/kendi-ajan-ekibini-kur-prompt.md',
      name: 'kendi-ajan-ekibini-kur-prompt.md',
      title: 'Kendi ajan ekibini kur'
    }
  },
  {
    slug: 'motion-video',
    title: 'Nasıl Yaptık: "Bu Motion Videolar Aslında Video Değil"',
    sub: 'Kod → görünmez tarayıcı → 683 kare → MP4',
    // Arama sonucu ve paylaşım önizlemesi için kısa özet (yazının ilk paragrafından; src/seo/routeMeta.js 160 karaktere kırpar).
    description:
      "Opus 5.5'in bir video üretme modeli yok. Yaptığı şey, size bir web sitesi kodu yazmak. O site bir animasyon oynatıyor, biz de o animasyonu kare kare fotoğraflayıp videoya çeviriyoruz.",
    kind: 'NASIL YAPTIK',
    date: 'EKİM 2026',
    cover: '/ogretici/motion-video/v05_kontak.jpg',
    // TODO(Yusuf): Instagram post linki gelince '#' yerine yaz. '#' kaldıkça buton "yakında" olarak çizilir.
    instagram: '#',
    figures: {
      kontak: {
        type: 'image',
        src: '/ogretici/motion-video/v05_kontak.jpg',
        width: 2188,
        height: 1932,
        alt: 'Videonun her saniyesinden bir kare: MOTION yazısı, kod editörü, tarayıcı, kare yakalama, film şeridi ve telefon ekranına dönüşüm.',
        caption: 'Videonun her saniyesinden bir kare (0–27,28 sn).'
      },
      matte: {
        type: 'compare',
        items: [
          { src: '/ogretici/motion-video/ham-cekim-3sn.jpg', width: 720, height: 1280, alt: 'Ham çekim: Yusuf, oda duvarı önünde konuşuyor.', caption: 'Ham çekim · 3,0 sn' },
          { src: '/ogretici/motion-video/arka-plan-temiz-3sn.jpg', width: 720, height: 1280, alt: 'Aynı kare, arka planı temizlenmiş; arkada şeffaflığı gösteren damalı zemin.', caption: 'Arka plan temizlenmiş · 3,0 sn' }
        ],
        caption: 'Aynı an, iki hâl: soldaki ham çekim, sağdaki RVM ile arka planı kaldırılmış katman (damalı zemin = şeffaf).'
      },
      seritler: {
        type: 'strips',
        items: [
          { src: '/ogretici/motion-video/v05_ilk_0.5sn.jpg', width: 2856, height: 384, alt: 'Videonun ilk 13 karesi, kare kare.', caption: 'İlk 13 kare' },
          { src: '/ogretici/motion-video/v05_bitis.jpg', width: 2856, height: 384, alt: 'Videonun son 13 karesi, kare kare.', caption: 'Son 13 kare' }
        ]
      }
    },
    prompt: {
      file: '/ogretici/motion-video/nasil-yaptik-motion-video-agent-prompt.md',
      name: 'nasil-yaptik-motion-video-agent-prompt.md',
      title: 'Kendi agent\'ına sor'
    }
  }
];

export const postBySlug = slug => POSTS.find(p => p.slug === slug);
