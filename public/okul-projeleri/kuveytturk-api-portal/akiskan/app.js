/* Yön 1 · Akışkan — dil, kapılar, sekmeler, kopyala, akışkan ipek (WebGL). Tüm sayfalarda ortak. */
(function () {
  'use strict';
  var root = document.documentElement;
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  /* Doküman menüsü mobilde kapalı başlar */
  if (window.matchMedia('(max-width: 1080px)').matches) $$('.side-in[open]').forEach(function (d) { d.open = false; });

  /* ---- TR / EN ---- */
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function setLang(lang) {
    root.lang = lang;
    $$('[data-en],[data-en-html]').forEach(function (el) {
      if (el.dataset.tr === undefined) el.dataset.tr = el.innerHTML;
      if (lang === 'en') el.innerHTML = el.dataset.enHtml !== undefined ? el.dataset.enHtml : escapeHtml(el.dataset.en);
      else el.innerHTML = el.dataset.tr;
    });
    $$('[data-en-label]').forEach(function (el) {
      if (el.dataset.trLabel === undefined) el.dataset.trLabel = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', lang === 'en' ? el.dataset.enLabel : el.dataset.trLabel);
    });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    try { localStorage.setItem('kt-lang', lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('kt:lang', { detail: lang }));
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });

  /* ---- Kurulum kapıları ---- */
  var doors = $$('.door');
  function openDoor(d) {
    doors.forEach(function (x) {
      var on = x === d;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      var p = document.getElementById(x.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
  }
  doors.forEach(function (d, i) {
    d.addEventListener('click', function () { openDoor(d); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = doors[(i + (e.key === 'ArrowRight' ? 1 : doors.length - 1)) % doors.length]; openDoor(n); n.focus(); }
    });
  });

  /* ---- Genel sekmeler: [data-tabs=ad] > [data-tab=x]  ↔  [data-tabpanel="ad:x"] ---- */
  $$('[data-tabs]').forEach(function (list) {
    var name = list.dataset.tabs;
    var tabs = $$('[data-tab]', list);
    function sel(t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        $$('[data-tabpanel="' + name + ':' + x.dataset.tab + '"]').forEach(function (p) { p.hidden = !on; });
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; sel(n); n.focus(); e.preventDefault(); }
      });
    });
  });

  /* ---- Kopyala: data-copy = görünür hedefin seçicisi ---- */
  $$('.copy[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = $$(b.dataset.copy).filter(function (el) { return !el.closest('[hidden]'); })[0];
      if (!t) return;
      var label = b.querySelector('.copy-label') || b;
      var done = function () {
        if (label.dataset.orj === undefined) label.dataset.orj = label.innerHTML;
        label.textContent = root.lang === 'en' ? 'Copied ✓' : 'Kopyalandı ✓';
        b.classList.add('kopyalandi');
        clearTimeout(b._kt);
        b._kt = setTimeout(function () { label.innerHTML = label.dataset.orj; delete label.dataset.orj; b.classList.remove('kopyalandi'); }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(t.innerText).then(done, done); else done();
    });
  });

  var q = new URLSearchParams(location.search).get('lang');
  var saved = null; try { saved = localStorage.getItem('kt-lang'); } catch (e) {}
  if ((q || saved) === 'en') setLang('en');

  /* ---- Akışkan ipek: görsel dokusu, zamanla dalgalanan UV kaydırması ---- */
  var img = document.getElementById('ipek');
  var canvas = document.getElementById('akis');
  var wrap = canvas && canvas.parentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canvas || !img || reduce) return;
  var gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, alpha: false });
  if (!gl) return;

  var vs = 'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var fs = [
    'precision highp float;',
    'uniform sampler2D tex;uniform vec2 res;uniform vec2 isz;uniform vec2 pos;uniform float t;varying vec2 uv;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<4;k++){v+=a*n(p);p*=2.03;a*=.5;}return v;}',
    'void main(){',
    '  float ra=res.x/res.y, ia=isz.x/isz.y;',
    '  vec2 s= ra>ia ? vec2(1.,ia/ra) : vec2(ra/ia,1.);',
    '  vec2 st=vec2(uv.x,1.-uv.y);',
    '  vec2 c=st*s+(1.-s)*pos;',
    '  float w=fbm(c*2.2+vec2(t*.035,-t*.025));',
    '  vec2 d=vec2(sin(c.y*5.5+t*.42+w*3.2),cos(c.x*4.2-t*.33+w*2.6))*.0042;',
    '  d+= (w-.5)*vec2(.006,-.004);',
    '  vec3 col=texture2D(tex,clamp(c+d,.001,.999)).rgb;',
    '  vec3 cream=vec3(.965,.945,.902);',
    '  float silk=smoothstep(.06,.22,distance(col,cream));',
    '  float band=sin((c.x*1.3+c.y)*7.-t*.55+w*4.);',
    '  col+=silk*.045*smoothstep(.55,1.,band)*vec3(1.,.95,.82);',
    '  col-=silk*.03*smoothstep(.6,1.,-band);',
    '  gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; }
  var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return;
  var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['tex', 'res', 'isz', 'pos', 't'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

  var ready = false, visible = true, t0 = performance.now();
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.round(canvas.clientWidth * dpr), hh = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; }
    gl.viewport(0, 0, w, hh);
    var cs = getComputedStyle(wrap);
    gl.uniform2f(U.res, w, hh);
    gl.uniform2f(U.pos, parseFloat(cs.getPropertyValue('--pos-x')) || .78, parseFloat(cs.getPropertyValue('--pos-y')) || .5);
  }
  function load() {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch (e) { return; }
    gl.uniform1i(U.tex, 0);
    gl.uniform2f(U.isz, img.naturalWidth, img.naturalHeight);
    size(); ready = true; frame(); wrap.classList.add('gl');
  }
  function frame() {
    if (!ready) return;
    gl.uniform1f(U.t, (performance.now() - t0) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function loop() { if (visible && !document.hidden) frame(); requestAnimationFrame(loop); }
  if (img.complete && img.naturalWidth) load(); else img.addEventListener('load', load);
  window.addEventListener('resize', function () { if (ready) { size(); frame(); } });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
  requestAnimationFrame(loop);
})();

