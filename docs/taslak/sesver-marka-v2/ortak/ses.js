// SesVer marka v2: konuşan seslerin ortak motoru (üç yön de kullanır).
// Sitedeki src/sesver-site/yon/useAvatarVoice.js'in bağımlılıksız karşılığı, üstüne kelime izleme.
//  - Tek <audio> (DOM dışı). Açılışta oluşturulmaz; src yalnız tıklamada verilir: tıklanmadan tek bayt ses inmez.
//  - Aynı anda tek ses: konuşana yeniden basınca susar, başkasına basınca öncekisi susar.
//  - Seviye WebAudio AnalyserNode (RMS + tepe izleyici); AudioContext yalnız ilk tıklamada açılır.
//    Açılamazsa ses yine çalar, seviye zamana bağlı yumuşak bir yedek eğriden gelir.
//  - Kare döngüsü (rAF) yalnız ses gerçekten çalarken döner; durunca onKare(null).
//  - prefers-reduced-motion her karede canlı okunur (kare.sakin); hareketi yönler keser, durum işareti kalır.
//  - Kelime izleme: kayıtlarda kelime zaman damgası yok. Türkçede her ünlü bir hecedir; ilerleme hece
//    sayısıyla orantılı yürür, sesteki duraklar (virgül, nokta) canlı yakalanıp cümle parçasının sonuna
//    oturtulur, kalan hece hızı her durakta yeniden hesaplanır. Görseldir, sese yaklaşık eşlik eder.
(function () {
  var UNLU = /[aeıioöuüâîûAEIİOÖUÜÂÎÛ]/g;

  function heceSay(k) {
    var m = k.match(UNLU);
    return Math.max(1, m ? m.length : 1);
  }

  // Metni kelimelere ve cümle parçalarına böler: [{k, bas, son, parca}], parcaSon[i] = parça i'nin bittiği hece.
  function cozumle(metin) {
    var kelimeler = metin.split(/\s+/).filter(Boolean);
    var top = 0;
    var parca = 0;
    var parcaSon = [];
    var liste = kelimeler.map(function (k) {
      var h = heceSay(k);
      var o = { k: k, bas: top, son: top + h, parca: parca };
      top += h;
      if (/[,.;:!?…]$/.test(k)) {
        parcaSon.push(top);
        parca += 1;
      }
      return o;
    });
    if (!parcaSon.length || parcaSon[parcaSon.length - 1] !== top) parcaSon.push(top);
    return { kelimeler: liste, parcaSon: parcaSon, toplam: top };
  }

  function SesMotoru(secenek) {
    this.onKare = secenek.onKare || function () {};
    this.onDurum = secenek.onDurum || function () {};
    this.kok = secenek.kok || '';
    this.el = null;
    this.ctx = null;
    this.an = null;
    this.aktif = null; // tıklanan ses (yükleniyor ya da çalıyor)
    this.calan = null; // gerçekten çalan ses ('playing' olayı geldi)
    this.raf = 0;
    var self = this;
    document.addEventListener('play', function (e) {
      if (e.target !== self.el && self.aktif) self.dur();
    }, true);
  }

  SesMotoru.prototype._durum = function () {
    this.onDurum(this.aktif ? this.aktif.id : null, this.calan ? this.calan.id : null);
  };

  SesMotoru.prototype._kur = function () {
    if (this.el) return this.el;
    var self = this;
    var el = new Audio();
    el.preload = 'none';
    el.addEventListener('playing', function () {
      self.calan = self.aktif;
      // Sayfadaki öbür ortamlar (tanıtım videosu) aynı anda konuşmasın.
      document.querySelectorAll('audio, video').forEach(function (m) { if (m !== el) m.pause(); });
      self._durum();
      self._dongu();
    });
    el.addEventListener('pause', function () { self._bitir(false); });
    el.addEventListener('waiting', function () { self.calan = null; self._durum(); });
    el.addEventListener('ended', function () { self._bitir(true); });
    el.addEventListener('error', function () { if (el.error) self._bitir(true); });
    this.el = el;
    try {
      // iOS 17+: sessiz anahtarı açıkken de çalsın (Web Audio üzerinden geçen ses varsayılan olarak susar).
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        var ctx = new AC();
        var an = ctx.createAnalyser();
        an.fftSize = 512;
        ctx.createMediaElementSource(el).connect(an);
        an.connect(ctx.destination);
        this.ctx = ctx;
        this.an = an;
      }
    } catch (e) {
      this.an = null;
    }
    return el;
  };

  SesMotoru.prototype._bitir = function (tamam) {
    if (tamam || (this.el && this.el.paused)) {
      var biten = this.calan;
      this.calan = null;
      if (tamam) this.aktif = null;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.onKare(null, biten && tamam ? biten.id : null);
      this._durum();
    }
  };

  // Aç/kapat: konuşana yeniden basınca susar.
  SesMotoru.prototype.cal = function (ses) {
    if (this.aktif && this.aktif.id === ses.id) {
      this.dur();
      return;
    }
    var el = this._kur();
    if (this.ctx && this.ctx.resume) this.ctx.resume().catch(function () {});
    el.pause();
    this.aktif = ses;
    this.calan = null;
    this.cozum = cozumle(ses.metin);
    el.src = this.kok + ses.src;
    this._durum();
    var self = this;
    el.play().catch(function () {
      // Hızlı geçişte bekleyen play() reddedilir; beklenen durum.
      if (self.aktif === ses) self.dur();
    });
  };

  SesMotoru.prototype.dur = function () {
    this.aktif = null;
    this.calan = null;
    if (this.el) this.el.pause();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.onKare(null, null);
    this._durum();
  };

  SesMotoru.prototype._dongu = function () {
    cancelAnimationFrame(this.raf);
    var self = this;
    var el = this.el;
    var an = this.an;
    var td = an ? new Uint8Array(an.fftSize) : null;
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var cz = this.cozum;
    var level = 0;
    var peak = 0.05;
    var armed = true;
    var lastBeat = -1;
    // Kelime izleme durumu (hece biriminde).
    var imlec = 0;
    var parca = 0;
    var sessiz = 0;
    var sonT = el.currentTime;
    var hiz = 0; // hece / sn
    var tick = function () {
      var t = el.currentTime;
      var dt = Math.max(0, Math.min(0.1, t - sonT));
      sonT = t;
      var raw;
      if (an) {
        an.getByteTimeDomainData(td);
        var sum = 0;
        for (var i = 0; i < td.length; i += 1) {
          var x = (td[i] - 128) / 128;
          sum += x * x;
        }
        var rms = Math.sqrt(sum / td.length);
        peak = Math.max(peak * 0.997, rms, 0.02);
        raw = rms < 0.006 ? 0 : Math.min(1, rms / peak);
      } else {
        raw = 0.3 + 0.5 * Math.abs(Math.sin(t * 9.1) * Math.cos(t * 3.7));
      }
      level += (raw - level) * (raw > level ? 0.5 : 0.18);
      var beat = false;
      if (armed && raw > 0.6 && t - lastBeat > 0.18) {
        beat = true;
        armed = false;
        lastBeat = t;
      } else if (!armed && raw < 0.35) {
        armed = true;
      }
      var sure = isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
      // Hece hızı: kalan hece / kalan sürenin konuşulan payı. Her durakta yeniden hesaplanır.
      if (!hiz && sure) hiz = cz.toplam / (sure * 0.84);
      var konusuyor = an ? raw > 0.1 : true;
      if (konusuyor) {
        sessiz = 0;
        imlec = Math.min(cz.parcaSon[parca], imlec + dt * (hiz || 4));
      } else {
        sessiz += dt;
        // 150 ms'den uzun sessizlik ve parçanın yarısı geçildiyse: durak = parça sonu.
        var parcaBas = parca ? cz.parcaSon[parca - 1] : 0;
        if (sessiz > 0.15 && parca < cz.parcaSon.length - 1 && imlec - parcaBas > (cz.parcaSon[parca] - parcaBas) * 0.5) {
          imlec = cz.parcaSon[parca];
          parca += 1;
          if (sure > t) hiz = (cz.toplam - imlec) / ((sure - t) * 0.84);
        }
      }
      if (!an && sure) imlec = cz.toplam * Math.min(1, t / sure);
      var kelime = 0;
      for (var w = 0; w < cz.kelimeler.length; w += 1) {
        if (imlec >= cz.kelimeler[w].bas) kelime = w;
      }
      var kw = cz.kelimeler[kelime];
      self.onKare({
        id: self.calan ? self.calan.id : null,
        level: level,
        raw: raw,
        beat: beat,
        sakin: Boolean(mq && mq.matches),
        time: t,
        duration: sure,
        progress: sure ? Math.min(1, t / sure) : 0,
        kelime: kw ? kelime : -1,
        kelimeIci: kw ? Math.max(0, Math.min(1, (imlec - kw.bas) / (kw.son - kw.bas))) : 0,
        kelimeler: cz.kelimeler
      });
      self.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  };

  window.SesMotoru = SesMotoru;
  window.sesCozumle = cozumle;

  // Ortak bağlama: [data-avatar="id"] düğmeleri -> motor; aria-pressed, data-konusan kökte.
  window.sesleriBagla = function (kok, secenek) {
    var sesler = secenek.liste || window.SESVER_SESLER.concat(window.SESVER_ORNEKLER || []);
    var motor = new SesMotoru({
      kok: secenek.kok,
      onKare: secenek.onKare,
      onDurum: function (aktif, calan) {
        kok.dataset.konusan = calan || '';
        kok.dataset.aktif = aktif || '';
        kok.querySelectorAll('[data-avatar]').forEach(function (b) {
          b.setAttribute('aria-pressed', b.dataset.avatar === aktif ? 'true' : 'false');
        });
        if (secenek.onDurum) secenek.onDurum(aktif, calan);
      }
    });
    kok.querySelectorAll('[data-avatar]').forEach(function (b) {
      var ses = sesler.filter(function (s) { return s.id === b.dataset.avatar; })[0];
      b.setAttribute('aria-label', ses.etiket || ses.ad + ' sesini dinle');
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { motor.cal(ses); });
    });
    return motor;
  };
})();
