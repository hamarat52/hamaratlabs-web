#!/bin/bash
# Görsel QA toplu: 390 ve 1280, önce (iki kez: gürültü tabanı) / sonra; hareket azaltılmış önce/sonra; etkileşim.
cd /Users/hamaratbey/.hermes/profiles/webdev/cache/scratch/hiz
O=http://localhost:4601/; N=http://localhost:4602/
for w in 390 1280; do
  python3 qa.py $O $w shots/$w-once-a --wait 10 --scroll --port 9491 > shots/$w-once-a.log 2>&1
  python3 qa.py $N $w shots/$w-sonra --wait 10 --scroll --port 9492 > shots/$w-sonra.log 2>&1
  python3 qa.py $O $w shots/$w-once-b --wait 10 --scroll --port 9493 > shots/$w-once-b.log 2>&1
  python3 qa.py $O $w shots/$w-once-rm --reduce --wait 6 --scroll --port 9494 > shots/$w-once-rm.log 2>&1
  python3 qa.py $N $w shots/$w-sonra-rm --reduce --wait 6 --scroll --port 9495 > shots/$w-sonra-rm.log 2>&1
  python3 qa.py $O $w shots/$w-once-et --wait 10 --etkilesim --port 9496 > shots/$w-once-et.log 2>&1
  python3 qa.py $N $w shots/$w-sonra-et --wait 10 --etkilesim --port 9497 > shots/$w-sonra-et.log 2>&1
  echo "$w bitti"
done
