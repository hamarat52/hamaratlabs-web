"""İki PNG arasındaki piksel farkı: python3 fark.py a.png b.png [fark.png]
Çıktı: farklı piksel sayısı, oranı, en büyük kanal farkı (0-255), fark kutusu."""
import sys

from PIL import Image, ImageChops

a = Image.open(sys.argv[1]).convert('RGB')
b = Image.open(sys.argv[2]).convert('RGB')
if a.size != b.size:
    print({'boyut_farkli': [a.size, b.size]})
    sys.exit(0)
r, g, bl = ImageChops.difference(a, b).split()
m = ImageChops.lighter(ImageChops.lighter(r, g), bl)  # piksel başına en büyük kanal farkı
hist = m.histogram()
px = a.width * a.height - hist[0]
mx = max((i for i, n in enumerate(hist) if n), default=0)
print({'a': sys.argv[1].rsplit('/', 1)[-1], 'b': sys.argv[2].rsplit('/', 1)[-1], 'boyut': a.size,
       'farkli_piksel': px, 'oran': round(px / (a.width * a.height), 6), 'en_buyuk_fark': mx, 'kutu': m.getbbox()})
if len(sys.argv) > 3 and px:
    m.point(lambda v: 255 if v else 0).save(sys.argv[3])
