"""Perde bütün sayfa taslağını üretir: 1/sayfa/_kaynak.html içindeki <!-- PERDE --> yerine
1/index.html'deki ilk ekran bloğunu (PERDE:BAS ... PERDE:SON) koyar, 1/sayfa/index.html'i yazar.
İlk ekran tek yerde düzenlenir (1/index.html); sayfa her koşuda yeniden üretilir.
Kullanım: python3 araclar/sayfa-uret.py
"""
import os
import re

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    with open(os.path.join(KOK, '1', 'index.html'), encoding='utf-8') as f:
        hero = f.read()
    m = re.search(r'<!-- PERDE:BAS.*?-->\n(.*?)<!-- PERDE:SON -->', hero, re.S)
    if not m:
        raise SystemExit('1/index.html içinde PERDE:BAS / PERDE:SON işaretleri yok')
    blok = m.group(1)
    # Sayfada tek <main> olsun: ilk ekranın gövdesi div'e döner. İmza sayfanın başına gider.
    blok = blok.replace('<main class="govde">', '<div class="govde">', 1)
    i = blok.rfind('</main>')
    blok = blok[:i] + '</div>' + blok[i + len('</main>'):]
    blok = blok.replace('<div class="y1" data-hero', '<div class="y1" id="ust" data-hero', 1)
    blok = blok.replace('<a class="imza" href="./"', '<a class="imza" href="#ust"', 1)
    with open(os.path.join(KOK, '1', 'sayfa', '_kaynak.html'), encoding='utf-8') as f:
        kaynak = f.read()
    if '<!-- PERDE -->' not in kaynak:
        raise SystemExit('_kaynak.html içinde <!-- PERDE --> yok')
    cikti = kaynak.replace('<!-- PERDE -->', blok.strip())
    if '\u2014' in cikti:
        raise SystemExit('em dash bulundu')
    with open(os.path.join(KOK, '1', 'sayfa', 'index.html'), 'w', encoding='utf-8') as f:
        f.write(cikti)
    print('1/sayfa/index.html yazıldı,', len(cikti), 'bayt')


if __name__ == '__main__':
    main()
