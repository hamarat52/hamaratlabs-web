import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../nav';
import { asset } from '../base';
import { DEFAULT_LANG, LANGS, LangContext, initialLang, isRtl, loadDict, makeT, saveLang, useI18n } from './i18n';
import { PAGE_META } from '../seo/routeMeta';
import { SesMotoru } from './sesMotoru';
import { perdeKare, nasilKare, klonKare } from './perdeKare';
import { PerdeTanimlar, TasvirCizim, Isaret } from './Perde';
import { PERDE_SESLERI, ORNEK_SESLER, ORNEK_CUMLE, KLON_SESLERI } from './sesler';
import './perde.css';

// SesVer'in kendi sitesi (/sesver), Perde kimliği (taslak: docs/taslak/sesver-marka-v2/1/sayfa/, Yusuf onayı
// 2026-12-05). Ana sitenin topbar/footer'ı olmadan tam sayfa çizilir (App.jsx → STANDALONE_PAGES).
// Ziyaretçinin yolu: dinle (ilk ekran) → anla (#nasil, video, #repertuvar, #klon) → güven (#yerel) → indir (#kur).
//  - Tek ses motoru bütün sayfada (sesMotoru.js): aynı anda tek ses, açılışta ses isteği yok, video ile birbirini susturur.
//  - Hareket React'e yazılmaz; motorun her karesinde perdeKare.js SVG/sınıf özniteliklerini doğrudan değiştirir.
//  - prefers-reduced-motion her karede canlı okunur: hareket yok, konuşan yine belli (keskin tasvir, kehribar ad).
//  - Ses kayıtları Türkçedir; Türkçe olmayan arayüzde konuşulan cümlenin çevirisi altyazı olarak çıkar.

// Başlık src/seo/routeMeta.js'te (ön-render edilen <title> ile aynı kalsın diye tek kaynak).
const TITLE = PAGE_META['/sesver'].title;
const BG = '#120d0a';
const GITHUB = 'https://github.com/hamarat52/sesver';
const README = 'https://github.com/hamarat52/sesver#readme';
// İndirme adresleri sürümsüz (releases/latest/download): yeni sürüm çıkınca kendiliğinden güncel kalır.
const WIN_EXE = 'https://github.com/hamarat52/sesver/releases/latest/download/SesVer-Kurulum-Windows.exe';
const MAC_DMG = 'https://github.com/hamarat52/sesver/releases/latest/download/SesVer-macOS.dmg';

const TUM_SESLER = [...PERDE_SESLERI, ...ORNEK_SESLER, ...KLON_SESLERI];
const PERDE_IDLER = PERDE_SESLERI.map((s) => s.id);
const ORNEK_KELIMELER = ORNEK_CUMLE.split(/\s+/);

// Sözlükteki sabit HTML'li metni (<strong>, <b>, <em>) işler. Kaynak yalnız bu repodaki locales/*.json ve
// Türkçe anahtarlardır; kullanıcı girdisi buraya hiç gelmez.
function Rich({ as = 'p', html, ...rest }) {
  const Tag = as;
  return <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}

// Ziyaretçinin sistemi: 'win' | 'mac' | 'other'. Telefon, tablet, Linux ve tanınmayan her şey 'other' olur;
// yanlış dosya indirtmemek için doğrudan indirme yalnız sistem kesin bilinince verilir.
function detectOs() {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent || '';
  const platform = navigator.userAgentData?.platform || navigator.platform || '';
  // iPadOS masaüstü kipinde kendini Mac gibi tanıtır; dokunmatik nokta sayısı ele verir.
  const touchMac = /Mac/i.test(platform) && navigator.maxTouchPoints > 1;
  if (navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Mobi/i.test(ua) || touchMac) return 'other';
  if (/Win/i.test(platform) || /Windows NT/i.test(ua)) return 'win';
  if (/Mac/i.test(platform) || /Macintosh/i.test(ua)) return 'mac';
  return 'other';
}

const DOWNLOADS = {
  win: { href: WIN_EXE, label: 'Windows için indir' },
  mac: { href: MAC_DMG, label: 'Mac için indir' }
};

