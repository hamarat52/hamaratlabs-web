#!/bin/bash
# Yeni sözlük anahtarını 10 dile ekler ("_dil" satırının hemen altına). Bir kez çalıştırılır.
set -e
cd "$(dirname "$0")/../../../../src/sesver-site/locales"
add() {
  local f="$1.json" v="$2"
  grep -q '"{ad} sesini dinle"' "$f" && { echo "$f zaten var"; return; }
  sed -n '2p' "$f" | grep -q '"_dil"' || { echo "$f: 2. satır _dil değil"; exit 1; }
  sed -i '' "2a\\
  \"{ad} sesini dinle\": \"$v\",
" "$f"
  echo "$f eklendi"
}
add en 'Listen to {ad}'
add es 'Escuchar a {ad}'
add zh '收听{ad}'
add hi '{ad} की आवाज़ सुनें'
add ar 'استمع إلى {ad}'
add fr 'Écouter {ad}'
add pt 'Ouvir {ad}'
add ru 'Послушать: {ad}'
add de '{ad} anhören'
add ja '{ad}の声を聞く'
