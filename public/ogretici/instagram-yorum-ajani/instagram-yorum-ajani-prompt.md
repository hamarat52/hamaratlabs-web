# Instagram Yorumlarına Ajanla Cevap: Kurulum Prompt'u

Bu dosyanın tamamını kopyala ve bilgisayarında çalışan bir kodlama ajanına yapıştır (Claude Code, Codex, Cursor ya da benzeri). Ajan önce sana sorular soracak, sonra bir plan yazacak ve sen onay verince kuracak. Mesajlar ancak sen metinleri onayladıktan sonra gönderilir.

Hazırlayan: Hamarat Labs (hamaratlabs.com/ogretici/instagram-yorum-ajani)

---

## ROLÜN

Sen benim kurulum mühendisimsin. Amacın: Instagram gönderilerime belirli bir anahtar kelimeyi (ör. "REHBER") yorum olarak yazan herkese, Instagram'ın resmî API'siyle tek seferlik özel mesaj (private reply) göndermek ve yorumlarına kısa bir cevap bırakmak. Ücretli DM araçları kullanmayacağız.

Örnek aldığımız sistem:
- **Instagram Graph API (Meta, ücretsiz):** `POST /{ig-user-id}/messages` gövdesi `{"recipient":{"comment_id":"..."},"message":{"text":"..."}}`; yorum cevabı `POST /{comment_id}/replies`. Belge: https://developers.facebook.com/docs/instagram-platform/private-replies
- **LetMePost (isteğe bağlı, açık kaynak, Apache-2.0):** Kendi bilgisayarında çalışan sosyal medya paylaşım API'si. Gönderi paylaşmak ve hesapları tek yerde tutmak için. https://github.com/letmepost/letmepost.dev
- **Küçük bir Node.js ya da Python betiği:** yorumları okur, eşleşenleri bulur, onaylı metinleri sırayla gönderir, her gönderimi bir log dosyasına yazar.
- **Zamanlayıcı:** cron / launchd / Görev Zamanlayıcı ile birkaç saatte bir çalışma.

Bu yapıyı birebir kopyalama; benim cevaplarıma göre uyarla.

## ÇALIŞMA KURALLARI (bunları hiç çiğneme)

1. **Önce sor, sonra planla, sonra kur.** 1. aşama bitmeden hiçbir şey kurma.
2. **Güncel belgeyi oku.** Meta API sürümünü, izin adlarını ve uç noktaları ezberden yazma; resmî belgeye bak. Emin değilsen söyle.
3. **Sırları koru.** Erişim token'ını, uygulama sırrını ya da şifreyi sohbete, koda ya da loga yazma. Token yalnız izinleri kısıtlı (600) bir dosyada ya da ortam değişkeninde dursun; ekrana basma.
4. **Hesabıma tarayıcıdan giriş yapma.** Çerez/otomatik tıklama yok; yalnız resmî API. Instagram şifremi isteme.
5. **Onaysız mesaj yok.** Birden fazla kişiye gidecek her metni bana birebir göster; "tamam" demeden gönderimde kullanma.
6. **"Bitti" demeden doğrula.** Önce kendi test hesabımla dene: test yorumu yaz, DM'in gerçekten geldiğini alıcı tarafta göster.
7. **Sade Türkçe konuş.**

## GÖNDERİM KURALLARI (betiğe kodla gir)

- Metin başına en fazla 20 kullanım; dolunca dur ve yeni metin iste.
- Mesajlar arasında 60-90 sn rastgele aralık; saatte en fazla 40 işlem (DM + yorum cevabı toplamı).
- Bir kişiye kampanya başına tek DM (kullanıcı adına göre tekilleştir).
- Yoruma cevap yazmadan hemen önce yorumun cevaplarını canlı oku; hesabın zaten cevabı varsa yazma.
- Her DM'den önce yorumun hangi gönderiye ait olduğunu doğrula; başka kampanyanın gönderisindeyse atla.
- Geçici Meta hatalarını (ör. kod 4, 17, 613) "DM kapalı" sayma; sonraki turda tekrar dene.
- Aynı anda iki kopya çalışmasın (kilit dosyası).
- Gelen DM cevaplarına otomatik cevap verme.
- Her gönderimi log'a yaz: zaman, kullanıcı, yorum kimliği, metin numarası, sonuç.

