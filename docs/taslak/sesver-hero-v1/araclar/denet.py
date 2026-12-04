"""Tüm ölçüm JSON'larında: her adımda scrollWidth == innerWidth mi, konsol kaydı, dış istek. python3 denet.py ../olcum"""
import glob
import json
import os
import sys

kotu = 0
n = 0
for p in sorted(glob.glob(os.path.join(sys.argv[1], '**', '*.json'), recursive=True)):
    with open(p) as f:
        r = json.load(f)
    for k, o in r.get('olcumler', {}).items():
        n += 1
        if o['scrollWidth'] != o['innerWidth']:
            kotu += 1
            print('TAŞMA', os.path.basename(p), k, o['scrollWidth'], o['innerWidth'])
    if r.get('konsol'):
        kotu += 1
        print('KONSOL', os.path.basename(p), r['konsol'])
    if r.get('dis_istek'):
        kotu += 1
        print('DIŞ İSTEK', os.path.basename(p), r['dis_istek'])
print(f'{n} ölçüm adımı, sorun {kotu}')
