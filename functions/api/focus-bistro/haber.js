// /api/focus-bistro/haber: Focus Bistro çıkınca haber almak isteyenlerin e-posta kaydı.
//   GET  -> { acik }: D1 bağlantısı (FOCUS_BISTRO_DB) var mı. Sayfa formu yalnız true gelirse gösterir.
//   POST { adres, hikaye, onay } -> { tamam: true }. Aynı adres tekrar gelirse cevap değişmez: kayıtlı olduğu belli olmaz.
// Tablo: db/focus-bistro.sql. IP ve tarayıcı bilgisi okunmaz, saklanmaz; adres hiçbir günlüğe yazılmaz.

// Kabul edilen onay cümlesinin ve aydınlatma metninin sürümü. Cümle (public/focus-bistro/ortak/haber.js) ya da metin
// (public/focus-bistro/gizlilik/) değişince bu tarih de değişir.
const ONAY_METNI = '2026-12-30';
const EN_COK_BAYT = 1024;
const ADRES = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:".]+(\.[^\s@<>()[\]\\,;:".]+)*\.[^\s@<>()[\]\\,;:".\d]{2,}$/;

const cevap = (govde, status = 200, ek = {}) =>
  Response.json(govde, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', ...ek } });

// Gövdeyi sınırı aşana kadar okur; aşarsa null (Content-Length yalan söyleyebilir ya da hiç gelmeyebilir).
async function oku(request) {
  if (Number(request.headers.get('Content-Length')) > EN_COK_BAYT) return null;
  if (!request.body) return '';
  const okuyucu = request.body.getReader();
  const cozucu = new TextDecoder();
  let boy = 0;
  let metin = '';
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) return metin + cozucu.decode();
    boy += value.byteLength;
    if (boy > EN_COK_BAYT) {
      await okuyucu.cancel();
      return null;
    }
    metin += cozucu.decode(value, { stream: true });
  }
}

async function kaydet(request, db) {
  // Tarayıcı her POST'ta Origin gönderir; yoksa ya da başkaysa sayfamızdan gelmiyordur.
  if (request.headers.get('Origin') !== new URL(request.url).origin) return cevap({ hata: 'koken' }, 403);
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get('Content-Type') || '')) return cevap({ hata: 'tur' }, 415);
  if (!db) return cevap({ hata: 'kapali' }, 503);

  const metin = await oku(request);
  if (metin === null) return cevap({ hata: 'boyut' }, 413);
  let veri;
  try {
    veri = JSON.parse(metin);
  } catch {
    return cevap({ hata: 'bicim' }, 400);
  }
  if (!veri || typeof veri !== 'object') return cevap({ hata: 'bicim' }, 400);

  // Tuzak alanı insan görmez; dolduran bota başarı söylenir, kayıt yapılmaz.
  if (veri.tuzak) return cevap({ tamam: true });
  const adres = typeof veri.adres === 'string' ? veri.adres.trim().toLowerCase() : '';
  if (adres.length > 254 || !ADRES.test(adres)) return cevap({ hata: 'adres' }, 400);
  if (!['a', 'b', 'c'].includes(veri.hikaye)) return cevap({ hata: 'hikaye' }, 400);
  if (veri.onay !== true) return cevap({ hata: 'onay' }, 400);

  try {
    await db
      .prepare('INSERT INTO kayitlar (adres, hikaye, onay_metni, zaman) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (adres) DO NOTHING')
      .bind(adres, veri.hikaye, ONAY_METNI, new Date().toISOString())
      .run();
  } catch {
    // Hata nesnesi yazılmaz: içinde adres geçebilir.
    console.error('focus-bistro/haber: kayıt yazılamadı');
    return cevap({ hata: 'kayit' }, 503);
  }
  return cevap({ tamam: true });
}

export function onRequest({ request, env }) {
  if (request.method === 'GET') return cevap({ acik: Boolean(env.FOCUS_BISTRO_DB) });
  if (request.method === 'POST') return kaydet(request, env.FOCUS_BISTRO_DB);
  return cevap({ hata: 'yontem' }, 405, { Allow: 'GET, POST' });
}