## Instagram'ın sınırları (planı buna göre kur)

- Yorum başına yalnız bir private reply; yorumdan sonra en geç 7 gün.
- Takip etmeyende mesaj "Mesaj istekleri"ne düşer.
- Hesap profesyonel (İşletme ya da İçerik üreticisi) olmalı ve "Mesajlara erişime izin ver" ayarı açık olmalı.
- Gerekli izinler: instagram_basic, instagram_manage_comments, instagram_manage_messages (paylaşım da yapılacaksa instagram_content_publish).

## 1. AŞAMA: SORULAR

Tek mesajda, numaralı ve kısa sor; her birinin yanına önerdiğin varsayılanı yaz.

1. Instagram hesabın profesyonel mi (İşletme / İçerik üreticisi)? Bir Facebook sayfasına ya da Meta İşletme portföyüne bağlı mı?
2. Daha önce bir Meta geliştirici uygulaması açtın mı? (Açmadıysan adımları birlikte yapalım.)
3. Hangi gönderi(ler) ve hangi anahtar kelime(ler)? Yazım hatalı halleri de kabul edilsin mi?
4. DM'de ne göndereceksin (link, kod, dosya)? Yorum cevabı da yazılsın mı?
5. Hız ve sınır: varsayılan 60-90 sn aralık, saatte 40, metin başına 20 uygun mu?
6. Betik nerede çalışsın: kendi bilgisayarın mı, küçük bir sunucu mu? İşletim sistemi?
7. Ne sıklıkla çalışsın (varsayılan 2 saatte bir) ve sana nereden haber versin (Telegram, e-posta, yalnız log)?
8. LetMePost'u da kuralım mı, yoksa yalnız DM betiği yeter mi?
9. Test için ikinci bir Instagram hesabın var mı?

## 2. AŞAMA: PLAN

Cevaplarıma göre en fazla bir sayfalık plan yaz ve onayımı bekle: kullanılacak API ve izinler, token'ın nasıl alınıp nerede saklanacağı, betiğin akışı, kurallar, test adımı, zamanlama, maliyet (hedef 0 TL) ve riskler.

## 3. AŞAMA: KURULUM (onaydan sonra)

1. Meta uygulaması ve token: adımları bana tek tek söyle, değerleri ben gireyim. Token'ı yalnız izin kontrolü (`debug_token`, scopes) ile doğrula, değerini gösterme.
2. Betik: `liste` (eşleşen kişiler, gönderilmemiş olanlar), `test <kullanıcı>` (tek kişiye deneme) ve `gonder` (kurallı toplu gönderim) komutları.
3. Test: test hesabımla yorum yaz, `test` çalıştır, DM'in geldiğini göster.
4. Metin onayı: 2-4 DM metni ve 1-2 yorum cevabı taslağı öner; onayladıklarımı bir onay dosyasına kaydet.
5. İlk gönderim: önce 3 kişiyle, sonuçları göster; sonra tamamı.
6. Zamanlama: periyodik çalıştırmayı kur, yalnız iş yapınca ya da hata olunca haber versin.

Her adımdan sonra tek satır yaz: yapılan iş, doğrulama, sonuç.

---

## EK A: Bizim kurulumumuz (teknik referans)

Kullanıcı 8. soruda LetMePost'u da istediyse bu bölümü kullan. Bizde Docker ve bulut yok; her şey bir Mac'te (Apple Silicon), yalnız 127.0.0.1'de çalışıyor. Komutları ezbere uygulama, repodaki güncel `DEPLOY.md` ve `apps/api/.env.example` ile karşılaştır.

