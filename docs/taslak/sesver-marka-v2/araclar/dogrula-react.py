"""Tur 4: Perde taslağı | React (/sesver) karşılaştırması, etkileşim ölçümleri, diller, ağırlık, diğer sayfalar.
Sunucular açık olmalı:
  taslak : PORT=<p> node araclar/sunucu.mjs .          (bu klasörden; varsayılan 4873)
  react  : npx serve -s dist -l tcp://127.0.0.1:<p>      (repo kökünden, npm run build sonrası; varsayılan 4872)
  eski   : değişiklikten önceki dist'in kopyası, aynı biçimde (varsayılan 4874; diğer sayfaların gerilemesi için)
Kullanım: python3 araclar/dogrula-react.py [taslak-url] [react-url] [eski-url]
Çıktılar her koşuda yeniden yazılır: olcum/tur4-*.json, shots/react-*.png, olcum/tur4-ozet.md.
Taslak tarafının ham kareleri yalnız paftaya girer (olcum/tur4-kare/, commit'lenmez; olcum/.gitignore).
"""
import json
import os
import subprocess
import sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TASLAK = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4873'
REACT = sys.argv[2] if len(sys.argv) > 2 else 'http://127.0.0.1:4872'
ESKI = sys.argv[3] if len(sys.argv) > 3 else 'http://127.0.0.1:4874'
SESLER = ['belgesel', 'heyecanli', 'masalci', 'tasarim']
ARA = 'olcum/tur4-kare'

DURUM = ['jsdosya', 'araclar/durum.js']
IZLE = ['jsdosya', 'araclar/tasvir-izle.js']
KUTU = ['jsdosya', 'araclar/tasvir-kutu.js']
SAYFA = ['jsdosya', 'araclar/sayfa-kelime.js']
IZ = ['jsdosya', 'araclar/hareket-izi.js']
MP3 = ['js', "performance.getEntriesByType('resource').filter((r) => r.name.includes('.mp3')).length"]
SABITLE = ['js', "document.querySelectorAll('.y1').forEach((e) => { e.style.minHeight = e.getBoundingClientRect().height + 'px'; }); window.scrollTo(0, document.body.scrollHeight); 1"]
BASA = ['js', "window.scrollTo({ top: 0, behavior: 'instant' }); 1"]
VIDEO = ['js', "(() => { const v = document.querySelector('video'); return v ? (v.paused ? 'durdu' : 'oynuyor') : 'yok'; })()"]
VIDEO_BAS = ['js', "(() => { const b = document.querySelector('.cerceve__oynat'); if (b) b.click(); return Boolean(b); })()"]
VIDEO_OYNAT = ['js', "(() => { const v = document.querySelector('video'); v.play(); return 1; })()"]
DIL = ['js', "({ lang: document.documentElement.lang, dir: document.documentElement.dir, url: location.search, h1: document.querySelector('h1').textContent, title: document.title, sw: document.documentElement.scrollWidth, iw: innerWidth })"]


def git(sec):
    return ['js', f"window.scrollTo({{ top: document.querySelector('{sec}').getBoundingClientRect().top + scrollY, behavior: 'instant' }}); 1"]


def kos(url, genislik, adimlar, ad, hareket=None):
    ortam = dict(os.environ)
    if hareket:
        ortam['HAREKET'] = hareket
    cikti = os.path.join('olcum', f'tur4-{ad}.json')
    subprocess.run([sys.executable, 'araclar/olc.py', url, str(genislik), json.dumps(adimlar), cikti],
                   cwd=KOK, env=ortam, check=True, stdout=subprocess.DEVNULL)
    print('tamam', ad)


def pafta(cikti, *kareler):
    subprocess.run([sys.executable, 'araclar/pafta.py', cikti, '1000', *kareler], cwd=KOK, check=True, stdout=subprocess.DEVNULL)


