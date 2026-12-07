// www.hamaratlabs.com -> https://hamaratlabs.com kalıcı yönlendirme (301), yol ve sorgu korunur.
// Neden: www de 200 dönüyordu, Google iki kopya görüyordu (SEO, 2026-12-07).
// Yalnız tam olarak www alt alan adı yönlendirilir; diğer her istek olduğu gibi devam eder.
const KAYNAK = 'www.hamaratlabs.com';
const HEDEF = 'hamaratlabs.com';

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname === KAYNAK) {
    url.protocol = 'https:';
    url.hostname = HEDEF;
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }
  return next();
}
