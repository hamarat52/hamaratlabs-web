-- Focus Bistro çıkış haberi kayıtları (Cloudflare D1, Pages bağlantısının adı: FOCUS_BISTRO_DB).
-- Önce tablo kurulur, sonra bağlantı eklenir: sayfa, bağlantıyı görür görmez formu açar.
-- Saklama süresi (public/focus-bistro/gizlilik/): çıkış haberinden sonra en geç 3 ay, her hâlde en geç 31 Aralık 2027.
CREATE TABLE IF NOT EXISTS kayitlar (
  adres TEXT PRIMARY KEY,      -- küçük harfe çevrilmiş e-posta adresi
  hikaye TEXT NOT NULL,        -- kaydın geldiği hikâye: a, b ya da c
  onay_metni TEXT NOT NULL,    -- kabul edilen onay cümlesinin sürümü (ör. 2026-12-30)
  zaman TEXT NOT NULL          -- UTC, ISO 8601
);
