# Program Açmadan Etkileşimli Sunum: QR, Canlı Kelime Bulutu ve Kontrolcü Ekranı

**Kısa cevap:** "Şiirde Hakikat, Zekâda Yapaylık" sunumunu PowerPoint ya da Keynote kullanmadan hazırladım. Sunum tarayıcıda açılan bir web sayfası. Slaytların animasyonlarını Claude kodla yazdı. İzleyiciler ekrandaki QR'ı okutup telefonlarından kelime gönderiyor, kelimeler anında ekrana düşüyor. Ben de kendi bilgisayarımdaki kontrolcü ekranından süreyi, sıradaki slaytı ve gelen cevapları takip ediyorum. Bu yazının sonunda aynı yapıyı kendi konuna kurman için bir skill dosyası var. Dosyayı Claude Code ya da Codex'e ver, önce sana sorular soracak, sonra sunumu senin konuna göre kuracak.

::figure kapak

Sunumun kendisi yayında, tıklayıp ok tuşlarıyla baştan sona gezebilirsin: [Şiirde Hakikat, Zekâda Yapaylık sunumunu aç ↗](https://hamaratlabs.com/okul-projeleri/siirde-hakikat/)

### Sunumun üç ekranı

1. **Sunum ekranı.** Projeksiyona yansıyan, tam ekran, adım adım ilerleyen slaytlar. Ok tuşuna her bastığımda bir sonraki adım geliyor. Her slaytın kendi animasyonu var ve animasyon süs için değil, bir şey anlatmak için var.
2. **İzleyici sayfası.** QR'ı okutan kişinin telefonunda tek bir soru ve tek bir kutu açılıyor. Yazdığı kelime, benim evimdeki bilgisayarın sunucu olarak çalışmasıyla saniyesinde sunum ekranına geliyor. İsim, e-posta, uygulama yok. Aynı telefondan ikinci gönderim kabul edilmiyor.
3. **Kontrolcü ekranı.** Asıl en çok işime yarayan kısım bu. Sunumu yaparken tahtada sunum açık, benim bilgisayarımda kontrolcü açık. İkisi senkron çalışıyor.

::figure etkilesim

::figure bulut

### Kontrolcü ekranında ne var

- **Süre:** Başlayalı ne kadar oldu, plana göre şu an hangi slaytta olmalıyım.
- **Şu anki ve sonraki slayt:** Küçük önizleme. Sıradakini görerek geçişi önceden hazırlıyorum.
- **Konuşmacı notu:** O slaytta söyleyeceğim bir iki cümle.
- **Gelen kelimeler:** Kaç kişinin cevap verdiği, en çok yazılan kelimeler. Uygunsuz bir kelimeyi tek tıkla kaldırabiliyorum, gerekirse elle kelime ekleyebiliyorum.
- **İleri/geri:** Sunumu buradan yönetiyorum. Tahtadaki ekran da aynı anda değişiyor.

::figure kontrolcu

### Animasyon fikri: "şu buton şuradan şuraya" değil

Yapay zekâ ile animasyon yaparken en büyük fark nasıl tarif ettiğinde. "Başlık soldan gelsin" dersen sıradan bir şey çıkar. Bunun yerine hareketin neyi anlatacağını söylemelisin. Örneğin yapay zekânın neden yeni bilgiyi bilmediğini anlatan slaytta ekranda akan metin satırları hızlanıyor, bir sayaç KB'den PB'ye tırmanıyor, sonra her şey tek bir bloğa sıkışıp kilitleniyor. Üstünde "eğitim kesim noktası" yazıyor. Tek bir görüntü, bir paragraf açıklamanın yerini tutuyor.

::figure metafor

Aynı fikir okuma sayfasında da var: şiir ekranda bir kâğıt gibi yaklaşıyor ve ben konuşurken kendi hızımda kayıyor. Yapay zekâ bölümünde ise her tıklamada bir modelin aynı şiirden ne anladığı açılıyor, izleyici modelleri tek tek karşılaştırıyor.

::figure okuma

::figure modeller

Kafandaki mesajı nasıl aktaracağını biliyorsan yapay zekâ bunun için harika bir araç. Kafanda bir şey yoksa ya da anlatamıyorsan, yapay zekâ seni anlamaz ve çıkan iş "yapay zekâ işi" gibi görünür.

### Bu yüzden skill önce soru soruyor

Bizim hazırladığımız dosyanın en önemli özelliği bu. Sunumu senden almadan üretmiyor. İlk iş olarak şunları soruyor:

- Kim dinleyecek, kaç kişi, konuya ne kadar hâkimler?
- Sunum bitince izleyici neyi düşünsün? (Tek cümle. Bunu cevaplamadan ilerlemiyor.)
- Elindeki malzeme ne: notlar, metinler, rakamlar, görseller?
- Anlatacağın gerçek bir hikâye, vaka ya da deney var mı?
- İzleyiciye hangi anda ne soralım, cevapları sonra nasıl kullanalım?
- Hangi görsel dil sana ve konuna uyuyor?

Cevaplarına göre önce bir hikâye planı çıkarıyor: her slaytta ne olacağı, ne kadar süreceği ve animasyonun neyi anlatacağı. Sen onaylayınca kurmaya başlıyor. Senin vermediğin hiçbir rakamı, alıntıyı ya da kaynağı sunuma koymuyor.

Dosyayı iki farklı konuyla denedik: 7. sınıflara "Güneş sistemi ve ölçek" dersi ve belediye esnaf eğitiminde "Instagram'da yerel işletme". Kullanıcı cevaplarını her ikisinde de ayrı ayrı verdik, gerisini ajan yaptı. İki sunum birbirine hiç benzemedi. Fen dersi koyu zeminde defter çizimi gibi çıktı: Güneş futbol topu oluyor, Dünya 23,6 metre ötedeki bir toplu iğne başı, öğrencilerin tahminleri gerçek cevabın yanına diziliyor. Esnaf eğitimi ise dükkân tentesi ve el yazısı fiyat etiketiyle bir mahalle vitrini gibi: profil kontrol listesi, "Hikâyede gördüm" diye gelen müşterilerin çetele defteri ve haftalık fotoğraf planı.

::figure fenklip

::figure fentahmin

::figure esnafklip

::figure esnafoy

### Örnek sunumları kendin dene

::figure testfen

### Ne gerekiyor

- Bilgisayarında çalışan bir kodlama ajanı: Claude Code, Codex, Cursor ya da benzeri.
- Node.js (ajan kurulumu sana anlatır).
- Salonda internet: QR için. İnternet yoksa aynı Wi-Fi üzerinden çalışıyor, o da yoksa sunum yine baştan sona oynuyor ve cevapları kontrolcüden elle ekleyebiliyorsun.
- Ücretli bir servis gerekmiyor.

### Nasıl kullanılır

1. Aşağıdaki dosyayı indir ya da kopyala.
2. Claude Code kullanıyorsan `.claude/skills/etkilesimli-sunum/SKILL.md` olarak kaydet (ya da sohbete doğrudan yapıştır). Codex ya da başka bir ajan kullanıyorsan sohbete yapıştırman yeterli.
3. "Bana şu konuda bir sunum hazırla" de. Ajan soruları soracak; cevapla, planı onayla, gerisini o yapsın.
4. Sunumdan bir gün önce mutlaka prova yap: QR'ı kendi telefonunla okut, kontrolcüden ileri git, süreyi başlat.

::prompt

Bu sunumun yayındaki hâline buradan bakabilirsin: [Şiirde Hakikat, Zekâda Yapaylık sunumunu aç ↗](https://hamaratlabs.com/okul-projeleri/siirde-hakikat/)
