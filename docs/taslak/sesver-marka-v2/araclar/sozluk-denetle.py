"""/sesver sözlük denetimi: kaynakta çevrilen her Türkçe metin 10 dilin hepsinde var mı, sözlükte kaynağa
karşılığı olmayan (artık kullanılmayan) anahtar kaldı mı, {ad} yer tutucuları ve HTML etiketleri korunmuş mu.
Kullanım (repo kökünden): python3 docs/taslak/sesver-marka-v2/araclar/sozluk-denetle.py [kopyalanacak-klasör]
İsteğe bağlı klasör verilirse önce oradaki <dil>.json dosyaları src/sesver-site/locales/'a kopyalanır.
"""
import json
import os
import re
import shutil
import sys

KOK = os.getcwd()
SITE = os.path.join(KOK, 'src', 'sesver-site')
LOC = os.path.join(SITE, 'locales')
DILLER = ['en', 'es', 'zh', 'hi', 'ar', 'fr', 'pt', 'ru', 'de', 'ja']


def kaynak_anahtarlari():
    jsx = open(os.path.join(SITE, 'SesVerSite.jsx'), encoding='utf-8').read()
    ses = open(os.path.join(SITE, 'sesler.js'), encoding='utf-8').read()
    meta = open(os.path.join(KOK, 'src', 'seo', 'routeMeta.js'), encoding='utf-8').read()
    lit = r"""(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")"""
    anahtar = set()
    for m in re.finditer(r"\bt\(\s*" + lit, jsx):
        anahtar.add(m.group(1) if m.group(1) is not None else m.group(2))
    for alan in ('ad', 'etiket', 'metin', 'k', 'v', 'label'):
        for kaynak in (jsx, ses):
            for m in re.finditer(r"\b" + alan + r":\s*" + lit, kaynak):
                anahtar.add(m.group(1) if m.group(1) is not None else m.group(2))
    # GUVEN dizisi (HTML'li satırlar) ve ORNEK_CUMLE, sayfa başlığı.
    g = re.search(r"const GUVEN = \[(.*?)\];", jsx, re.S)
    for m in re.finditer(lit, g.group(1)):
        anahtar.add(m.group(1) if m.group(1) is not None else m.group(2))
    anahtar.add(re.search(r"export const ORNEK_CUMLE = '([^']*)'", ses).group(1))
    anahtar.add(re.search(r"'/sesver': \{\s*title: '([^']*)'", meta).group(1))
    anahtar = {a.replace("\\'", "'") for a in anahtar if a}
    return anahtar


def etiketler(s):
    return sorted(re.findall(r'</?[a-z]+[^>]*>|\{\w+\}', s))


def main():
    if len(sys.argv) > 1:
        for d in DILLER:
            shutil.copyfile(os.path.join(sys.argv[1], d + '.json'), os.path.join(LOC, d + '.json'))
    gerek = kaynak_anahtarlari()
    hata = 0
    for d in DILLER:
        sozluk = json.load(open(os.path.join(LOC, d + '.json'), encoding='utf-8'))
        anahtarlar = {k for k in sozluk if k != '_dil'}
        eksik = sorted(gerek - anahtarlar)
        fazla = sorted(anahtarlar - gerek)
        bozuk = [k for k in anahtarlar & gerek if etiketler(k) != etiketler(sozluk[k])]
        tire = [k for k, v in sozluk.items() if '\u2014' in v]
        durum = 'tamam' if not (eksik or fazla or bozuk or tire) else 'HATA'
        if durum == 'HATA':
            hata += 1
        print(f"{d}: {len(anahtarlar)} anahtar, eksik {len(eksik)}, fazla {len(fazla)}, etiket/yer tutucu bozuk {len(bozuk)}, em dash {len(tire)} -> {durum}")
        for k in eksik:
            print('   eksik:', k)
        for k in fazla:
            print('   fazla:', k)
        for k in bozuk:
            print('   bozuk:', k)
    print(f"kaynakta çevrilen metin: {len(gerek)}")
    sys.exit(1 if hata else 0)


if __name__ == '__main__':
    main()
