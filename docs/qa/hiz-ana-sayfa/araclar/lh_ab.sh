#!/bin/bash
# lh5.sh'teki komutun aynısı (mobil, simulate), önce/sonra dönüşümlü: makine yükü iki tarafa eşit dağılsın.
# kullanım: bash lh_ab.sh <n> <onek-once> <onek-sonra> [ek lighthouse bayrakları]
N="${1:-5}"; A="${2:-once}"; B="${3:-sonra}"; shift 3
cd "$(dirname "$0")"
export PATH=/usr/local/bin:$PATH
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for i in $(seq 1 "$N"); do
  for pair in "$A http://localhost:4601/" "$B http://localhost:4602/"; do
    set -- $pair "$@"
    ONEK=$1; URL=$2; shift 2
    npx -y lighthouse@12 "$URL" ${LH_FF:---form-factor=mobile} --only-categories=performance "$@" \
      --chrome-flags="--headless=new --user-data-dir=/Users/hamaratbey/.hermes/profiles/webdev/cache/scratch/hiz/lhprof/p-$ONEK-$i" \
      --output=json --output-path="lh-$ONEK-$i.json" --quiet
    echo "$ONEK kosu $i rc=$? $(uptime | sed 's/.*load averages: //')"
    sleep 3
  done
done