// İlk ekran düğmesi: sistem kesin biliniyorsa doğrudan o sistemin dosyasını indirir ("Windows için indir" /
// "Mac için indir") ve sayfayı kurulum adımlarına (#kur) kaydırır; bilinmiyorsa (telefon, tablet, Linux)
// "Ücretsiz indir" ile #kur'a gider.
function DownloadCta({ className, os }) {
  const { t } = useI18n();
  const main = DOWNLOADS[os];
  if (!main) {
    return <a className={className} href="#kur" data-indir data-os={os}>{t('Ücretsiz indir')}</a>;
  }
  // İndirme sayfayı terk etmez (dosya ek olarak iner); kurulum notu görünsün diye #kur'a kaydırılır.
  const showSteps = () => {
    document.getElementById('kur')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <a className={className} href={main.href} onClick={showSteps} data-indir data-os={os}>
      {t(main.label)}
    </a>
  );
}

// Arayüz dili seçici: yer küre simgesi, üstünde görünmez yerel <select> (masaüstü uygulamasının "Arayüz dili"
// ayarının karşılığı). Seçenek adları her dilin kendi adıdır. İlk ekranda yazı yükü getirmez.
function LangSelect() {
  const { selected, setLang, t } = useI18n();
  return (
    <label className="dil">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3Z" />
      </svg>
      <select className="dil__sec" value={selected} onChange={(e) => setLang(e.target.value)} aria-label={t('Arayüz dili')}>
        {LANGS.map((l) => (
          <option key={l.code} value={l.code} lang={l.code}>
            {l.name}
          </option>
        ))}
      </select>
    </label>
  );
}

const etiketi = (t, ses) => (ses.etiket ? t(ses.etiket) : t('{ad} sesini dinle', { ad: t(ses.ad) }));

// 1. Dinle: perde ve dört tasvir.
function Hero({ os, aktif, calan, onCal }) {
  const { lang, t } = useI18n();
  const heroAktif = PERDE_IDLER.includes(aktif) ? aktif : '';
  const heroKonusan = PERDE_IDLER.includes(calan) ? calan : '';
  const konusan = PERDE_SESLERI.find((s) => s.id === heroAktif);
  return (
    <div className="y1" id="ust" data-hero data-aktif={heroAktif} data-konusan={heroKonusan}>
      {/* Desen ve boya kesiti tanımları: perdeKare boya kesitini bu kökün içinde arar. */}
      <PerdeTanimlar />
      <header className="ust">
        <a className="imza" href="#ust" aria-label="SesVer" data-tek-kelime>
          <Isaret />
          <span>SesVer</span>
        </a>
        <LangSelect />
      </header>

      <div className="govde">
        <h1 className="baslik">{t('Yazdığın, sese dönüşsün.')}</h1>

        <section className="perde-alan" aria-label={t('Sesler')} dir="ltr">
          <div className="perde">
            <p className="ipucu" dir="auto">{t('Bir karaktere dokun.')}</p>
            <div className="tasvirler" role="group" aria-label={t('Ses seç')}>
              {PERDE_SESLERI.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="tasvir"
                  data-avatar={s.id}
                  aria-pressed={aktif === s.id}
                  aria-label={etiketi(t, s)}
                  onClick={() => onCal(s)}
                >
                  <TasvirCizim id={s.id} />
                </button>
              ))}
            </div>
            <div className="seki" aria-hidden="true" />
          </div>
          <ol className="adlar" aria-hidden="true">
            {PERDE_SESLERI.map((s) => (
              <li key={s.id} data-ad={s.id} dir="auto">{t(s.ad)}</li>
            ))}
          </ol>
          {lang !== DEFAULT_LANG && (
            <p className="altyazi" dir="auto" aria-live="polite">
              {konusan ? (
                <>
                  <b>{t('Türkçe sesin çevirisi')}:</b> “{t(konusan.metin)}”
                </>
              ) : (
                t('Sesler Türkçe konuşur.')
              )}
            </p>
          )}
        </section>

        <div className="eylem">
          <DownloadCta className="indir" os={os} />
          <p className="not">{t('Açık kaynak.')}</p>
        </div>
      </div>
    </div>
  );
}

