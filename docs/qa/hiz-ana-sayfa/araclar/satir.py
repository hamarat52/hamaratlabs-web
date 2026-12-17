#!/usr/bin/env python3
# Fark satır dağılımı: kullanım: python3 satir.py a.png b.png [esik] -> farklı piksel içeren satır aralıkları (200 px dilim)
import sys
from PIL import Image, ImageChops
A = Image.open(sys.argv[1]).convert('RGB'); B = Image.open(sys.argv[2]).convert('RGB')
esik = int(sys.argv[3]) if len(sys.argv) > 3 else 8
w = min(A.width, B.width); h = min(A.height, B.height)
g = ImageChops.difference(A.crop((0, 0, w, h)), B.crop((0, 0, w, h))).convert('L').point(lambda v: 255 if v > esik else 0)
for y in range(0, h, 200):
    c = g.crop((0, y, w, min(h, y + 200)))
    n = c.histogram()[255]
    if n:
        print(y, min(h, y + 200), n, c.getbbox())