/* Mobil menü: tam ekran katman (header'daki backdrop-filter fixed konumu bozduğu için nav body'ye taşınır) */
(function () {
  var d = document.querySelector('details.m-menu'); if (!d) return;
  var nav = d.querySelector('nav'); if (!nav || document.querySelector('.m-full')) return;
  var full = document.createElement('div'); full.className = 'm-full'; full.setAttribute('role', 'dialog'); full.setAttribute('aria-modal', 'true');
  full.innerHTML = '<div class="m-full-top"><b>Kuveyt Türk</b><button type="button" class="m-close" aria-label="Menüyü kapat"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>';
  full.appendChild(nav); document.body.appendChild(full);
  function kapat() { d.open = false; document.body.classList.remove('m-open'); }
  d.addEventListener('toggle', function () { document.body.classList.toggle('m-open', d.open); });
  full.querySelector('.m-close').addEventListener('click', kapat);
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) kapat(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });
})();

(function () { var s = document.querySelector("body > div[style*=\"position:sticky\"]"); if (!s) return; function o() { document.documentElement.style.setProperty("--serit-h", s.offsetHeight + "px"); } o(); window.addEventListener("resize", o); })();

/* ---- "Üç servis, tek bağlantı": kart çizimlerinde amaçlı hareket (Ek 8) ----
   Ödeme: Öde'ye basılır → yükleme çubuğu → ✓ Ödendi → "3D Secure ile" vurgulanır.
   Finansman: vade 3 → 6 → 12 → 24; aylık taksit, HTML'deki örnekten (12 x 1.104,00) gelen 13.248,00 ₺'nin vadeye
   bölümüdür ve sayarak değişir; çubuklar kalan borcu gösterir (çubuk sayısı = vade, soldan sağa ay ay dolar).
   Hesap verisi: sayfadaki hâl (rozet + üç satır) korunur; döngü başında rozet kısa vurgulanır, iki yeni hareket
   yukarıdan sırayla gelir, her birinde en eski satır alttan çıkar; döngü sonunda liste eski hâline geri kayar.
   Her sahne kendi çizimi ekrana girince başlar; ekrandan çıkınca ve sekme gizliyken durur, fare üstündeyken durmaz.
   Döngü 8,9 sn: ~5,7 sn hareket, ~2,6 sn dinlenme, sakin geri dönüş. Bölümdeki tek ikon düğmesi (Ek 7)
   hepsini duraklatır; kullanıcı duraklattıysa kendiliğinden başlamaz. Reduced motion: hareket ve düğme yok; Ödeme
   "Ödendi" (3D Secure vurgulu), Finansman ve Hesap tasarımdaki hâlinde (12 ay, üç hareket). Çizimler aria-hidden. */