// 2. Anla: metin sese nasıl döner. Okurken söylenen kelime perdeye yapışır (perdeKare.js nasilKare).
function Nasil({ aktif, onCal }) {
  const { lang, t } = useI18n();
  return (
    <section id="nasil" className="bolum">
      <h2 className="b-baslik">{t('Yaz, sesi seç, dinle.')}</h2>
      <div className="levha" data-levha>
        {/* Kayıtların okuduğu cümle: ses Türkçe olduğu için metin de her dilde Türkçe kalır. */}
        <p className="levha__metin" lang="tr" dir="ltr" data-cumle>
          {ORNEK_KELIMELER.map((k, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span>{k}</span>
            </Fragment>
          ))}
        </p>
      </div>
      {lang !== DEFAULT_LANG && (
        <p className="ceviri" dir="auto">
          <b>{t('Türkçe sesin çevirisi')}:</b> “{t(ORNEK_CUMLE)}”
        </p>
      )}
      <div className="secim" role="group" aria-label={t('Ses seç')}>
        {ORNEK_SESLER.map((s) => (
          <button key={s.id} type="button" className="sec" data-avatar={s.id} aria-pressed={aktif === s.id} aria-label={etiketi(t, s)} onClick={() => onCal(s)}>
            <span className="sec__i" aria-hidden="true" />
            {t(s.ad)}
          </button>
        ))}
      </div>
      <p className="dipnot">{t('Aynı cümle, üç hazır ses. Gerçek SesVer çıktısı.')}</p>
    </section>
  );
}

// 3. Anla: uygulamanın kendisi (SesVer 1.4.0 tanıtımı, 34,6 sn, Türkçe dış ses ve altyazı; yalnız Türkçe arayüzde).
//  - Kendiliğinden oynamaz. Tıklanana kadar <video>'nun src'si yoktur (preload="none" iOS'ta yalnız ipucu);
//    kapak ayrı <img loading="lazy">. src ve play() aynı tıklamada: iOS sesli oynatmaya yalnız o an izin verir.
//  - Telefona (≤720 px) piksel yoğunluğundan bağımsız 960'lık kapak.
//  - Video başlayınca ses motoru susar (motor sayfadaki 'play' olayını dinler); ses başlayınca video durur.
const INTRO_SRC = '/video/sesver/sesver-tanitim-1.4.0.mp4';
const INTRO_POSTER = '/video/sesver/sesver-tanitim-1.4.0-kapak.webp';
const INTRO_POSTER_960 = '/video/sesver/sesver-tanitim-1.4.0-kapak-960.webp';

function Video() {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);

  // Düğme kalkınca odak kaybolmasın: klavye ve ekran okuyucu doğrudan oynatıcıya geçer.
  useEffect(() => {
    if (started) ref.current?.focus({ preventScroll: true });
  }, [started]);

  const start = () => {
    const el = ref.current;
    if (!el) return;
    if (!el.getAttribute('src')) el.src = asset(INTRO_SRC);
    // Oynatma reddedilirse (ör. tarayıcı politikası) yerel kontroller açık kalır, ziyaretçi oradan başlatır.
    el.play().catch(() => {});
    setStarted(true);
  };

  return (
    <section className="bolum bolum--video" aria-label="Tanıtım videosu">
      <h2 className="b-baslik">Perdenin arkası: 35 saniyede SesVer.</h2>
      <div className={`cerceve${started ? ' basladi' : ''}`}>
        <video ref={ref} className="cerceve__video" controls={started} playsInline preload="none" aria-label="SesVer tanıtım videosu" />
        {!started && (
          <button type="button" className="cerceve__oynat" onClick={start} aria-label="SesVer tanıtım videosunu oynat, 35 saniye, sesli">
            <picture>
              <source media="(max-width: 720px)" srcSet={asset(INTRO_POSTER_960)} width="960" height="540" />
              <img
                className="cerceve__kapak"
                alt=""
                width="1920"
                height="1080"
                loading="lazy"
                decoding="async"
                sizes="(min-width: 1260px) 1080px, 88vw"
                srcSet={`${asset(INTRO_POSTER_960)} 960w, ${asset(INTRO_POSTER)} 1920w`}
                src={asset(INTRO_POSTER)}
              />
            </picture>
            <span className="cerceve__disk" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.4-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6Z" />
              </svg>
            </span>
          </button>
        )}
      </div>
    </section>
  );
}

