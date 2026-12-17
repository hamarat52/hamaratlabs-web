#!/bin/bash
# İkinci tur: hareket azaltılmış gürültü tabanı (önce iki kez) + etkileşim tekrarları (ses dosyası artık var).
cd /Users/hamaratbey/.hermes/profiles/webdev/cache/scratch/hiz
O=http://localhost:4601/; N=http://localhost:4602/
for w in 390 1280; do
  python3 qa.py $O $w shots/$w-once-rm-b --reduce --wait 6 --scroll --port 9494 > shots/$w-once-rm-b.log 2>&1
  python3 qa.py $N $w shots/$w-sonra-rm-b --reduce --wait 6 --scroll --port 9495 > shots/$w-sonra-rm-b.log 2>&1
  python3 qa.py $O $w shots/$w-once-et2 --wait 10 --etkilesim --port 9496 > shots/$w-once-et2.log 2>&1
  python3 qa.py $N $w shots/$w-sonra-et2 --wait 10 --etkilesim --port 9497 > shots/$w-sonra-et2.log 2>&1
  echo "$w bitti"
done