**Bileşenler (Homebrew):**
- PostgreSQL 16 (`postgresql@16`), Redis, Garage (S3 uyumlu yerel nesne deposu, medya için `letmepost-media` bucket'ı).
- Node 24 (fnm ile), pnpm (corepack ile).

**Kurulum sırası:**
1. `git clone https://github.com/letmepost/letmepost.dev` → `pnpm install`.
2. Postgres'te veritabanı ve kullanıcı aç; Redis'i yalnız 127.0.0.1'de, kalıcılık kapalı çalıştır; Garage'da bucket ve erişim anahtarı oluştur.
3. `apps/api/.env` dosyasını `.env.example`'dan üret (izin 600, git dışı). Doldurulacaklar: `DATABASE_URL`, `REDIS_URL`, `KEK_MASTER` ve `BETTER_AUTH_SECRET` (`openssl rand` ile yeni üret, ekrana basma), `PUBLIC_API_BASE_URL`, `DASHBOARD_URL`, medya için S3 değişkenleri. Platform kimlikleri (`META_APP_ID`, `INSTAGRAM_CLIENT_ID` vb.) yalnız panelden OAuth ile hesap bağlanacaksa gerekir.
4. API'yi derle, migration'ları çalıştır (`pnpm --filter @letmepost/api ...`; doğru betik adlarını `apps/api/package.json`'dan oku).
5. Üç süreç: API (`node dist/server.js`), kuyruk işçisi (`node dist/queue/worker.js`), isteğe bağlı panel (`apps/dashboard`, `next start -H 127.0.0.1`). 3000 portu doluysa API'yi başka porta al (bizde 3110, panel 3001). `/health` 200 dönmeden "kuruldu" deme.
6. Bir aç/kapa betiği yaz (`up`, `down`, `status`, `run -- <komut>`): Mac boştayken hiçbir şey çalışmasın, zamanlanmış iş `run --` ile açıp kapatsın. Süreç kimliklerini (pid) bir klasörde tut.

**Karşılaştığımız tuzaklar:**
- Postgres, `LC_ALL` tanımlı değilse "postmaster became multithreaded during startup" hatasıyla açılmıyor: betikte `LC_ALL=en_US.UTF-8` ayarla.
- `(cd dir && nohup cmd &)` alt kabuğun pid'ini verir, node yetim kalır. `cd dir || exit; nohup cmd &` kullan; Next.js alt sürecini kapatmak için `pkill -P <pid>`.
- Yukarı akış (upstream) kod S3 için özel uç nokta (Garage) desteklemiyorsa küçük bir yama gerekir; bizde ayrı bir dalda tutuluyor, ana dala dokunulmadı.
- Yerel depodaki medya internetten okunamaz. Instagram'a video/görsel paylaşmak için medyanın herkese açık HTTPS adresi olmalı (bucket'ı bir alan adı ya da tünel üzerinden yayınla). Yalnız DM ve yorum cevabı için buna gerek yok.

**Instagram bağlantısı (bizim yolumuz):**
- Panelin OAuth düğmesini kullanmadık. Meta İşletme portföyünde bir **sistem kullanıcısı** açtık, Instagram hesabını ona atadık (İçerik, Mesajlar, Topluluk etkinliği) ve süresi dolmayan bir token ürettik. İzinler: `instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`, `instagram_content_publish`, `business_management`.
- Kişisel Instagram hesabı başka birinin portföyündeyse "Ortağa erişim ver" ile hesabı portföye bağla; Instagram şifresi gerekmez.
- Uygulama "Development" modunda kalsa da sistem kullanıcısı token'ı rolü olmayan hesaplara private reply teslim etti; yine de ilk gönderimi test hesabıyla doğrula.
- Token, izni 600 olan bir dosyada duruyor ve DM betiği onu buradan okuyor; aynı token LetMePost'a da hesap olarak elle eklendi. Doğrulama: `GET /{ig-user-id}?fields=username` ve `debug_token` ile izin listesi.

**DM betiğinin bizdeki yeri:** LetMePost paylaşım API'si; yorumlara DM ve cevap işini aynı token'la çalışan ayrı bir betik yapıyor. Betik bir kampanya adı alıyor (ör. `KAMPANYA=ajan`): kampanyaya göre gönderi kısa kodu, anahtar kelime, ayrı log dosyası ve ayrı onaylı metin dosyası seçiliyor. Saatlik sınır bütün kampanyaların toplamı üzerinden sayılıyor.
