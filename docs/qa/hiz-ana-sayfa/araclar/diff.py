#!/usr/bin/env python3
# Piksel farkı: iki PNG, fark oranı (kanal farkı > esik), en büyük fark, farklı piksellerin sınır kutusu,
# ayrıca bölge bölge (hero = ilk ekran, küre kutusu, geri kalan) oranlar ve fark görseli.
# kullanım: python3 diff.py a.png b.png fark.png [--esik 8] [--hero Y] [--kure x,y,w,h] [--olcek 2]
import sys, argparse, json
from PIL import Image, ImageChops

ap = argparse.ArgumentParser()
ap.add_argument('a'); ap.add_argument('b'); ap.add_argument('out')
ap.add_argument('--esik', type=int, default=8)
ap.add_argument('--hero', type=int, default=0, help='hero yüksekliği (CSS px)')
ap.add_argument('--kure', default='', help='küre kutusu x,y,w,h (CSS px)')
ap.add_argument('--olcek', type=float, default=1)
a = ap.parse_args()
A = Image.open(a.a).convert('RGB'); B = Image.open(a.b).convert('RGB')
out = {'a_boyut': A.size, 'b_boyut': B.size}
w = min(A.width, B.width); h = min(A.height, B.height)
A = A.crop((0, 0, w, h)); B = B.crop((0, 0, w, h))
D = ImageChops.difference(A, B)
gray = D.convert('L').point(lambda v: 255 if v > a.esik else 0)
def oran(box):
    g = gray.crop(box); hist = g.histogram()
    n = g.width * g.height
    return round(100 * hist[255] / max(1, n), 4)
out['tum_yuzde'] = oran((0, 0, w, h))
out['en_buyuk_kanal_farki'] = max(mx for _, mx in D.getextrema())
out['fark_kutusu'] = gray.getbbox()
s = a.olcek
if a.hero:
    hy = int(a.hero * s)
    out['hero_yuzde'] = oran((0, 0, w, hy))
    rest = [(0, hy, w, h)]
    if a.kure:
        x, y, kw, kh = [int(float(v) * s) for v in a.kure.split(',')]
        pad = int(40 * s)
        kb = (max(0, x - pad), max(0, y - pad), min(w, x + kw + pad), min(h, y + kh + pad))
        out['kure_yuzde'] = oran(kb)
        # hero ve küre dışı: küre kutusunu maskeleyip say
        g = gray.crop((0, hy, w, h)).copy()
        g.paste(0, (kb[0], kb[1] - hy, kb[2], kb[3] - hy))
        out['hero_ve_kure_disi_yuzde'] = round(100 * g.histogram()[255] / (g.width * g.height), 4)
        out['hero_ve_kure_disi_kutu'] = g.getbbox()
    else:
        out['hero_disi_yuzde'] = oran((0, hy, w, h))
vis = Image.blend(A.convert('RGB'), Image.new('RGB', A.size, (255, 255, 255)), 0.6)
vis.paste((255, 0, 0), mask=gray)
vis.save(a.out)
print(json.dumps(out))
