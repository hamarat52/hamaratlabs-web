"""Tur 3 ölçümü ve kareleri: Perde ilk ekranı (1/) ve bütün sayfa (1/sayfa/).
Önizleme sunucusu açık olmalı (ör. PORT=4871 node araclar/sunucu.mjs .).
Kullanım: python3 araclar/dogrula-tur3.py [taban-url]   (varsayılan http://127.0.0.1:4871)
Çıktılar her koşuda yeniden yazılır: olcum/tur3-*.json, shots/perde3-*.png, shots/sayfa-*.png, olcum/tur3-ozet.md.
"""
import json
import os
import subprocess
import sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TABAN = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4871'
SESLER = ['belgesel', 'heyecanli', 'masalci', 'tasarim']
DURUM = ['jsdosya', 'araclar/durum.js']
KUTU = ['jsdosya', 'araclar/tasvir-kutu.js']
IZLE = ['jsdosya', 'araclar/tasvir-izle.js']
SAYFA = ['jsdosya', 'araclar/sayfa-kelime.js']
IZ = ['jsdosya', 'araclar/hareket-izi.js']
MP3 = ['js', "performance.getEntriesByType('resource').filter((r) => r.name.includes('.mp3')).length"]
SABITLE = ['js', "document.querySelectorAll('.y1').forEach((e) => { e.style.minHeight = e.getBoundingClientRect().height + 'px'; }); window.scrollTo(0, document.body.scrollHeight); 1"]
BASA = ['js', "window.scrollTo({ top: 0, behavior: 'instant' }); 1"]


def git(sec):
    return ['js', f"window.scrollTo({{ top: document.querySelector('{sec}').getBoundingClientRect().top + scrollY, behavior: 'instant' }}); 1"]


def kos(yol, genislik, adimlar, ad, hareket=None):
    ortam = dict(os.environ)
    if hareket:
        ortam['HAREKET'] = hareket
    cikti = os.path.join('olcum', f'tur3-{ad}.json')
    subprocess.run([sys.executable, 'araclar/olc.py', TABAN + yol, str(genislik), json.dumps(adimlar), cikti],
                   cwd=KOK, env=ortam, check=True, stdout=subprocess.DEVNULL)
    print('tamam', ad)


def main():
    os.makedirs(os.path.join(KOK, 'olcum'), exist_ok=True)
    os.makedirs(os.path.join(KOK, 'shots'), exist_ok=True)
    # 1) Perde ilk ekranı: dinlenme, tasvir kutuları.
    for w in (390, 1440):
        kos('/1/', w, [['bekle', 1.2], MP3, ['olc', 'dinlenme'], KUTU, ['kare', f'shots/perde3-hero-{w}.png']], f'hero-{w}')
    # 2) Telefonda dört sesin konuşma karesi. Konuşurken 3 sn her karede tasvir sınırları izlenir (tasvir-izle.js),
    #    kare izlemeden hemen sonra (tıklamadan ~3,6 sn sonra) alınır.
    for i, s in enumerate(SESLER):
        kos('/1/', 390, [['bekle', 1], ['bas', i], ['bekle', 0.6], IZLE, ['olc', 'konusma'], DURUM,
                         ['kare', f'shots/perde3-konusma-390-{s}.png']], f'konusma-390-{s}')
    kos('/1/', 1440, [['bekle', 1], ['bas', 3], ['bekle', 0.6], IZLE, ['olc', 'konusma'], DURUM,
                      ['kare', 'shots/perde3-konusma-1440.png']], 'konusma-1440')
    # 3) Ses akışı (dört ses, aynı oturum).
    for w in (390, 1440):
        kos('/1/', w, [['bekle', 1], MP3, ['bas', 1], ['bekle', 1.2], DURUM, ['bas', 0], ['bekle', 1.2], DURUM,
                       ['bas', 0], ['bekle', 0.6], DURUM, ['tus', 3, 'Enter'], ['bekle', 1.2], DURUM,
                       ['tus', 3, ' '], ['bekle', 0.6], DURUM, ['bas', 2], ['bekle', 1.2], DURUM], f'akis-{w}')
    # 4) Hareket azaltma (sayfa açılmadan önce verilir) ve aynı sınamanın hareketli kipte ayırt ettiği.
    for w in (390, 1440):
        kos('/1/', w, [['bekle', 1], ['bas', 3], ['bekle', 1.6], IZ, ['bekle', 0.9], IZ, DURUM,
                       ['kare', f'olcum/tur3-azalt-{w}.png']], f'azalt-{w}', hareket='reduce')
    kos('/1/', 390, [['bekle', 1], ['bas', 3], ['bekle', 1.6], IZ, ['bekle', 0.9], IZ], 'hareketli-390')
    # 5) Bütün sayfa: ilk ekran kelimeleri, açılış aktarımı, tam sayfa (kaydırınca tembel kapak iner), kareler.
    for w in (390, 1440):
        adim = [['bekle', 1.2], MP3, ['olc', 'dinlenme'], SAYFA, SABITLE, ['bekle', 1.5], SAYFA, MP3, BASA, ['bekle', 0.5],
                ['tam', f'shots/sayfa-{w}-tam.png']]
        kos('/1/sayfa/', w, adim, f'sayfa-{w}')
    bolumler = ['#ust', '#nasil', '.bolum--video', '#repertuvar', '#klon', '#yerel', '#kur']
    adim = [['bekle', 1]]
    for n, sec in enumerate(bolumler, 1):
        adim += [git(sec), ['bekle', 0.6], ['kare', f'shots/sayfa-390-{n}.png']]
    kos('/1/sayfa/', 390, adim, 'sayfa-390-bolumler')
    # 6) Sayfada ses akışı: ilk ekran, #nasil, #klon (klavye) aynı motor, aynı anda tek ses.
    for w in (390, 1440):
        adim = [['bekle', 1], MP3, ['bas', 0], ['bekle', 1.2], DURUM,
                git('#nasil'), ['bekle', 0.4], ['bas', 6], ['bekle', 3.2], DURUM]
        if w == 390:
            adim += [['kare', 'shots/sayfa-390-nasil-konusma.png']]
        adim += [git('#klon'), ['bekle', 0.4], ['bas', 8], ['bekle', 1.6], DURUM]
        if w == 390:
            adim += [['kare', 'shots/sayfa-390-klon-konusma.png']]
        adim += [['tus', 7, 'Enter'], ['bekle', 1.2], DURUM, ['tus', 7, ' '], ['bekle', 0.6], DURUM]
        kos('/1/sayfa/', w, adim, f'sayfa-akis-{w}')
    subprocess.run([sys.executable, 'araclar/ozet-tur3.py'], cwd=KOK, check=True,
                   stdout=open(os.path.join(KOK, 'olcum', 'tur3-ozet.md'), 'w'))


if __name__ == '__main__':
    main()