def main():
    os.makedirs(os.path.join(KOK, ARA), exist_ok=True)
    os.makedirs(os.path.join(KOK, 'shots'), exist_ok=True)
    yer = {'taslak': TASLAK + '/1/sayfa/', 'react': REACT + '/sesver'}
    kare = {'taslak': lambda n: f'{ARA}/taslak-{n}.png', 'react': lambda n: f'shots/react-{n}.png'}

    for taraf, url in yer.items():
        # 1) İlk ekran dinlenme + tasvir kutuları.
        for w in (390, 1440):
            kos(url, w, [['bekle', 1.5], MP3, ['olc', 'dinlenme'], KUTU, ['kare', kare[taraf](f'hero-{w}')]], f'{taraf}-hero-{w}')
        # 2) Konuşurken: 0,6 sn sonra 3 sn her karede tasvir sınırı izlenir, hemen ardından kare (aynı an).
        for i, s in enumerate(SESLER):
            kos(url, 390, [['bekle', 1.5], ['bas', i], ['bekle', 0.6], IZLE, ['olc', 'konusma'], DURUM,
                           ['kare', kare[taraf](f'konusma-390-{s}')]], f'{taraf}-konusma-390-{s}')
        kos(url, 1440, [['bekle', 1.5], ['bas', 3], ['bekle', 0.6], IZLE, ['olc', 'konusma'], DURUM,
                        ['kare', kare[taraf]('konusma-1440')]], f'{taraf}-konusma-1440')
        # 3) Bütün sayfa: kelime, boy, aktarılan; tam sayfa kare.
        for w in (390, 1440):
            kos(url, w, [['bekle', 1.5], MP3, ['olc', 'dinlenme'], SAYFA, SABITLE, ['bekle', 1.5], SAYFA, MP3, BASA,
                         ['bekle', 0.5], ['tam', kare[taraf](f'sayfa-{w}-tam')]], f'{taraf}-sayfa-{w}')

    # Paftalar: taslak | React.
    for n in ['hero-390', 'hero-1440', 'konusma-1440', 'sayfa-390-tam', 'sayfa-1440-tam'] + [f'konusma-390-{s}' for s in SESLER]:
        pafta(f'shots/react-pafta-{n}.png', kare['taslak'](n), kare['react'](n))

    r = yer['react']
    # 4) İlk ekran ses akışı (dört ses, Enter/Boşluk), React.
    for w in (390, 1440):
        kos(r, w, [['bekle', 1.5], MP3, ['bas', 1], ['bekle', 1.2], DURUM, ['bas', 0], ['bekle', 1.2], DURUM,
                   ['bas', 0], ['bekle', 0.6], DURUM, ['tus', 3, 'Enter'], ['bekle', 1.2], DURUM,
                   ['tus', 3, ' '], ['bekle', 0.6], DURUM, ['bas', 2], ['bekle', 1.2], DURUM], f'react-akis-{w}')
    # 5) Sayfada akış: ilk ekran, #nasil, #klon, klavye; video ile ses birbirini susturur.
    for w in (390, 1440):
        adim = [['bekle', 1.5], MP3, ['bas', 0], ['bekle', 1.2], DURUM,
                git('#nasil'), ['bekle', 0.4], ['bas', 6], ['bekle', 3.2], DURUM]
        if w == 390:
            adim += [['kare', 'shots/react-sayfa-390-nasil-konusma.png']]
        adim += [git('#klon'), ['bekle', 0.4], ['bas', 8], ['bekle', 1.6], DURUM]
        if w == 390:
            adim += [['kare', 'shots/react-sayfa-390-klon-konusma.png']]
        adim += [['tus', 7, 'Enter'], ['bekle', 1.2], DURUM, ['tus', 7, ' '], ['bekle', 0.6], DURUM,
                 # Video: ses çalarken video başlarsa ses susar; video oynarken ses başlarsa video durur.
                 git('#nasil'), ['bekle', 0.4], ['bas', 4], ['bekle', 1.0], DURUM,
                 git('.bolum--video'), ['bekle', 0.4], VIDEO_BAS, ['bekle', 2.0], VIDEO, DURUM,
                 git('#nasil'), ['bekle', 0.4], ['bas', 5], ['bekle', 1.2], VIDEO, DURUM,
                 VIDEO_OYNAT, ['bekle', 1.5], VIDEO, DURUM]
        kos(r, w, adim, f'react-sayfa-akis-{w}')
    # 6) Hareket azaltma ve hareketli karşılaştırma.
    for w in (390, 1440):
        kos(r, w, [['bekle', 1.5], ['bas', 3], ['bekle', 1.6], IZ, ['bekle', 0.9], IZ, DURUM,
                   ['kare', f'{ARA}/react-azalt-{w}.png']], f'react-azalt-{w}', hareket='reduce')
    kos(r, 390, [['bekle', 1.5], ['bas', 3], ['bekle', 1.6], IZ, ['bekle', 0.9], IZ], 'react-hareketli-390')
    # 7) Diller: EN ve AR (sağdan sola) 390 kareleri; konuşurken altyazı; dil seçici ile geçiş.
    for d in ('en', 'ar'):
        kos(f'{r}?lang={d}', 390, [['bekle', 2.0], ['olc', 'dinlenme'], DIL, ['kare', f'shots/react-dil-{d}-390.png'],
                                    ['bas', 1], ['bekle', 1.5], DURUM, ['kare', f'shots/react-dil-{d}-390-konusma.png'],
                                    SABITLE, ['bekle', 1.0], SAYFA, BASA, ['bekle', 0.5], ['tam', f'shots/react-dil-{d}-390-tam.png']],
            f'react-dil-{d}-390')
    kos(r, 390, [['bekle', 1.5], DIL,
                 ['js', "(() => { const s = document.querySelector('.dil__sec'); s.value = 'de'; s.dispatchEvent(new Event('change', { bubbles: true })); return s.value; })()"],
                 ['bekle', 1.5], DIL,
                 ['js', "(() => { const s = document.querySelector('.dil__sec'); s.value = 'tr'; s.dispatchEvent(new Event('change', { bubbles: true })); return s.value; })()"],
                 ['bekle', 1.0], DIL], 'react-dil-secici')
    # 8) Diğer sayfalar: yeni ve eski derlemede konsol, scrollWidth, sayfa boyu.
    for yol in ('/', '/uretiyorum', '/wingwire', '/titimer'):
        ad = yol.strip('/') or 'ana'
        for taraf, taban in (('yeni', REACT), ('eski', ESKI)):
            for w in (390, 1440):
                kos(taban + yol, w, [['bekle', 2.0], ['js', "({ sw: document.documentElement.scrollWidth, iw: innerWidth, sh: document.documentElement.scrollHeight })"]],
                    f'diger-{ad}-{taraf}-{w}')
    # 10) AR: her ses için konuşan tasvir ile vurgulanan adın yatay merkezi (araclar/ad-hiza.js); TR ve EN de aynı ölçü.
    for d in ('ar', 'en', 'tr'):
        q = '' if d == 'tr' else f'?lang={d}'
        for i, s in enumerate(SESLER):
            adim = [['bekle', 2.0], ['bas', i], ['bekle', 1.5], ['jsdosya', 'araclar/ad-hiza.js']]
            if d == 'ar':
                adim += [['kare', f'{ARA}/ar-hiza-{s}.png']]
            kos(r + q, 390, adim, f'react-hiza-{d}-{s}')
    # 11) Alt bilgi: gizlilik bağlantısı (TR /sesver/gizlilik/, öbür diller /sesver/privacy/).
    AYAK = ['js', "(() => { const a = [...document.querySelectorAll('.ayak a')].map((x) => ({ metin: x.textContent, href: x.getAttribute('href') })); const b = document.querySelector('.ayak').getBoundingClientRect(); return { baglar: a, gorunur: b.top >= 0 && b.bottom <= innerHeight + 1, sw: document.documentElement.scrollWidth, iw: innerWidth }; })()"]
    for d in ('tr', 'en'):
        q = '' if d == 'tr' else f'?lang={d}'
        kos(r + q, 390, [['bekle', 2.0], SABITLE, ['bekle', 1.0], AYAK, ['kare', f'shots/react-altbilgi-{d}-390.png']], f'react-altbilgi-{d}')
    pafta('shots/react-dil-ar-390-hiza.png', *[f'{ARA}/ar-hiza-{s}.png' for s in SESLER])
    pafta('shots/react-pafta-diller-390.png', 'shots/react-dil-en-390.png', 'shots/react-dil-en-390-konusma.png',
          'shots/react-dil-ar-390.png', 'shots/react-dil-ar-390-konusma.png')
    # 9) Bugünkü canlı sayfa (ağırlık ve kelime karşılaştırması; internet gerekir).
    sayfa_adim = [['bekle', 3], MP3, ['olc', 'dinlenme'], SAYFA, ['js', "window.scrollTo(0, document.body.scrollHeight); 1"], ['bekle', 2], SAYFA]
    for w in (390, 1440):
        kos('https://hamaratlabs.com/sesver', w, sayfa_adim, f'canli-{w}')
    kos('https://hamaratlabs.com/sesver?lang=en', 390, sayfa_adim, 'canli-en-390')
    subprocess.run([sys.executable, 'araclar/ozet-tur4.py'], cwd=KOK, check=True,
                   stdout=open(os.path.join(KOK, 'olcum', 'tur4-ozet.md'), 'w'))


if __name__ == '__main__':
    main()
