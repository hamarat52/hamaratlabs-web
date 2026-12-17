#!/usr/bin/env python3
# Yan yana: python3 yanyana.py çıktı.png a.png b.png [c.png ...]  (aynı yükseklikte, aralarında 12 px boşluk)
# Ek: her görüntünün ilk ekranında kar pikseli sayısı (zeminden belirgin yeşil pikseller) yazdırılır.
import sys
from PIL import Image
ims = [Image.open(p).convert('RGB') for p in sys.argv[2:]]
h = max(i.height for i in ims); w = sum(i.width for i in ims) + 12 * (len(ims) - 1)
out = Image.new('RGB', (w, h), (255, 0, 255)); x = 0
for p, i in zip(sys.argv[2:], ims):
    out.paste(i, (x, 0)); x += i.width + 12
    px = i.load(); n = 0
    for yy in range(0, i.height, 2):
        for xx in range(0, i.width, 2):
            r, g, b = px[xx, yy]
            if g - r > 25 and g - b > 40: n += 1
    print(p, 'yesil piksel (2x2 örnek):', n)
out.save(sys.argv[1])
