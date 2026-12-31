import { createRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import App, { yolunSayfasiniHazirla } from './App.jsx'

// StrictMode kapalı: geliştirme modunda efektleri iki kez kurup söküyor ve
// Gradient ASCII / Pixel Snow gibi bileşenler söküşte WebGL bağlamını kalıcı öldürüyor.
const baslat = () => createRoot(document.getElementById('root')).render(<App />)

// Parça inemezse de başlat: React.lazy yeniden dener, hata olursa eskisi gibi davranır.
const hazirlik = yolunSayfasiniHazirla()
if (hazirlik) hazirlik.then(baslat, baslat)
else baslat()
