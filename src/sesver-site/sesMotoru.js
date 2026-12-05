// /sesver konuşan seslerin ortak motoru (taslak: docs/taslak/sesver-marka-v2/ortak/ses.js, aynı davranış).
//  - Tek <audio> (DOM dışı). Açılışta oluşturulmaz; src yalnız tıklamada verilir: tıklanmadan tek bayt ses inmez.
//  - Aynı anda tek ses: konuşana yeniden basınca susar, başkasına basınca öncekisi susar.
//    Sayfadaki öbür ortamlar (tanıtım videosu) çalınca ses susar; ses çalınca onlar durur.
//  - Seviye WebAudio AnalyserNode (RMS + tepe izleyici); AudioContext yalnız ilk tıklamada açılır.
//    Açılamazsa ses yine çalar, seviye zamana bağlı yumuşak bir yedek eğriden gelir.
//  - Kare döngüsü (rAF) yalnız ses gerçekten çalarken döner; durunca onKare(null).
//  - prefers-reduced-motion her karede canlı okunur (kare.sakin); hareketi çizen taraf keser, durum işareti kalır.
//  - Kelime izleme: kayıtlarda kelime zaman damgası yok. Türkçede her ünlü bir hecedir; ilerleme hece
//    sayısıyla orantılı yürür, sesteki duraklar (virgül, nokta) canlı yakalanıp cümle parçasının sonuna
//    oturtulur, kalan hece hızı her durakta yeniden hesaplanır. Görseldir, sese yaklaşık eşlik eder.

const UNLU = /[aeıioöuüâîûAEIİOÖUÜÂÎÛ]/g;

function heceSay(k) {
  const m = k.match(UNLU);
  return Math.max(1, m ? m.length : 1);
}

// Metni kelimelere ve cümle parçalarına böler: [{k, bas, son, parca}], parcaSon[i] = parça i'nin bittiği hece.
export function cozumle(metin) {
  const kelimeler = metin.split(/\s+/).filter(Boolean);
  let top = 0;
  let parca = 0;
  const parcaSon = [];
  const liste = kelimeler.map((k) => {
    const h = heceSay(k);
    const o = { k, bas: top, son: top + h, parca };
    top += h;
    if (/[,.;:!?…]$/.test(k)) {
      parcaSon.push(top);
      parca += 1;
    }
    return o;
  });
  if (!parcaSon.length || parcaSon[parcaSon.length - 1] !== top) parcaSon.push(top);
  return { kelimeler: liste, parcaSon, toplam: top };
}

export class SesMotoru {
  // secenek: { cozumleSrc(src) -> url, onKare(kare|null), onDurum(aktifId, calanId) }
  constructor(secenek) {
    this.onKare = secenek.onKare || (() => {});
    this.onDurum = secenek.onDurum || (() => {});
    this.cozumleSrc = secenek.cozumleSrc || ((s) => s);
    this.el = null;
    this.ctx = null;
    this.an = null;
    this.aktif = null; // tıklanan ses (yükleniyor ya da çalıyor)
    this.calan = null; // gerçekten çalan ses ('playing' olayı geldi)
    this.raf = 0;
    this.cozum = null;
    this._dinle = (e) => {
      if (e.target !== this.el && this.aktif) this.dur();
    };
    document.addEventListener('play', this._dinle, true);
  }

  kapat() {
    document.removeEventListener('play', this._dinle, true);
    cancelAnimationFrame(this.raf);
    if (this.el) {
      this.el.pause();
      this.el.removeAttribute('src');
    }
    if (this.ctx && this.ctx.close) this.ctx.close().catch(() => {});
  }

  _durum() {
    this.onDurum(this.aktif ? this.aktif.id : null, this.calan ? this.calan.id : null);
  }

