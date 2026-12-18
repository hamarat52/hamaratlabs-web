# Gece 1'de Ben Yatıyorum, Ajanlarım Çalışıyor

**Kısa cevap:** Bilgisayarımda her biri ayrı bir işten sorumlu yapay zeka ajanlarından oluşan küçük bir ekip var. Ajanlar ortak bir not kasasını okuyor, kendi tarayıcılarını kullanıyor ve takıldıklarında bana telefondan haber veriyor. Bu yazıda sistemin parçalarını anlatıyorum ve en sonda kendi ekibini kurman için bir prompt veriyorum. O prompt'u Claude Code ya da Codex'e yapıştırman yeterli.

::figure kanca

### Videoda ne görüyorsun

Saat 00:57. Ekranda kendi uygulamam WingWire'ın ajan haritası açık. Soldan sağa uzanan renkli çizgiler hangi ajanın hangi kaynağa bağlı olduğunu gösteriyor. O sırada:

- **Asistanım** ertesi günkü sunumumu hazırlıyor ve araştırmacı ajandan yardım alıyor.
- **Mobil geliştirici ajan** uygulamayı emülatörde açıp yeni özellikleri test ediyor.
- **Güvenlik ajanı** projelerde güvenlik testi yapıyor.
- **Satış-pazarlama ajanı** yayına alma ve pazar araştırması yapıyor.

Ben de onları kendi hallerine bırakıp yatıyorum. Bir şey takılırsa ya da onay gerekirse bana yazıyorlar; kendi uygulamamda (WingWire) gerekirse sesli arıyorlar.

::figure ag

### Sistemin dört parçası

1. **Ajan çatısı: Hermes Agent.** Nous Research'ün geliştirdiği bir ajan çatısı. Bana en çok yarayan dört özelliği var: kalıcı hafıza, işi yaptıkça biriken "skill" (yöntem) dosyaları, her uzman için ayrı profil ve zamanlanmış işler. Telegram gibi mesaj uygulamalarına da bağlanabiliyor. Her ajanın bir `SOUL.md` dosyası var: görevi, üslubu ve asla yapmayacağı işler orada yazılı.
2. **Ortak hafıza: Obsidian kasası.** Kararlar, proje notları ve "öğrendiklerim" dosyaları düz Markdown olarak burada duruyor. Bir ajan bir hata yapıp ders çıkarınca o dersi buraya yazıyor, böylece diğer ajanlar aynı hatayı tekrarlamıyor.
3. **Uzmanlar ve iş dağıtımı.** Basit işleri asistan kendisi yapıyor. Uzmanlık isteyen işi doğru ajana devrediyor: video işini video ajanına, web işini web ajanına veriyor. Sonucu da kendisi kontrol ediyor. "Bitti" demeden önce dosyayı açıp gerçekten çalıştığını doğrulaması bir kural.
4. **Kontrol: Telegram ve WingWire.** Ajanlarla günlük yazışmayı Telegram'dan yapıyorum; Telegram'da ajan yalnız mesaj atıyor, arama yapmıyor. Sesli arama, geliştirdiğim Android uygulaması WingWire'ın bir özelliği: sohbet ediyorum, onay bekleyen işleri tek dokunuşla onaylıyorum, gerekirse ajan beni arıyor. Uygulama henüz herkese açık değil, geliştirme aşamasında; ayrıntıları WingWire sayfasında: hamaratlabs.com/wingwire

::figure hizmetler

### Kırmızı çizgiler

Ajanlara güvenmenin yolu sınır koymak. Bizim sistemde birkaç kural istisnasız geçerli:

- Silme, satın alma, dışarıya mesaj atma ve bir şey yayınlama benim onayımla yapılıyor.
- Şifre, API anahtarı ve doğrulama kodları sohbete, notlara ya da loglara yazılmıyor.
- Kişisel yedekler ve özel klasörler ajanlara tamamen kapalı. Okumak da yasak.
- Ajanların ayrı bir tarayıcısı ve ayrı hesapları var, benim kişisel hesaplarıma girmiyorlar.

### Nereden başlamalı

Hepsini bir günde kurmaya çalışma. Bir asistan ve bir araştırmacıyla başla. Bir hafta kullan, nerede zaman kaybettiğini gör, ancak ondan sonra yeni uzman ekle. Model maliyeti, kullandığın abonelik ve API'lere göre değişir. Prompt bu yüzden bütçeni de soruyor.

Aşağıdaki prompt'u kopyalayıp bilgisayarında çalışan bir kodlama ajanına (Claude Code, Codex, Cursor) ver. Ajan önce senin işini, bilgisayarını, bütçeni ve sınırlarını soruyor. Sonra bir plan yazıp onayını bekliyor, onay verince kurmaya başlıyor. Her adımda çalıştığını da sana gösteriyor.

::prompt

### Bağlantılar

- Hermes Agent belgeleri: hermes-agent.nousresearch.com/docs
- WingWire: hamaratlabs.com/wingwire
- Obsidian: obsidian.md
