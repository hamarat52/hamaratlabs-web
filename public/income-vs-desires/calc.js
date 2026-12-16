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
  window.IVDCalc = { attachThousandSeparator, duration, number, money, positive };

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

  // Maaşı yazarken binlik ayracı: "1000" yerine "1.000" (EN: "1,000").
  attachThousandSeparator(ui.salary);

  form.addEventListener('input', render);
  render();

  /**
   * `type="number"` ayraçlı değeri geçersiz saydığı için alan `type="text"`.
   * İmleç, solundaki rakam sayısı korunarak geri konuyor; yoksa her tuşta
   * sona sıçrıyor.
   */
  function attachThousandSeparator(input) {
    const format = (raw) => {
      const digits = String(raw).replace(/\D/g, '').replace(/^0+(?=\d)/, '');
      return digits ? Number(digits).toLocaleString(L.locale) : '';
    };

    input.addEventListener('input', () => {
      const caret = input.selectionStart ?? input.value.length;
      const target = (input.value.slice(0, caret).match(/\d/g) || []).length;

      input.value = format(input.value);

      let seen = 0;
      let position = target === 0 ? 0 : input.value.length;
      for (let i = 0; i < input.value.length && target > 0; i++) {
        if (/\d/.test(input.value[i])) seen++;
        if (seen === target) {
          position = i + 1;
          break;
        }
      }
      input.setSelectionRange(position, position);
    });

    input.value = format(input.value);
  }

  function render() {
    // Maaş alanı "50.000" biçiminde (binlik ayraç); Number("50.000") = 50 olurdu.
    const salary = positive(ui.salary.value.replace(/\D/g, ''));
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
