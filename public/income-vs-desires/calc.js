/**
 * Site etkileşimleri. Bağımlılık yok, tek dosya.
 *
 * 1. Fiş satırları: rakama dokununca para ↔ süre. Eklentinin kendi hareketi.
 * 2. Saatlik ücret hesaplayıcı + örnek tablosu.
 * 3. Tanıtım videosu: kapak tıklanınca YouTube yüklenir (öncesinde dış istek yok).
 *
 * Süre biçimlendirmesi eklentideki `formatDuration` ile birebir aynı kuralı
 * izler: dk → saat → gün (bir mesai) → ay (bir aylık mesai).
 *
 * İngilizce sayfa (en/) aynı dosyayı kullanır: dil <html lang>'dan okunur,
 * para birimi, sepet ve metinler ona göre seçilir (theme.js ile aynı yol).
 */
(function () {
  'use strict';

  const EN = /^en\b/.test(document.documentElement.lang);

  const L = EN
    ? {
        locale: 'en-US',
        currency: 'USD',
        tickLabel: (time, money) => `${time}, that is ${money}. Click to switch.`,
        empty: 'fill in all three fields',
        note: (day, hours) => `per hour · ${day} per workday · ${hours} hours a month`,
        // Eklentinin _locales/en metinleri: "12 min", "1 hour", "2.8 hours", "1.1 days".
        units: { min: 'min', hour: ['hour', 'hours'], day: ['day', 'days'], month: ['month', 'months'], year: ['year', 'years'] },
        /** Sayfayı ziyaret edenin tanıyacağı, gerçekçi kalemler (USD). */
        basket: [
          { name: 'Coffee', price: 5.5 },
          { name: 'Movie ticket', price: 15 },
          { name: 'Weekly groceries', price: 150 },
          { name: 'Sneakers', price: 79.99 },
          { name: 'Earbuds', price: 249 },
          { name: 'Monthly rent', price: 1800 },
          { name: 'Phone', price: 999 },
          { name: 'Car', price: 35000 },
        ],
      }
    : {
        locale: 'tr-TR',
        currency: 'TRY',
        tickLabel: (time, money) => `${time}, yani ${money}. Değiştirmek için tıkla.`,
        empty: 'üç alanı da doldur',
        note: (day, hours) => `bir saatin · bir mesain ${day} · ayda ${hours} saat çalışıyorsun`,
        units: { min: 'dk', hour: ['saat', 'saat'], day: ['gün', 'gün'], month: ['ay', 'ay'], year: ['yıl', 'yıl'] },
        /** Sayfayı ziyaret edenin tanıyacağı, gerçekçi kalemler. */
        basket: [
          { name: 'Bir fincan kahve', price: 90 },
          { name: 'Sinema bileti', price: 350 },
          { name: 'Haftalık market', price: 3500 },
          { name: 'Spor ayakkabı', price: 2499 },
          { name: 'Kablosuz kulaklık', price: 1899 },
          { name: 'Ortalama İstanbul kirası', price: 25000 },
          { name: 'Telefon', price: 49999 },
          { name: 'Otomobil', price: 1850000 },
        ],
      };

  // --- 1. Fiş: para ↔ süre --------------------------------------------------

  document.querySelectorAll('.tick[data-money]').forEach((tick) => {
    const time = tick.textContent.trim();
    const money = tick.dataset.money;
    let showingTime = true;

    tick.setAttribute('aria-label', L.tickLabel(time, money));

    tick.addEventListener('click', () => {
      showingTime = !showingTime;
      tick.textContent = showingTime ? time : money;
    });
  });

  // --- 3. Video: tıklayınca yüklenir ----------------------------------------

  document.querySelectorAll('[data-youtube]').forEach((button) => {
    button.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${button.dataset.youtube}?autoplay=1&rel=0`;
      frame.title = button.dataset.title || '';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      // Referer'sız YouTube gömmesi "Error 153" verir.
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      button.replaceWith(frame);
      frame.focus();
    });
  });

  // --- 2. Hesaplayıcı -------------------------------------------------------

  // Aynı biçimlendirme ve süre kurallarını başka sayfalar da kullansın
  // (saatlik-ucret-hesaplama.html → saatlik.js). Fonksiyonlar aşağıda tanımlı, yukarı taşınır.
  window.IVDCalc = { attachThousandSeparator, amount, duration, number, money, positive };

  const form = document.getElementById('calcForm');
  if (!form) return;

  const ui = {
    salary: document.getElementById('salary'),
    hoursPerDay: document.getElementById('hoursPerDay'),
    daysPerMonth: document.getElementById('daysPerMonth'),
    hourly: document.getElementById('hourly'),
    hourlyNote: document.getElementById('hourlyNote'),
    examples: document.getElementById('examples'),
  };

  const BASKET = L.basket;

  // Maaşı yazarken binlik ayracı ve kuruş: "36521,1" yerine "36.521,10" (EN: "36,521.10").
  attachThousandSeparator(ui.salary);

  form.addEventListener('input', render);
  render();

  /**
   * Para alanı: yazarken binlik ayraç koyar, kuruşu korur. `type="number"`
   * ayraçlı değeri geçersiz saydığı için alan `type="text"`. Eklentideki
   * src/lib/money.js `attachThousandSeparator` ile aynı kurallar.
   *
   * İnsanlar aynı tutarı "36.521,10", "36521,10", "36521.10" ya da "36,521.10"
   * diye yazıyor. Kural: ayraçtan sonra en çok 2 hane varsa ondalık, 3. hane
   * gelirse binlik ("50.000" elli bin). Ayraçlar metinden tahmin edilmiyor,
   * hangisinin ondalık olduğu tutuluyor: "50.000"den son sıfırı silmek 5.000
   * eder, 50 değil.
   */
  function attachThousandSeparator(input) {
    const [GROUP, POINT] = EN ? [',', '.'] : ['.', ','];
    const digitsIn = (text) => text.replace(/\D/g, '');

    let shown = ''; // alana en son yazdığımız metin
    let split = -1; // ondalık ayracından önceki hane sayısı, yoksa -1
    let mark = POINT; // ondalık ayracının alandaki hali
    let loose = false; // 3. hane gelirse binliğe dönebilir mi
    let grouping = null; // yazanın binlik için kullandığı ayraç

    /** Yapıştırılan metindeki ilk sayı: "₺36 521,10 (net)" → "36521,10". */
    const firstNumber = (text) =>
      (text.replace(/(\d)\s(?=\d{3}(?!\d))/g, '$1').match(/(?:^[.,])?\d[\d.,]*/) || [''])[0];

    const write = (digits) => {
      const whole = split < 0 ? digits : digits.slice(0, split);
      const grouped = whole.replace(/\B(?=(?:\d{3})+$)/g, GROUP);
      shown = split < 0 ? grouped : grouped + mark + digits.slice(split);
      input.value = shown;
      return grouped;
    };

    /** Alandaki metni öncekiyle karşılaştırır, yalnız değişen parçayı işler; imlecin yerini döner. */
    const update = (text, caret) => {
      const rest = text.slice(caret);
      const known = shown.endsWith(rest);
      const end = known ? shown.length - rest.length : shown.length;
      let start = 0;
      while (known && start < end && start < caret && shown[start] === text[start]) start++;
      const inserted = known ? text.slice(start, caret) : text;

      let left = digitsIn(shown.slice(0, start));
      let right = digitsIn(shown.slice(end));
      const markAt = split < 0 ? -1 : shown.lastIndexOf(mark);
      let past = markAt >= 0 && markAt < start; // imleç ondalık ayracının sağında mı
      if (markAt >= end) split = left.length + digitsIn(shown.slice(end, markAt)).length;
      else if (!past) split = -1;
      if (left.length + right.length <= 3) grouping = null; // binlik ayracı kalmadı, baştan yazılıyor

      for (const ch of inserted.length > 1 ? firstNumber(inserted) : inserted) {
        if (/\d/.test(ch)) {
          left += ch;
          if (split < 0) continue;
          if (!past) {
            split++;
            continue;
          }
          const cents = left.length + right.length - split;
          if (cents === 3 && loose) {
            grouping = mark;
            split = -1;
          } else if (cents > 2) {
            if (right) right = right.slice(0, -1);
            else left = left.slice(0, -1);
          }
        } else if ((ch === '.' || ch === ',') && split < 0 && right.length <= 2) {
          if (!left) left = '0';
          split = left.length;
          loose = split <= 3 ? Number(left) > 0 : ch === grouping;
          mark = loose ? ch : POINT;
          past = true;
        }
      }

      const digits = left + right;
      if (!digits) split = -1;
      const zeros = (split < 0 ? digits : digits.slice(0, split)).match(/^0*(?=\d)/)?.[0].length || 0;
      if (split >= 0) split -= zeros;
      const count = Math.max(left.length - zeros, 0);

      const grouped = write(digits.slice(zeros));
      if (split >= 0 && past) return grouped.length + 1 + count - split;
      let position = 0;
      for (let seen = 0; seen < count; position++) if (/\d/.test(grouped[position])) seen++;
      return position;
    };

    /** Alandan çıkınca son hali: "36.521.1" → "36.521,10", "36.521," → "36.521". */
    const settle = () => {
      let digits = digitsIn(shown);
      if (split >= 0) {
        if (split === 0) {
          digits = `0${digits}`;
          split = 1;
        }
        if (digits.length === split) split = -1;
        else digits = digits.padEnd(split + 2, '0');
      }
      mark = POINT;
      loose = false;
      write(digits);
    };

    /** Değer dışarıdan değiştiyse (ilk değer, form sıfırlama) baştan oku. */
    const adopt = () => {
      const text = input.value;
      if (text === shown) return;
      shown = '';
      split = -1;
      update(text, text.length);
      settle();
    };

    input.addEventListener('input', () => {
      const caret = update(input.value, input.selectionEnd ?? input.value.length);
      input.setSelectionRange(caret, caret);
    });
    input.addEventListener('focus', adopt);
    input.addEventListener('blur', () => {
      adopt();
      settle();
    });
    adopt();
  }

  /** Para alanındaki metin → sayı: "36.521,10" → 36521.1, "50.000" → 50000. */
  function amount(text) {
    const [, whole, cents] = text.match(/^(.*?)(?:[.,](\d{0,2}))?$/);
    return positive(`${whole.replace(/\D/g, '')}.${cents || 0}`);
  }

  function render() {
    const salary = amount(ui.salary.value);
    const hoursPerDay = positive(ui.hoursPerDay.value);
    const daysPerMonth = positive(ui.daysPerMonth.value);

    if (!salary || !hoursPerDay || !daysPerMonth) {
      ui.hourly.textContent = '·';
      ui.hourlyNote.textContent = L.empty;
      ui.examples.replaceChildren();
      return;
    }

    const hoursPerMonth = hoursPerDay * daysPerMonth;
    const perHour = salary / hoursPerMonth;

    ui.hourly.textContent = money(perHour);
    ui.hourlyNote.textContent = L.note(money(perHour * hoursPerDay), number(hoursPerMonth));

    ui.examples.replaceChildren(
      ...BASKET.map((item) => {
        const tr = document.createElement('tr');
        const hours = item.price / perHour;

        const name = document.createElement('td');
        name.textContent = item.name;

        const price = document.createElement('td');
        price.textContent = money(item.price);

        const cost = document.createElement('td');
        cost.textContent = duration(hours, hoursPerDay, hoursPerMonth);

        tr.append(name, price, cost);
        return tr;
      })
    );
  }

  /** dk → saat → gün (bir mesai) → ay (bir aylık mesai) → yıl (12 ay) */
  function duration(hours, hoursPerDay, hoursPerMonth) {
    if (!Number.isFinite(hours) || hours <= 0) return '·';
    if (hours < 1) return `${Math.round(hours * 60)} ${L.units.min}`;
    if (hours < hoursPerDay) return unit(hours, L.units.hour);
    if (hours < hoursPerMonth) return unit(hours / hoursPerDay, L.units.day);
    if (hours < hoursPerMonth * 12) return unit(hours / hoursPerMonth, L.units.month);
    return unit(hours / (hoursPerMonth * 12), L.units.year);
  }

  /** "1 day" / "1.2 days": tekil yalnız yuvarlanmış değer tam 1 iken (eklentideki kural). */
  function unit(value, [one, many]) {
    return `${number(value)} ${round(value) === 1 ? one : many}`;
  }

  function round(value) {
    return value < 10 ? Math.round(value * 10) / 10 : Math.round(value);
  }

  function number(value) {
    return round(value).toLocaleString(L.locale, { maximumFractionDigits: 1 });
  }

  function money(value) {
    return value.toLocaleString(L.locale, {
      style: 'currency',
      currency: L.currency,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    });
  }

  function positive(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
})();
