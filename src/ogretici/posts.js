// Öğretici / "Nasıl Yaptık" yazıları. Yeni yazı eklemek için:
//   1. src/ogretici/yazilar/<slug>.md dosyasını yaz (düz markdown: #, ###, **kalın**, `kod`, 1. / - listeler).
//      Metin içinde tek başına satır olarak `::figure <ad>` görsel, `::prompt` kopyalanabilir dosya kutusu koyar.
//   2. Aşağıdaki listeye bir girdi ekle (slug = dosya adı). Görseller public/ogretici/<slug>/ altında durur.
// Yol: /ogretici (liste) ve /ogretici/<slug> (yazı). Sitemap bu dosyadaki `slug:` satırlarını okur.
// Not: Bu dosya ana pakete girer; yazı metinleri ve sayfa bileşeni ayrı parça olarak yüklenir (OgreticiPage).

export const POSTS = [
  {
    slug: 'etkilesimli-sunum',
    title: 'Program Açmadan Etkileşimli Sunum',
    sub: 'QR ile canlı kelime bulutu, senkron kontrolcü ekranı ve önce soru soran sunum skill\'i',
    description:
      'Şiirde Hakikat sunumunu PowerPoint açmadan, tarayıcıda çalışan bir web sayfası olarak hazırladım. İzleyici QR ile katılıyor, ben kontrolcü ekranından yönetiyorum. Kendi konuna kurman için skill dosyası.',
    kind: 'NASIL YAPTIK',
    date: 'ARALIK 2026',
    cover: '/ogretici/etkilesimli-sunum/slayt-1.jpg',
    instagram: 'https://www.instagram.com/reel/DhF6dFuBUT8/',
    figures: {
      kapak: {
        type: 'image',
        src: '/ogretici/etkilesimli-sunum/slayt-1.jpg',
        width: 1600,
        height: 900,
        alt: 'Sunumun kapağı: "Şiirde Hakikat, Zekâda Yapaylık" başlığı altında Didem Madak, Birhan Keskin ve Nilgün Marmara portreleri.',
        caption: 'Sunum ekranı: tarayıcıda açılan 1920×1080 sahne.'
      },
      etkilesim: {
        type: 'compare',
        items: [
          { src: '/ogretici/etkilesimli-sunum/izleyici.jpg', width: 720, height: 1558, alt: 'İzleyicinin telefonunda açılan sayfa: tek soru ve kelime yazma kutusu.', caption: 'İzleyici sayfası (telefon)' },
          { src: '/ogretici/etkilesimli-sunum/reel-kontrolcu.jpg', width: 720, height: 1280, alt: 'Videodan kare: kontrolcü ekranında geçen süre ve gelen kelimeler.', caption: 'Videodan: kontrolcüde gelen kelimeler' }
        ],
        caption: 'İzleyici QR\'ı okutur, kelimesini yazar; kelime sunum ekranına ve kontrolcüye aynı anda düşer.'
      },
      kontrolcu: {
        type: 'image',
        src: '/ogretici/etkilesimli-sunum/konusmaci.jpg',
        width: 1600,
        height: 900,
        alt: 'Kontrolcü ekranı: süre sayacı, şu anki ve sonraki slayt önizlemesi, konuşmacı notu ve canlı kelime paneli.',
        caption: 'Kontrolcü ekranı: süre, şimdiki/sonraki slayt, not ve canlı panel.'
      },
      metafor: {
        type: 'video',
        src: '/ogretici/etkilesimli-sunum/klip/siir-metafor.mp4',
        poster: '/ogretici/etkilesimli-sunum/klip/siir-metafor.jpg',
        width: 1280,
        height: 720,
        alt: 'Metafor slaytı adım adım: zaman çizgisi, KB\'den PB\'ye tırmanan sayaç, eğitim kesim noktası ve internete bağlı arama kutuları.',
        caption: 'Gerçek sunumdan kayıt: her tıklamada bir adım. İnternetin arşivlenmesi ve eğitim kesim noktası.'
      },
      bulut: {
        type: 'video',
        src: '/ogretici/etkilesimli-sunum/klip/siir-bulut.mp4',
        poster: '/ogretici/etkilesimli-sunum/klip/siir-bulut.jpg',
        width: 1280,
        height: 720,
        alt: 'İzleyicilerin yazdığı kelimelerden oluşan kelime bulutu: çocukluk, dil, hasret, melankoli, özlem, hüzün; ardından modellerin aynı şiiri nasıl okuduğu slaytı.',
        caption: 'Etkinlikte gelen gerçek cevaplar: 12 kişi şiir için 1-3 kelime yazdı, bulut kendini yeniden dizdi. Sonraki slaytta aynı şiiri 8 yapay zekâ modeli okuyor.'
      },
      testfen: {
        type: 'image',
        src: '/ogretici/etkilesimli-sunum/test-fen.jpg',
        width: 1600,
        height: 1586,
        alt: 'Test 1, 7. sınıf fen dersi: koyu zeminde el çizimi slaytlar; futbol topu Güneş, öğrenci tahminlerinin çubuk grafiği, ölçekli uzaklık yolculuğu.',
        caption: 'Test 1: 7. sınıf "Güneş sistemi ve ölçek" (11 slayt, adım adım).'
      },
      testesnaf: {
        type: 'image',
        src: '/ogretici/etkilesimli-sunum/test-esnaf.jpg',
        width: 1600,
        height: 986,
        alt: 'Test 2, esnaf eğitimi: krem zeminde yeşil dükkân tentesi, profil kontrol listesi, oylama çubukları ve çetele defteri.',
        caption: 'Test 2: belediye esnaf eğitimi "Instagram\'da yerel işletme" (14 slayt).'
      }
    },
    prompt: {
      file: '/ogretici/etkilesimli-sunum/etkilesimli-sunum-skill.md',
      name: 'etkilesimli-sunum-skill.md',
      title: 'Etkileşimli sunum skill\'i',
      zip: '/ogretici/etkilesimli-sunum/etkilesimli-sunum-skill.zip',
      cta: 'Skill dosyası'
    }
  },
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
