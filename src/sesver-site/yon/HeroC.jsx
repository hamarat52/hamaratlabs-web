import { useCallback, useMemo, useRef } from 'react';
import { useI18n } from '../i18n';
import { HERO_AVATARS } from '../heroAvatars';
import { useAvatarVoice, wordTimeline } from './useAvatarVoice';
import './yon-c.css';

// Taslak C · "Altyazılı sahne": üç portre kartı (yüzsüz, soyut figür + tek bir aksesuar; gerçek kişi değil).
// Dokununca kart öne çıkar, altındaki küçük dalga sesle atar ve okunan cümle altta altyazı gibi kelime kelime
// yanar: "yazdığın sese dönüşür" anı. Kelime vurgusu harf sayısına göre yaklaşıktır (kayıtta zaman damgası yok).

const WAVE = 14;
const WAVE_REST = Array.from({ length: WAVE }, (_, i) => 0.25 + 0.2 * Math.abs(Math.sin(i * 1.7)));

function Portrait({ id }) {
  if (id === 'belgesel') {
    return (
      <svg className="sv-yc__svg" viewBox="0 0 120 140" aria-hidden="true" focusable="false">
        <g fill="none" stroke="#fff" strokeOpacity="0.09" strokeWidth="2">
          <circle cx="92" cy="30" r="16" />
          <circle cx="92" cy="30" r="30" />
          <circle cx="92" cy="30" r="44" />
          <circle cx="92" cy="30" r="58" />
        </g>
        <g className="sv-yc__fig">
          <path d="M20 140c0-34 18-52 40-52s40 18 40 52z" fill="#f6d6b4" />
          <circle cx="60" cy="60" r="21" fill="#f6d6b4" />
          <path d="M34 102c16 9 36 9 52 0l3 12c-18 10-40 10-58 0z" fill="#ff8f1f" />
          <path d="M70 110l8 30H66l-4-26z" fill="#e5770f" />
        </g>
      </svg>
    );
  }
  if (id === 'heyecanli') {
    return (
      <svg className="sv-yc__svg" viewBox="0 0 120 140" aria-hidden="true" focusable="false">
        <g fill="#fff" fillOpacity="0.35">
          <circle cx="16" cy="22" r="3" />
          <circle cx="98" cy="16" r="2.5" />
          <circle cx="106" cy="52" r="3.5" />
          <circle cx="12" cy="64" r="2.5" />
          <rect x="84" y="30" width="6" height="6" rx="1.5" transform="rotate(20 87 33)" />
          <rect x="26" y="40" width="5" height="5" rx="1.5" transform="rotate(-15 28 42)" />
        </g>
        <g className="sv-yc__fig">
          <path d="M20 140c0-34 18-52 40-52s40 18 40 52z" fill="#fffdf9" />
          <circle cx="60" cy="60" r="21" fill="#fffdf9" />
          <path d="M37 60a23 23 0 0 1 46 0" fill="none" stroke="#231a14" strokeWidth="5" strokeLinecap="round" />
          <rect x="33" y="54" width="9" height="16" rx="4" fill="#231a14" />
          <rect x="78" y="54" width="9" height="16" rx="4" fill="#231a14" />
          <path d="M38 68c0 14 6 18 16 18" fill="none" stroke="#231a14" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="56" cy="86" r="4" fill="#231a14" />
        </g>
      </svg>
    );
  }
  return (
    <svg className="sv-yc__svg" viewBox="0 0 120 140" aria-hidden="true" focusable="false">
      <g fill="#fff" fillOpacity="0.55">
        <path d="M18 22c1 5 2 6 7 7-5 1-6 2-7 7-1-5-2-6-7-7 5-1 6-2 7-7z" />
        <path d="M100 52c.8 4 1.6 4.8 5.6 5.6-4 .8-4.8 1.6-5.6 5.6-.8-4-1.6-4.8-5.6-5.6 4-.8 4.8-1.6 5.6-5.6z" />
        <circle cx="96" cy="20" r="2.2" />
        <circle cx="22" cy="70" r="2" />
      </g>
      <g className="sv-yc__fig">
        <path d="M20 140c0-34 18-52 40-52s40 18 40 52z" fill="#fffdf9" />
        <circle cx="60" cy="62" r="21" fill="#fffdf9" />
        {/* Masalcının açık kitabı */}
        <path d="M28 110l32 7 32-7v27l-32 7-32-7z" fill="#c2410c" />
        <path d="M32 112.5l26 5.6v21.6l-26-5.6zM88 112.5l-26 5.6v21.6l26-5.6z" fill="#fff3e0" />
        <path d="M37 119l16 3.4M37 125l16 3.4M83 119l-16 3.4M83 125l-16 3.4" stroke="#e8b98a" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Subtitle({ avatar, subRef }) {
  const words = useMemo(() => (avatar ? wordTimeline(avatar.text) : []), [avatar]);
  return (
    <div className={`sv-yc__sub${avatar ? ' is-on' : ''}`}>
      {avatar ? (
        // Kayıtta okunan metnin birebir aynısı; ses Türkçe olduğu için her arayüz dilinde Türkçe kalır.
        <p key={avatar.id} ref={subRef} className="sv-yc__line" lang="tr" dir="ltr">
          {words.map((w, i) => (
            <span key={i} className="sv-yc__w" data-start={w.start.toFixed(4)}>
              {w.w}{' '}
            </span>
          ))}
        </p>
      ) : (
        <span className="sv-yc__ghost" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
    </div>
  );
}

export default function HeroC({ cta, reduce }) {
  const { t } = useI18n();
  const castRef = useRef(null);
  const subRef = useRef(null);
  const lastWord = useRef(-1);
  const lastLine = useRef(null);
  const smooth = useRef(new Float32Array(WAVE));

  const onFrame = useCallback(
    (f) => {
      const cast = castRef.current;
      if (!cast) return;
      // Altyazı: renk değişimi hareket sayılmaz, hareket azaltmada da ilerler.
      const line = subRef.current;
      if (line) {
        // Avatar değişince altyazı satırı yeniden kurulur: sayaç da sıfırlanır.
        if (line !== lastLine.current) {
          lastLine.current = line;
          lastWord.current = -1;
        }
        const spans = line.children;
        let idx = -1;
        if (f) {
          for (let i = 0; i < spans.length; i += 1) if (Number(spans[i].dataset.start) <= f.progress) idx = i;
        }
        if (idx !== lastWord.current) {
          for (let i = 0; i < spans.length; i += 1) spans[i].classList.toggle('is-said', i <= idx);
          lastWord.current = idx;
        }
      }
      cast.querySelectorAll('[data-avatar]').forEach((b) => {
        const bars = b.querySelectorAll('.sv-yc__bar');
        if (!f || reduce || f.still || b.dataset.avatar !== f.id) {
          if (b.style.getPropertyValue('--lvl')) {
            b.style.removeProperty('--lvl');
            bars.forEach((el) => el.style.removeProperty('transform'));
          }
          return;
        }
        b.style.setProperty('--lvl', f.level.toFixed(3));
        const s = smooth.current;
        for (let i = 0; i < WAVE; i += 1) {
          // Ortada bas (en güçlü), kenarlara doğru tiz: tanıdık ses dalgası görünümü.
          const k = Math.round(Math.abs(i - (WAVE - 1) / 2));
          const v = f.level * f.bands[1 + k];
          s[i] += (v - s[i]) * (v > s[i] ? 0.6 : 0.22);
          bars[i].style.transform = `scaleY(${(0.18 + s[i] * 0.95).toFixed(3)})`;
        }
      });
      if (!f) smooth.current.fill(0);
    },
    [reduce]
  );
  const { activeId, playingId, toggle } = useAvatarVoice(onFrame);
  const active = HERO_AVATARS.find((a) => a.id === activeId) ?? null;

  return (
    <section id="ust" className={`sv-yc${activeId ? ' is-talking' : ''}`} data-hero="c" data-konusan={playingId || ''}>
      <div className="sv-yc__copy">
        <h1 className="sv-yc__title">
          {t('Yazdığın,')}
          <br />
          <span className="sv-grad">{t('sese dönüşsün.')}</span>
        </h1>
      </div>

      <div className="sv-yc__stage">
        <div ref={castRef} className="sv-yc__cast" role="group" aria-label={t('Ses seç')}>
          {HERO_AVATARS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`sv-yc__who sv-yc__who--${a.id}`}
              data-avatar={a.id}
              aria-pressed={activeId === a.id}
              aria-label={t('{ad} sesini dinle', { ad: t(a.name) })}
              onClick={() => toggle(a)}
            >
              <span className="sv-yc__card">
                <Portrait id={a.id} />
                <span className="sv-yc__wave" aria-hidden="true">
                  {WAVE_REST.map((h, i) => (
                    <span key={i} className="sv-yc__bar" style={{ '--h': h.toFixed(3) }} />
                  ))}
                </span>
              </span>
              <span className="sv-yc__name">{t(a.name)}</span>
            </button>
          ))}
        </div>
        <Subtitle avatar={active} subRef={subRef} />
      </div>

      <div className="sv-yc__actions">
        {cta}
        <p className="sv-yc__meta">{t('macOS · Windows · ücretsiz ve açık kaynak (MIT)')}</p>
      </div>
    </section>
  );
}
