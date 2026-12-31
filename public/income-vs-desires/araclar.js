/**
 * Yeni yıl yazılarındaki üç küçük araç: zam, gider tablosu, iPhone.
 * Sayfalar scripts/ivd-yeniyil.mjs ile üretilir; ilk değerlerin sonucu HTML'de
 * hazır gelir, bu dosya yalnız kullanıcı bir şey yazınca aynı hesabı tekrarlar.
 * Para alanı ve süre biçimi calc.js'teki IVDCalc'tan gelir. Her şey tarayıcıda
 * hesaplanır; hiçbir değer gönderilmez ya da kaydedilmez.
 */
(function () {
  'use strict';

  const calc = window.IVDCalc;
  if (!calc) return;

  // calc.js önbellekten eski gelirse `amount` yok (saatlik.js ile aynı önlem).
  const amount = calc.amount || ((text) => calc.positive(text.replace(/\D/g, '')));
  const SAAT_GUN = 8;
  const GUN_AY = 22;
  const AY_MESAI = SAAT_GUN * GUN_AY;

  const $ = (id) => document.getElementById(id);
  const bir = (x) => (Math.round(x * 10) / 10).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  const tl = (x) => `${Math.round(x).toLocaleString('tr-TR')} TL`;

  /** Formu bağlar: para alanlarına binlik ayraç, her değişiklikte yeniden çizim. */
  function bagla(form, ciz) {
    form.querySelectorAll('input[data-para]').forEach((input) => calc.attachThousandSeparator(input));
    form.addEventListener('submit', (event) => event.preventDefault());
    form.addEventListener('input', ciz);
    ciz();
  }

  // --- Zam: aynı sepet için ayda kaç saat ------------------------------------

  const zamForm = $('zamForm');
  if (zamForm) {
    const tufe = JSON.parse($('tufeVeri').textContent);
    bagla(zamForm, () => {
      const eski = amount($('zamEski').value);
      const yeni = amount($('zamYeni').value);
      const fiyat = amount($('zamFiyat').value);
      const dolu = Boolean(eski && yeni);
      $('zamCubuk').hidden = !dolu;
      if (!dolu) {
        $('zamSonuc').textContent = '·';
        $('zamEtiket').textContent = 'eski ve yeni maaşını yaz';
        $('zamOran').textContent = '';
        $('zamUrun').textContent = '';
        return;
      }

      const bas = tufe.findIndex(([ay]) => ay === $('zamAy').value);
      const artis = tufe.slice(bas).reduce((carpim, [, oran]) => carpim * (1 + oran / 100), 1);
      const gereken = (AY_MESAI * artis * eski) / yeni;
      const fark = gereken - AY_MESAI;
      const esit = bir(Math.abs(fark)) === '0';

      $('zamSonuc').textContent = esit ? 'başa baş' : `${bir(Math.abs(fark))} saat ${fark > 0 ? 'fazla' : 'az'}`;
      $('zamEtiket').textContent = esit ? 'aynı sepet, aynı mesai' : 'aynı sepet için her ay çalıştığın süre';
      $('zamOran').textContent =
        `maaşın %${bir((yeni / eski - 1) * 100)} · fiyatlar %${bir((artis - 1) * 100)} · başa baş maaş ${tl(eski * artis)}`;

      const enUzun = Math.max(AY_MESAI, gereken);
      $('zamCubukEski').style.width = `${(AY_MESAI / enUzun) * 100}%`;
      $('zamCubukYeni').style.width = `${(gereken / enUzun) * 100}%`;
      $('zamSaatYeni').textContent = `${bir(gereken)} saat`;

      $('zamUrun').textContent = fiyat
        ? `eski maaşla ${sure((fiyat * AY_MESAI) / eski)}, yeni maaşla ${sure((fiyat * AY_MESAI) / yeni)}`
        : 'bir fiyat yaz';
    });
  }

  function sure(saat, aylik = AY_MESAI) {
    return calc.duration(saat, SAAT_GUN, aylik);
  }

  // --- Gider tablosu: ayın kaç günü -------------------------------------------

  const giderForm = $('giderForm');
  if (giderForm) {
    const satirlar = [...giderForm.querySelectorAll('tr[data-kalem]')];
    const oku = () => {
      const maas = amount($('giderMaas').value);
      const gun = Math.min(calc.positive($('giderGun').value) || 0, 31);
      const kalemler = satirlar.map((satir) => {
        const tutar = amount(satir.querySelector('input').value) || 0;
        return { satir, ad: satir.dataset.kalem, aylik: 'yillik' in satir.dataset ? tutar / 12 : tutar };
      });
      return { maas, gun, kalemler, toplam: kalemler.reduce((t, k) => t + k.aylik, 0) };
    };

    bagla(giderForm, () => {
      const { maas, gun, kalemler, toplam } = oku();
      const dolu = Boolean(maas && gun);
      const gunluk = dolu ? maas / gun : 0;
      kalemler.forEach((k) => {
        k.satir.querySelector('output').textContent = dolu ? bir(k.aylik / gunluk) : '·';
      });
      $('giderToplam').textContent = tl(toplam);
      $('giderToplamGun').textContent = dolu ? bir(toplam / gunluk) : '·';
      $('giderIndir').disabled = !dolu;
      if (!dolu) {
        $('giderSonuc').textContent = '·';
        $('giderEtiket').textContent = 'maaşını ve ayda kaç gün çalıştığını yaz';
        $('giderUrun').textContent = '';
        $('giderTakvim').replaceChildren();
        return;
      }

      const kalan = maas - toplam;
      const fiyat = amount($('giderFiyat').value);
      $('giderSonuc').textContent = `${bir(Math.min(toplam / gunluk, gun))} gün`;
      $('giderEtiket').textContent =
        kalan > 0
          ? `giderlerine · ${bir(kalan / gunluk)} gün sana (${tl(kalan)})`
          : `giderlerine · giderler maaştan ${tl(-kalan)} fazla`;
      takvim(gun, kalemler[0].aylik / gunluk, toplam / gunluk);

      if (!fiyat) {
        $('giderUrun').textContent = 'bir fiyat yaz';
      } else {
        const aylikSaat = SAAT_GUN * gun;
        const maasla = `maaşına göre ${sure((fiyat * aylikSaat) / maas, aylikSaat)}`;
        $('giderUrun').textContent =
          kalan > 0 ? `${maasla}, giderlerden sonra ${sure((fiyat * aylikSaat) / kalan, aylikSaat)}` : maasla;
      }
    });

    /** Her kutu bir iş günü: kira, öteki giderler, sana kalan. */
    function takvim(gun, kira, gider) {
      const kutular = [];
      for (let i = 0; i < Math.ceil(gun); i++) {
        const kutu = document.createElement('span');
        const yer = (x) => `${Math.round(Math.min(Math.max(x - i, 0), 1) * 100)}%`;
        kutu.style.setProperty('--k', yer(kira));
        kutu.style.setProperty('--g', yer(gider));
        kutu.textContent = i + 1;
        kutular.push(kutu);
      }
      $('giderTakvim').replaceChildren(...kutular);
    }

    // Excel (Türkçe) noktalı virgül ve ondalık virgül bekler; BOM harfleri korur.
    $('giderIndir').addEventListener('click', () => {
      const { maas, gun, kalemler, toplam } = oku();
      const sayi = (x) => x.toFixed(2).replace('.', ',');
      const satir = (ad, tutar) => [ad, sayi(tutar), '', sayi((tutar / maas) * gun)].join(';');
      const metin = [
        'Kalem;Planlanan (TL, aylık);Gerçekleşen (TL);İş günü',
        ...kalemler.map((k) => satir(k.ad, k.aylik)),
        satir('Toplam gider', toplam),
        satir('Kalan', maas - toplam),
        satir('Net maaş', maas),
      ].join('\r\n');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob(['\ufeff', metin], { type: 'text/csv;charset=utf-8' }));
      link.download = 'aylik-gider-tablosu.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
    $('giderIndir').hidden = false;
  }

  // --- iPhone: kaç iş günü, kaç ay biriktirme ----------------------------------

  const iphoneForm = $('iphoneForm');
  if (iphoneForm) {
    const model = $('iphoneModel');
    const fiyatAlani = $('iphoneFiyat');
    model.addEventListener('input', () => {
      if (!model.value) return;
      fiyatAlani.value = model.value;
      fiyatAlani.dispatchEvent(new Event('input', { bubbles: true }));
    });
    fiyatAlani.addEventListener('input', () => {
      // Fiyat elle değişince seçili model artık o fiyat değildir.
      const deger = String(amount(fiyatAlani.value) || '');
      model.value = [...model.options].some((o) => o.value === deger) ? deger : '';
    });
    bagla(iphoneForm, () => {
      const fiyat = amount(fiyatAlani.value);
      const maas = amount($('iphoneMaas').value);
      const ayda = amount($('iphoneAyda').value);
      if (!fiyat || !maas) {
        $('iphoneSonuc').textContent = '·';
        $('iphoneEtiket').textContent = 'fiyatı ve net maaşını yaz';
      } else {
        $('iphoneSonuc').textContent = `${calc.number(fiyat / (maas / GUN_AY))} iş günü`;
        $('iphoneEtiket').textContent = `hiç harcamadan ${calc.number(fiyat / maas)} aylık maaşın`;
      }
      $('iphoneBirikim').textContent =
        fiyat && ayda ? `ayda ${tl(ayda)} ayırırsan ${Math.ceil(fiyat / ayda).toLocaleString('tr-TR')} ay` : '';
    });
  }
})();
