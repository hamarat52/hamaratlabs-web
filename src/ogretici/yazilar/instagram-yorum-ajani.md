# 540 Yoruma Ajanım Cevap Verdi, 0 Lira Ödedim

**Kısa cevap:** Bir videom beklediğimden çok izlendi ve "AJAN" yazıp link bekleyen yüzlerce yorum geldi. Ücretli bir DM aracı kullanmak yerine kendi bilgisayarımda açık kaynak **LetMePost**'u çalıştırdım ve Haberci adlı ajanıma küçük bir betik yazdırdım. Ajan anahtar kelimeyi yazan herkese DM'den linki gönderiyor ve yorumuna da kısa bir cevap bırakıyor. Bu yazıda sistemin nasıl çalıştığını, uyduğum kuralları ve Instagram'ın sınırlarını anlatıyorum. En sonda kendi sistemini kurman için bir prompt var.

::figure kanca

### Sorun

Gece 1'de çektiğim ajan videosu bir günde 500'ü aşkın yorum aldı. Videonun sonunda "yorumlara AJAN yaz, linki göndereyim" demiştim ama buna hazır değildim. Herkese elle DM atmak saatler sürerdi. Hazır araçların çoğu da aylık ücretliydi.

### Sistem nasıl çalışıyor

1. **Instagram bağlantısı.** Hesabım profesyonel bir hesap ve Meta'nın resmî Instagram API'sine bağlı. Mesajlar ve yorum cevapları bu API üzerinden gidiyor; tarayıcıda hesaba giriş yapan bir bot yok.
2. **LetMePost.** Açık kaynak (Apache-2.0) bir sosyal medya paylaşım API'si. Kendi Mac'imde, kendi veritabanıyla çalışıyor; Docker, bulut hesabı ya da aylık ücret yok. Postgres, Redis ve yerel bir S3 deposuyla birlikte yalnız gerektiğinde açılıp kapanıyor. Bizim kurulumun teknik ayrıntıları (bileşenler, sıra, karşılaştığımız tuzaklar) aşağıdaki prompt dosyasının sonunda.
3. **Ajanın betiği.** Haberci ajanım, Instagram'ın "private reply" özelliğini kullanan küçük bir betik yazdı. Betik gönderinin yorumlarını okuyor, anahtar kelimeyi yazanları buluyor, onaylanmış metinlerden birini DM olarak gönderiyor ve yorumun altına "DM'den yazdım" diye cevap bırakıyor.
4. **Zamanlama.** Betik iki saatte bir kendiliğinden çalışıyor. Yalnız yeni bir şey gönderdiğinde ya da bir hata çıktığında bana haber veriyor.

::figure panel

### Kurallarım

Otomasyon hız ister ama hesabın kısıtlanması ya da insanların spam görmesi her şeyi bozar. Bu yüzden ajanın uyduğu kurallar şunlar:

- **Her metni önce ben onaylıyorum.** Ajan kendi uydurduğu bir mesajı göndermiyor.
- **Aynı metin en fazla 20 kez.** Metin hakkı dolunca sistem duruyor ve yeni metin için onay istiyor.
- **Mesajlar arasında 1-1,5 dakika.** Saatte en fazla 40 işlem. Hepsi aynı anda gitmiyor.
- **Bir kişiye tek DM.** Aynı kişi ikinci kez yorum yazsa bile ikinci mesaj gitmiyor. Yorumuna zaten ben cevap verdiysem ajan yazmıyor.
- **Kampanyalar karışmıyor.** "AJAN" videosuna yorum yazan kişiye "SUNUM" videosunun linki gitmiyor; ajan her DM'den önce yorumun hangi videoda olduğuna bakıyor.
- **Gelen cevaplara otomatik cevap yok.** İnsanların DM'de yazdıklarını ben okuyorum.

### Instagram'ın sınırları

- Her yoruma yalnız **bir** özel mesaj gönderilebiliyor ve bu, yorumdan sonraki **7 gün** içinde olmalı.
- Seni takip etmeyen kişide mesaj "Mesaj istekleri" klasörüne düşüyor.
- Hesabında "Mesajlara erişime izin ver" ayarı açık olmalı. Bu ayar profesyonel hesabın araçlar bölümünde duruyor.
- Meta, uygulama başına saatlik bir istek sınırı uyguluyor. Çok hızlı gönderirsen bir süre bekletiyor; betik bu hatayı "mesaj kapalı" saymıyor, sonraki turda tekrar deniyor.

### Sonuç

İlk iki günde 200'den fazla kişiye link gitti, hiçbir kişiye iki mesaj gitmedi. Aynı sistemi şimdi her yeni videoda ayrı bir anahtar kelimeyle kullanıyorum. Maliyeti 0 lira: LetMePost açık kaynak, Instagram API'si ücretsiz, betik de ajanın kendi yazdığı birkaç yüz satır kod.

### Kendi sistemini kur

Aşağıdaki prompt'u bilgisayarında çalışan bir kodlama ajanına (Claude Code, Codex, Cursor) ver. Ajan önce hesabını, gönderini ve kurallarını soruyor; sonra planı yazıp onayını bekliyor. Mesajlar ancak sen metinleri onayladıktan sonra gidiyor.

::prompt

### Bağlantılar

- LetMePost: [letmepost.dev](https://letmepost.dev) · kaynak kod: [github.com/letmepost/letmepost.dev](https://github.com/letmepost/letmepost.dev)
- Instagram private reply belgesi: [developers.facebook.com](https://developers.facebook.com/docs/instagram-platform/private-replies)
- Ajan ekibimi anlattığım yazı: [Gece 1'de Ben Yatıyorum, Ajanlarım Çalışıyor](/ogretici/gece-ajanlar)
