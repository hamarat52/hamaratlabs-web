### İlk ekran (dinlenme)

| yön | genişlik | kelime (hero) | kelime (nav dahil) | başlık görünür | indirme düğmesi | avatar kutuları (g×y px) | scrollWidth/innerWidth | açılışta mp3 | dış istek | konsol |
|---|---|---|---|---|---|---|---|---|---|---|
| a | 390 | 18 | 22 | evet | Ücretsiz indir (görünür) | 114×169, 114×169, 114×169 | 390/390 | 0 | 0 | 0 |
| a | 1440 | 19 | 29 | evet | Mac için indir (görünür) | 200×273, 200×273, 200×273 | 1440/1440 | 0 | 0 | 0 |
| b | 390 | 18 | 22 | evet | Ücretsiz indir (görünür) | 165×171, 205×234, 165×171 | 390/390 | 0 | 0 | 0 |
| b | 1440 | 19 | 29 | evet | Mac için indir (görünür) | 199×230, 249×280, 200×230 | 1440/1440 | 0 | 0 | 0 |
| c | 390 | 18 | 22 | evet | Ücretsiz indir (görünür) | 113×175, 113×175, 113×175 | 390/390 | 0 | 0 | 0 |
| c | 1440 | 19 | 29 | evet | Mac için indir (görünür) | 197×289, 197×289, 197×289 | 1440/1440 | 0 | 0 | 0 |

### Ses akışı (aynı oturumda sırayla)

| yön | genişlik | 1 sunucuya bas | 2 belgesele bas | 3 belgesele yine bas | 4 masalcı Enter | 5 masalcı Boşluk | inen mp3 (sıra) |
|---|---|---|---|---|---|---|---|
| a | 390 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |
| a | 1440 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |
| b | 390 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |
| b | 1440 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |
| c | 390 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |
| c | 1440 | basılı=heyecanli çalan=heyecanli | basılı=belgesel çalan=belgesel | basılı=- çalan=- | basılı=masalci çalan=masalci | basılı=- çalan=- | heyecanli → belgesel → masalci |

### Hareket azaltma (390)

- a (ayar açılışta açık): basılı=heyecanli çalan=heyecanli; satır içi stil: `belgesel:-|transform=0 ; heyecanli:-|transform=0 ; masalci:-|transform=0`; konsol 0
- a (ayar konuşurken açıldı): önce `belgesel:-|transform=0 ; heyecanli:--lvl: 0.307;|transform=0 ; masalci:-|transform=0` → sonra `belgesel:-|transform=0 ; heyecanli:-|transform=0 ; masalci:-|transform=0`, çalan=heyecanli; konsol 0
- b (ayar açılışta açık): basılı=heyecanli çalan=heyecanli; satır içi stil: `belgesel:-|transform=0 ; heyecanli:-|transform=0 ; masalci:-|transform=0`; konsol 0
- b (ayar konuşurken açıldı): önce `belgesel:-|transform=0 ; heyecanli:--lvl: 0.197;|transform=41 ; masalci:-|transform=0` → sonra `belgesel:-|transform=0 ; heyecanli:-|transform=0 ; masalci:-|transform=0`, çalan=heyecanli; konsol 0
- c (ayar açılışta açık): basılı=heyecanli çalan=heyecanli; satır içi stil: `belgesel:-|transform=0 ; heyecanli:-|transform=0 ; masalci:-|transform=0`; konsol 0
- c (ayar konuşurken açıldı): önce `belgesel:-|transform=0 ; heyecanli:--lvl: 0.337;|transform=14 ; masalci:-|transform=0` → sonra `belgesel:-|transform=0 ; heyecanli:-|transform=0 ; masalci:-|transform=0`, çalan=heyecanli; konsol 0

### Diller (390, ilk avatar)

- dil-ar-a: h1 `ما تكتبه،يتحوّل إلى صوت.`, düğme `نزّل مجانًا`, kelime(hero) 20, scrollWidth 390/390, çalan belgesel, konsol 0
- dil-ar-b: h1 `ما تكتبه،يتحوّل إلى صوت.`, düğme `نزّل مجانًا`, kelime(hero) 20, scrollWidth 390/390, çalan belgesel, konsol 0
- dil-ar-c: h1 `ما تكتبه،يتحوّل إلى صوت.`, düğme `نزّل مجانًا`, kelime(hero) 20, scrollWidth 390/390, çalan belgesel, konsol 0
- dil-en-a: h1 `What you write,becomes speech.`, düğme `Download free`, kelime(hero) 20, scrollWidth 390/390, çalan belgesel, konsol 0
- dil-en-b: h1 `What you write,becomes speech.`, düğme `Download free`, kelime(hero) 20, scrollWidth 390/390, çalan belgesel, konsol 0
- dil-en-c: h1 `What you write,becomes speech.`, düğme `Download free`, kelime(hero) 20, scrollWidth 390/390, çalan belgesel, konsol 0
- dil-ja-a: h1 `書いた言葉を、声に。`, düğme `無料ダウンロード`, kelime(hero) 9, scrollWidth 390/390, çalan belgesel, konsol 0
- dil-ja-b: h1 `書いた言葉を、声に。`, düğme `無料ダウンロード`, kelime(hero) 9, scrollWidth 390/390, çalan belgesel, konsol 0
- dil-ja-c: h1 `書いた言葉を、声に。`, düğme `無料ダウンロード`, kelime(hero) 9, scrollWidth 390/390, çalan belgesel, konsol 0

### Parametresiz /sesver eşitliği

- fark 390: `{'a': 'eski-390.png', 'b': 'yeni-390.png', 'boyut': (780, 1688), 'farkli_piksel': 90790, 'oran': 0.068956, 'en_buyuk_fark': 2, 'kutu': (0, 0, 780, 1688)}`
- kontrol 390: `{'a': 'eski-390.png', 'b': 'eski2-390.png', 'boyut': (780, 1688), 'farkli_piksel': 0, 'oran': 0.0, 'en_buyuk_fark': 0, 'kutu': None}`
  - eski: kelime(hero) 49, scrollHeight 8683, Hero parçası [], mp3 0, konsol 0
  - yeni: kelime(hero) 49, scrollHeight 8683, Hero parçası [], mp3 0, konsol 0
- fark 1440: `{'a': 'eski-1440.png', 'b': 'yeni-1440.png', 'boyut': (1440, 900), 'farkli_piksel': 0, 'oran': 0.0, 'en_buyuk_fark': 0, 'kutu': None}`
- kontrol 1440: `{'a': 'eski-1440.png', 'b': 'eski2-1440.png', 'boyut': (1440, 900), 'farkli_piksel': 0, 'oran': 0.0, 'en_buyuk_fark': 0, 'kutu': None}`
  - eski: kelime(hero) 50, scrollHeight 8960, Hero parçası [], mp3 0, konsol 0
  - yeni: kelime(hero) 50, scrollHeight 8960, Hero parçası [], mp3 0, konsol 0
