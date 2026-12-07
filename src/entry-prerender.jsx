// Derleme zamanı ön-render girişi (yalnız Node'da, scripts/prerender-routes.mjs kullanır; tarayıcı paketine girmez).
// `vite build --ssr src/entry-prerender.jsx --outDir dist-ssr` ile derlenir; böylece görsel/asset adresleri
// istemci derlemesiyle aynı (hash'li) çıkar. window.location'ı çağıran betik her rotadan önce ayarlar.
import { prerender } from 'react-dom/static';
import App from './App.jsx';

export async function render() {
  // progressiveChunkSize: büyük Suspense sınırları ayrı parça (template + satır içi betik) olarak yazılmasın, metin yerinde dursun.
  const { prelude } = await prerender(<App />, { progressiveChunkSize: Number.MAX_SAFE_INTEGER });
  const reader = prelude.getReader();
  const decoder = new TextDecoder();
  let html = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    html += decoder.decode(value, { stream: true });
  }
  return html + decoder.decode();
}