  _kur() {
    if (this.el) return this.el;
    const el = new Audio();
    el.preload = 'none';
    el.addEventListener('playing', () => {
      this.calan = this.aktif;
      // Sayfadaki öbür ortamlar (tanıtım videosu) aynı anda konuşmasın.
      document.querySelectorAll('audio, video').forEach((m) => {
        if (m !== el) m.pause();
      });
      this._durum();
      this._dongu();
    });
    el.addEventListener('pause', () => this._bitir(false));
    el.addEventListener('waiting', () => {
      this.calan = null;
      this._durum();
    });
    el.addEventListener('ended', () => this._bitir(true));
    el.addEventListener('error', () => {
      if (el.error) this._bitir(true);
    });
    this.el = el;
    try {
      // iOS 17+: sessiz anahtarı açıkken de çalsın (Web Audio üzerinden geçen ses varsayılan olarak susar).
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        const an = ctx.createAnalyser();
        an.fftSize = 512;
        ctx.createMediaElementSource(el).connect(an);
        an.connect(ctx.destination);
        this.ctx = ctx;
        this.an = an;
      }
    } catch {
      this.an = null;
    }
    return el;
  }

  _bitir(tamam) {
    if (tamam || (this.el && this.el.paused)) {
      this.calan = null;
      if (tamam) this.aktif = null;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.onKare(null);
      this._durum();
    }
  }

  // Aç/kapat: konuşana yeniden basınca susar.
  cal(ses) {
    if (this.aktif && this.aktif.id === ses.id) {
      this.dur();
      return;
    }
    const el = this._kur();
    if (this.ctx && this.ctx.resume) this.ctx.resume().catch(() => {});
    el.pause();
    this.aktif = ses;
    this.calan = null;
    this.cozum = cozumle(ses.metin);
    el.src = this.cozumleSrc(ses.src);
    this._durum();
    el.play().catch(() => {
      // Hızlı geçişte bekleyen play() reddedilir; beklenen durum.
      if (this.aktif === ses) this.dur();
    });
  }

  dur() {
    this.aktif = null;
    this.calan = null;
    if (this.el) this.el.pause();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.onKare(null);
    this._durum();
  }

  _dongu() {
    cancelAnimationFrame(this.raf);
    const el = this.el;
    const an = this.an;
    const td = an ? new Uint8Array(an.fftSize) : null;
    const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const cz = this.cozum;
    let level = 0;
    let peak = 0.05;
    let armed = true;
    let lastBeat = -1;
    // Kelime izleme durumu (hece biriminde).
    let imlec = 0;
    let parca = 0;
    let sessiz = 0;
    let sonT = el.currentTime;
    let hiz = 0; // hece / sn
    const tick = () => {
      const t = el.currentTime;
      const dt = Math.max(0, Math.min(0.1, t - sonT));
      sonT = t;
      let raw;
      if (an) {
        an.getByteTimeDomainData(td);
        let sum = 0;
        for (let i = 0; i < td.length; i += 1) {
          const x = (td[i] - 128) / 128;
          sum += x * x;
        }
        const rms = Math.sqrt(sum / td.length);
        peak = Math.max(peak * 0.997, rms, 0.02);
        raw = rms < 0.006 ? 0 : Math.min(1, rms / peak);
      } else {
        raw = 0.3 + 0.5 * Math.abs(Math.sin(t * 9.1) * Math.cos(t * 3.7));
      }
      level += (raw - level) * (raw > level ? 0.5 : 0.18);
      let beat = false;
      if (armed && raw > 0.6 && t - lastBeat > 0.18) {
        beat = true;
        armed = false;
        lastBeat = t;
      } else if (!armed && raw < 0.35) {
        armed = true;
      }
      const sure = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
      // Hece hızı: kalan hece / kalan sürenin konuşulan payı. Her durakta yeniden hesaplanır.
      if (!hiz && sure) hiz = cz.toplam / (sure * 0.84);
      const konusuyor = an ? raw > 0.1 : true;
      if (konusuyor) {
        sessiz = 0;
        imlec = Math.min(cz.parcaSon[parca], imlec + dt * (hiz || 4));
      } else {
        sessiz += dt;
        // 150 ms'den uzun sessizlik ve parçanın yarısı geçildiyse: durak = parça sonu.
        const parcaBas = parca ? cz.parcaSon[parca - 1] : 0;
        if (sessiz > 0.15 && parca < cz.parcaSon.length - 1 && imlec - parcaBas > (cz.parcaSon[parca] - parcaBas) * 0.5) {
          imlec = cz.parcaSon[parca];
          parca += 1;
          if (sure > t) hiz = (cz.toplam - imlec) / ((sure - t) * 0.84);
        }
      }
      if (!an && sure) imlec = cz.toplam * Math.min(1, t / sure);
      let kelime = 0;
      for (let w = 0; w < cz.kelimeler.length; w += 1) {
        if (imlec >= cz.kelimeler[w].bas) kelime = w;
      }
      const kw = cz.kelimeler[kelime];
      this.onKare({
        id: this.calan ? this.calan.id : null,
        level,
        raw,
        beat,
        sakin: Boolean(mq && mq.matches),
        time: t,
        duration: sure,
        progress: sure ? Math.min(1, t / sure) : 0,
        kelime: kw ? kelime : -1
      });
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}