(function () {
  var K = window.KTO, bolum = document.querySelector('.products');
  if (!K || !bolum) return;
  var pay = bolum.querySelector('.c-pay .pay-sheet'), fin = bolum.querySelector('.c-fin .fin'), acc = bolum.querySelector('.c-acc .acc');
  if (!pay || !fin || !acc) return;
  var btn = pay.querySelector('.ps-btn'), guv = pay.querySelector('.ps-secure');
  /* Stil dosyası yoksa çizimler durağan kalır */
  if (!btn || !guv || getComputedStyle(btn).display !== 'grid') return;
  function $$(s, el) { return Array.prototype.slice.call(el.querySelectorAll(s)); }

  var TOPLAM = 13248, VADE = [3, 6, 12, 24];
  var sekmeler = $$('.fin-tabs span', fin), tutar = fin.querySelector('.fin-amt b'), cubuk = fin.querySelector('.fin-bars');
  var deger = 1104;
  function para(v) { return v.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺'; }
  /* Kalan borç merdiveni: k. çubuk = k. ayın başındaki borç = taksit x (n - k + 1); toplam her vadede 13.248 ₺,
     bu yüzden ilk çubuk hep tam boy, son çubuk tek taksit (3 ayda dik, 24 ayda yumuşak iniş). */
  function cubukKur(n) {
    var h = ''; for (var i = 0; i < n; i++) h += '<i style="height:' + (Math.round((n - i) / n * 10000) / 100) + '%"></i>';
    cubuk.innerHTML = h;
    cubuk.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
    cubuk.style.gap = n > 12 ? '3px' : '';
  }
  function sekmeSec(k) { fin.style.setProperty('--sekme', k); sekmeler.forEach(function (s, i) { s.classList.toggle('on', i === k); }); }

  /* Geliş sırası (en eski önce): sayfadaki üç satır (alttan üste), sonra gizli yeni satırlar. n = gelen satır sayısı;
     görünen son üç. n = 3 sayfanın eski hâlidir (başlangıç ve döngü arası). */
  var satirlar = $$('ul li:not([hidden])', acc).reverse().concat($$('ul li[hidden]', acc));
  var ul = acc.querySelector('ul'), rozet = acc.querySelector('.acc-consent');
  function yerles(n) {
    satirlar.forEach(function (li, a) {
      var yer = n - 1 - a;
      li.style.setProperty('--yer', yer);
      li.classList.toggle('gor', yer >= 0 && yer <= 2);
      li.classList.toggle('ilk', yer <= 0);
    });
  }

  bolum.classList.add('servis-hareket');
  $$('.ps-l[hidden]', btn).forEach(function (e) { e.hidden = false; });

  if (K.reduce) {
    btn.classList.add('odendi'); guv.classList.add('vurgu');
    return;
  }

  /* Hareket kipi: satır yüksekliği durağan düzenden ölçülür (kenarlıklı satır), liste kutusu üç satırda sabitlenir.
     Mutlak konumda ilk satırın da (saydam) kenarlığı olduğu için üst boşluk 1 px azaltılır: görünüm piksel piksel aynı. */
  var satirH = satirlar[1].getBoundingClientRect().height;
  ul.style.height = (3 * satirH) + 'px';
  satirlar.forEach(function (li) { li.hidden = false; });
  acc.classList.add('hareket', 'sifir'); yerles(3); void acc.offsetWidth; acc.classList.remove('sifir');
  fin.classList.add('hareket'); sekmeSec(2); cubuk.classList.add('dolu');
  /* Tutar kutusu en geniş tutara sabitlenir, sağa yaslı: sayarken genişlik değişip sola kaymasın (CLS 0) */
  function tutarGenisligi() {
    var simdi = tutar.textContent, en = 0;
    tutar.style.minWidth = ''; tutar.style.textAlign = 'right';
    VADE.forEach(function (n) { tutar.textContent = para(TOPLAM / n); en = Math.max(en, tutar.getBoundingClientRect().width); });
    tutar.textContent = simdi; tutar.style.minWidth = Math.ceil(en) + 'px';
  }
  tutarGenisligi();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tutarGenisligi);

  function odeme(sonra) {
    sonra(700, function () { btn.classList.add('bas'); });
    sonra(860, function () { btn.classList.remove('bas'); btn.classList.add('yukleniyor'); });
    sonra(1460, function () { btn.classList.remove('yukleniyor'); btn.classList.add('odendi'); });
    sonra(1960, function () { guv.classList.add('vurgu'); });
    sonra(8400, function () { btn.classList.remove('odendi'); guv.classList.remove('vurgu'); });
  }
  function vadeSec(sonra, t, k) {
    var n = VADE[k], hedef = TOPLAM / n, bas = 0;
    sonra(t, function () {
      sekmeSec(k); bas = deger;
      $$('i', cubuk).forEach(function (b) { b.style.transitionDelay = '0ms'; });
      cubuk.classList.remove('dolu');
    });
    for (var j = 1; j <= 16; j++) (function (j) {
      sonra(t + j * 30, function () { var p = 1 - Math.pow(1 - j / 16, 3); deger = j === 16 ? hedef : bas + (hedef - bas) * p; tutar.textContent = para(deger); });
    })(j);
    sonra(t + 250, function () {
      cubukKur(n); void cubuk.offsetWidth;
      var ara = n > 1 ? Math.min(70, 240 / (n - 1)) : 0;
      $$('i', cubuk).forEach(function (b, i) { b.style.transitionDelay = Math.round(i * ara) + 'ms'; });
      cubuk.classList.add('dolu');
    });
  }
  function finansman(sonra) { VADE.forEach(function (_, k) { vadeSec(sonra, 400 + k * 1500, k); }); }
  function hesap(sonra) {
    sonra(300, function () { rozet.classList.add('vurgu'); });
    sonra(900, function () { rozet.classList.remove('vurgu'); });
    sonra(1300, function () { yerles(4); });
    sonra(2500, function () { yerles(5); });
    /* Sakin geri dönüş: liste iki satır geri kayar, eski hâle döner (hiçbir anda boş değil) */
    sonra(8300, function () { yerles(3); });
  }

  var DONGU = 8900, kullanici = false;
  var sahneler = [[pay, odeme], [fin, finansman], [acc, hesap]].map(function (x) {
    var s = { art: x[0].closest('.card-art'), z: K.zamanlayici(), basladi: false, gorunur: false };
    s.tur = function () { s.z.temizle(); x[1](s.z.sonra); s.z.sonra(DONGU, s.tur); };
    return s;
  });
  function guncelle() {
    sahneler.forEach(function (s) {
      var calis = s.gorunur && !document.hidden && !kullanici;
      if (calis && !s.basladi) { s.basladi = true; s.tur(); }
      else if (calis) s.z.devam();
      else s.z.duraklat();
    });
  }
  var dugme = bolum.querySelector('.servis-dur');
  if (dugme) {
    K.oynatDurum(dugme, 'duraklat');
    dugme.addEventListener('click', function () {
      kullanici = !kullanici;
      K.oynatDurum(dugme, kullanici ? 'oynat' : 'duraklat');
      guncelle();
    });
  }
  document.addEventListener('visibilitychange', guncelle);
  /* Başlama: çizimin en az %40'ı görünür; durma: çizim ekrandan tamamen çıkınca. (isIntersecting eşikten
     bağımsız olduğu için oran ayrıca okunur.) */
  if (!('IntersectionObserver' in window)) { sahneler.forEach(function (s) { s.gorunur = true; }); guncelle(); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var s = sahneler.filter(function (x) { return x.art === e.target; })[0];
      if (!e.isIntersecting) s.gorunur = false;
      else if (e.intersectionRatio >= 0.4) s.gorunur = true;
    });
    guncelle();
  }, { threshold: [0, 0.4] });
  sahneler.forEach(function (s) { io.observe(s.art); });
})();