// 4. Anla: neler yapılır (README Özellikler). Kart ızgarası yok; düz liste.
const REPERTUVAR = [
  { k: 'Hazır sesler', v: 'Belgesel, sunucu, masalcı. Tarifle tasarlanmış; gerçek kişi değil.' },
  { k: 'Tarifle tasarla', v: 'Yaş, cinsiyet, ton, hız seç; dört aday dinle, beğendiğini kaydet.' },
  { k: 'Efektler', v: 'Cızırtı, lo-fi, telefon, telsiz, yankı, megafon.' },
  { k: 'WAV indir', v: 'Dinle, beğen, tek tıkla kaydet.' }
];

function Repertuvar() {
  const { t } = useI18n();
  return (
    <section id="repertuvar" className="bolum bolum--iki">
      <h2 className="b-baslik">{t('Tek perdeci, çok ses.')}</h2>
      <dl className="liste">
        {REPERTUVAR.map((r) => (
          <div key={r.k}>
            <dt>{t(r.k)}</dt>
            <dd>{t(r.v)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// Kaynak ve klon büstlerinin ortak dış çizgisi (aynı kişi: kaynak onun gölgesi, klon o gölgeden oyulmuş tasvir).
const BUST_YOL = 'M30 120 C30 100 38 92 50 89 L50 82 C40 77 35 66 37 52 C40 34 54 24 70 27 C83 29 90 39 89 51 L95 61 L89 63 L89 66 L86 67 L88 71 C86 75 82 77 77 77 L72 77 L72 89 C84 92 92 100 92 120 Z';
const BUST_CENE = 'M70 76 L86 72 C87 78 84 84 78 85 L72 85 Z';

// 5. Anla + güven: klon ve rıza aynı yerde (README Ses Klonlama; kural bugünkü sitede ve README'de).
function Klon({ aktif, onCal }) {
  const { t } = useI18n();
  const [kaynak, klon] = KLON_SESLERI;
  return (
    <section id="klon" className="bolum bolum--iki">
      <h2 className="b-baslik">{t('Kendi sesin de olur.')}</h2>
      <p className="b-giris sol">{t('Birkaç saniyelik temiz bir kayıt yükle ya da mikrofonla konuş; SesVer yeni cümleleri o sesle okur.')}</p>
      <div className="ikili">
        <button type="button" className="bust" data-avatar={kaynak.id} aria-pressed={aktif === kaynak.id} aria-label={etiketi(t, kaynak)} onClick={() => onCal(kaynak)}>
          <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <g className="bust__sekil golge">
              <path d={BUST_YOL} />
              <path className="t-cene" data-pivot="70 76" d={BUST_CENE} />
            </g>
          </svg>
          <span className="bust__ad">
            <b>{t('Kaynak')}</b> {t('kısa bir kayıt')}
          </span>
        </button>
        <button type="button" className="bust" data-avatar={klon.id} aria-pressed={aktif === klon.id} aria-label={etiketi(t, klon)} onClick={() => onCal(klon)}>
          <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <g className="bust__sekil oyma-deri">
              <path d={BUST_YOL} />
              <path className="t-cene" data-pivot="70 76" d={BUST_CENE} />
              <path className="bust__goz" d="M70 50 C73 48 77 48.5 78.5 51 C76 53 72.5 53 70 50 Z" />
              <path className="bust__oy" d="M36 112 C38 102 44 96 52 94 L54 99 C47 101 43 106 42 113 Z M88 112 C86 103 80 97 72 95 L71 100 C78 102 82 107 83 113 Z" />
              <g className="bust__delik">
                <circle cx="47" cy="44" r="1.6" /><circle cx="44" cy="52" r="1.6" /><circle cx="43" cy="60" r="1.6" />
                <circle cx="45" cy="68" r="1.6" /><circle cx="61" cy="106" r="1.6" /><circle cx="61" cy="114" r="1.6" />
              </g>
            </g>
          </svg>
          <span className="bust__ad">
            <b>{t('Klon')}</b> {t('aynı ses, yeni cümle')}
          </span>
        </button>
      </div>
      <Rich className="kural" html={t('<strong>Yalnız kendi sesini ya da açık izin aldığın bir sesi klonla.</strong> Paylaşırken “AI ile üretildi” diye etiketle; uygulama filigran eklemez.')} />
    </section>
  );
}

// 6. Güven: yerel, ücretsiz, lisans (README Gizlilik + Lisans; LICENSE MIT). Üç özdeş ikon kart yerine tek liste.
const GUVEN = [
  '<b>Bulut yok.</b> Metnin ve kayıtların hiçbir sunucuya gitmez; hesap ve telemetri yok.',
  '<b>Ücretsiz, açık kaynak.</b> Kod MIT lisanslı; ticari kullanım da serbest.',
  '<b>Model:</b> OpenBMB VoxCPM2 (Apache-2.0). İnternet kurulumda ve ilk üretimde, modeli indirmek için gerekir.'
];

function Yerel() {
  const { t } = useI18n();
  return (
    <section id="yerel" className="bolum bolum--iki">
      <h2 className="b-baslik">{t('Sesin, bilgisayarından çıkmaz.')}</h2>
      <ul className="guven">
        {GUVEN.map((g) => (
          <Rich as="li" key={g} html={t(g)} />
        ))}
      </ul>
    </section>
  );
}

// 7. İndir: algılanan sistemin düğmesi önde ve kehribar, öbürü yanında; kısa adımlar (README Kurulum).
function Kur() {
  const { t } = useI18n();
  return (
    <section id="kur" className="bolum bolum--iki">
      <h2 className="b-baslik">{t('Kur, aç, yaz.')}</h2>
      <p className="kur-telefon sol">{t('SesVer Windows ve Mac bilgisayarda çalışır; telefon sürümü yok.')}</p>
      <div className="kur-dugmeler">
        <a className="kur-d" data-sistem="win" href={WIN_EXE}>{t(DOWNLOADS.win.label)}</a>
        <a className="kur-d" data-sistem="mac" href={MAC_DMG}>{t(DOWNLOADS.mac.label)}</a>
      </div>
      <div className="adimlar">
        <div className="adim" data-sistem="win">
          <h3 lang="en">Windows</h3>
          <ol>
            <li>{t('Kurulum dosyasına çift tıkla.')}</li>
            <li>{t('“Bilgisayarınızı korudu” derse: Ek bilgi, Yine de çalıştır.')}</li>
            <li>{t('İleri, Kur. İlk kurulum 5-30 dakika sürebilir.')}</li>
          </ol>
        </div>
        <div className="adim" data-sistem="mac">
          <h3 lang="en">macOS</h3>
          <ol>
            <li>{t("DMG'yi aç, SesVer'i Uygulamalar'a sürükle.")}</li>
            <li>{t('Aç; macOS sorarsa Aç de.')}</li>
            <li>{t('İlk açılışta gerekenleri indirir.')}</li>
          </ol>
        </div>
      </div>
      <p className="gereksinim">
        {t("En az 20 GB boş alan. Mac'te Apple Silicon ve macOS 14 gerekir; Intel'de kurulum başlamaz. 8 GB RAM önerilmez.")}{' '}
        <a href={README} target="_blank" rel="noopener noreferrer">{t('Ayrıntılı kurulum')}</a>
      </p>
    </section>
  );
}

// Dil durumu: seçili kod + yüklenmiş sözlük. Sözlük gelene kadar önceki dil gösterilir (yarım çeviri/yön karışması olmaz).
function useLangState() {
  const [lang, setLangState] = useState(initialLang);
  const [loaded, setLoaded] = useState({ lang: DEFAULT_LANG, dict: null });

  useEffect(() => {
    if (lang === DEFAULT_LANG) return undefined;
    let live = true;
    loadDict(lang).then((dict) => {
      if (live) setLoaded({ lang, dict });
    });
    return () => {
      live = false;
    };
  }, [lang]);

  const setLang = useCallback((code) => {
    setLangState(code);
    saveLang(code);
    // Paylaşılabilir bağlantı: ?lang=<kod> (Türkçe varsayılan, parametresiz). Yol değişmez; yönlendirme etkilenmez.
    const url = new URL(window.location.href);
    if (code === DEFAULT_LANG) url.searchParams.delete('lang');
    else url.searchParams.set('lang', code);
    window.history.replaceState(window.history.state, '', url);
  }, []);

  const shown = lang === DEFAULT_LANG ? DEFAULT_LANG : loaded.lang;
  const dict = shown === DEFAULT_LANG ? null : loaded.dict;
  return useMemo(() => ({ lang: shown, selected: lang, setLang, t: makeT(dict) }), [shown, lang, setLang, dict]);
}

export default function SesVerSite() {
  const i18n = useLangState();
  const { lang, t } = i18n;
  const dir = isRtl(lang) ? 'rtl' : 'ltr';
  const [os] = useState(detectOs);
  const kokRef = useRef(null);
  const motorRef = useRef(null);
  const [durum, setDurum] = useState({ aktif: null, calan: null });

  // Tek ses motoru: açılışta yalnız nesne kurulur, <audio> ve AudioContext ilk tıklamada.
  useEffect(() => {
    const kok = kokRef.current;
    const perde = perdeKare(kok.querySelector('.y1'));
    const levha = kok.querySelector('[data-levha]');
    const nasil = nasilKare(levha, [...levha.querySelectorAll('[data-cumle] > span')]);
    const klon = klonKare(kok);
    const motor = new SesMotoru({
      cozumleSrc: asset,
      onKare: (f) => {
        perde(f);
        nasil(f);
        klon(f);
      },
      onDurum: (aktif, calan) => setDurum({ aktif, calan })
    });
    motorRef.current = motor;
    return () => {
      motor.kapat();
      motorRef.current = null;
    };
  }, []);

  const cal = useCallback((ses) => motorRef.current?.cal(ses), []);

  // Ana sitenin html arka planı farklı olabilir; bu sayfadayken başlık ve kaydırma taşması oda rengi olsun, çıkınca geri dönsün.
  useEffect(() => {
    const root = document.documentElement;
    const prev = { bg: root.style.background, scheme: root.style.colorScheme };
    root.style.background = BG;
    root.style.colorScheme = 'dark';
    return () => {
      root.style.background = prev.bg;
      root.style.colorScheme = prev.scheme;
    };
  }, []);

  // Başlık ve <html lang/dir> seçili arayüz dilini izler; sayfadan çıkınca eski hâline döner.
  useEffect(() => {
    const root = document.documentElement;
    const prev = { title: document.title, lang: root.lang, dir: root.dir };
    document.title = t(TITLE);
    root.lang = lang;
    root.dir = dir;
    return () => {
      document.title = prev.title;
      root.lang = prev.lang;
      root.dir = prev.dir;
    };
  }, [t, lang, dir]);

  const konusan = TUM_SESLER.some((s) => s.id === durum.calan) ? durum.calan : '';

  return (
    <LangContext.Provider value={i18n}>
      <div className="svp" ref={kokRef} lang={lang} dir={dir} data-os={os} data-konusan={konusan} data-aktif={durum.aktif || ''}>
        <Hero os={os} aktif={durum.aktif} calan={durum.calan} onCal={cal} />
        <main className="bolumler">
          <Nasil aktif={durum.aktif} onCal={cal} />
          {/* Video Türkçe (dış ses + altyazı); öbür dillerde bölüm hiç çizilmez. `selected` da bakılır: sözlük
              yüklenene kadar ekran Türkçe kalır (`lang` = tr); o arada bölüm bir an çizilip kapağı indirtmesin. */}
          {lang === DEFAULT_LANG && i18n.selected === DEFAULT_LANG && <Video />}
          <Repertuvar />
          <Klon aktif={durum.aktif} onCal={cal} />
          <Yerel />
          <Kur />
        </main>
        <footer className="ayak">
          <span>
            SesVer · © <Link to="/">HamaratLabs</Link>
          </span>
          <span className="ayak__baglar">
            {/* Gizlilik sayfaları statik HTML (public/sesver/gizlilik/, public/sesver/privacy/): tam sayfa geçiş, router değil. */}
            <a href={asset(lang === DEFAULT_LANG ? '/sesver/gizlilik/' : '/sesver/privacy/')}>{t('Gizlilik')}</a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</a>
          </span>
        </footer>
      </div>
    </LangContext.Provider>
  );
}
