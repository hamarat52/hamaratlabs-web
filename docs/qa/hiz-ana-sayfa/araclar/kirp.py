#!/usr/bin/env python3
# kullanım: python3 kirp.py girdi.png x0 y0 x1 y1 çıktı.png   (görüntü pikseli)
import sys
from PIL import Image
x0, y0, x1, y1 = map(int, sys.argv[2:6])
Image.open(sys.argv[1]).crop((x0, y0, x1, y1)).save(sys.argv[6])
