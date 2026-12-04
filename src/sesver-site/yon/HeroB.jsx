import { useCallback, useRef } from 'react';
import { useI18n } from '../i18n';
import { HERO_AVATARS } from '../heroAvatars';
import { useAvatarVoice } from './useAvatarVoice';
import './yon-b.css';

// Taslak B · "Ses halkaları": yüzü olmayan soyut küreler. Her kürenin çevresinde 40 çubukluk bir halka var;
// dokununca halka sesin gerçek frekanslarıyla atar (WebAudio AnalyserNode), küre sesle hafifçe büyür,
// halkanın dışında küçük bir nokta konuşmanın ilerleyişini gösterir. Metin yok: ses kendini anlatır.

const N = 40;
const ANGLES = Array.from({ length: N }, (_, i) => (i * 360) / N);

// Renkler kimlikten (sesver.css): pembe-turuncu ana vurgu; koyu kahve ve bal tonu ayırt etmek için.
const ORBS = {
  belgesel: { a: '#ffb15c', b: '#4a2a1c', bar: ['#ff8f1f', '#8a4a24'] },
  heyecanli: { a: '#ffb3c6', b: '#ff5c86', bar: ['#ff5c86', '#ff8f1f'] },
  masalci: { a: '#fff0c9', b: '#f0902f', bar: ['#ffb15c', '#d4660a'] }
};

// Kürenin içindeki beyaz simge: belgesel → dünya, sunucu → parıltı, masalcı → hilal ve yıldız.
function Motif({ id }) {
  if (id === 'belgesel') {
    return (
      <g fill="none" stroke="#fffdf9" strokeWidth="4" opacity="0.85">
        <circle r="26" />
        <ellipse rx="11" ry="26" />
        <path d="M-26 0h52M-22-13h44M-22 13h44" strokeWidth="3" />
      </g>
    );
  }
  if (id === 'heyecanli') {
    return (
      <g fill="#fffdf9" opacity="0.92">
        <path d="M0-30C4-8 8-4 30 0 8 4 4 8 0 30-4 8-8 4-30 0-8-4-4-8 0-30Z" />
        <path d="M24-26c1 6 2 7 8 8-6 1-7 2-8 8-1-6-2-7-8-8 6-1 7-2 8-8Z" />
      </g>
    );
  }
  return (
    <g fill="#fffdf9" opacity="0.92">
      <path d="M6-28a28 28 0 1 0 0 56 22 22 0 1 1 0-56Z" />
      <path d="M20-14c1 5 2 6 7 7-5 1-6 2-7 7-1-5-2-6-7-7 5-1 6-2 7-7Z" />
    </g>
  );
}

function Orb({ id }) {
  const c = ORBS[id] ?? ORBS.heyecanli;
  return (
    <svg className="sv-yb__svg" viewBox="-110 -110 220 220" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`sv-yb-${id}`} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={c.a} />
          <stop offset="1" stopColor={c.b} />
        </radialGradient>
        <linearGradient id={`sv-yb-bar-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.bar[0]} />
          <stop offset="1" stopColor={c.bar[1]} />
        </linearGradient>
      </defs>
      <circle className="sv-yb__halo" r="104" />
      <g fill={`url(#sv-yb-bar-${id})`}>
        {ANGLES.map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <rect className="sv-yb__bar" x="-2.4" y="-100" width="4.8" height="20" rx="2.4" />
          </g>
        ))}
      </g>
      <g className="sv-yb__orb">
        <circle r="70" fill={`url(#sv-yb-${id})`} />
        <ellipse cx="-24" cy="-36" rx="26" ry="14" fill="#fff" opacity="0.28" transform="rotate(-24 -24 -36)" />
        <Motif id={id} />
      </g>
      <g className="sv-yb__prog">
        <circle cy="-106" r="4" />
      </g>
    </svg>
  );
}

export default function HeroB({ cta, reduce }) {
  const { t } = useI18n();
  const castRef = useRef(null);
  const smooth = useRef(new Float32Array(N));

  const onFrame = useCallback(
    (f) => {
      const cast = castRef.current;
      if (!cast) return;
      cast.querySelectorAll('[data-avatar]').forEach((b) => {
        const bars = b.querySelectorAll('.sv-yb__bar');
        const prog = b.querySelector('.sv-yb__prog');
        if (!f || reduce || f.still || b.dataset.avatar !== f.id) {
          if (b.style.getPropertyValue('--lvl')) {
            b.style.removeProperty('--lvl');
            bars.forEach((el) => el.style.removeProperty('transform'));
            prog?.style.removeProperty('transform');
          }
          return;
        }
        b.style.setProperty('--lvl', f.level.toFixed(3));
        const s = smooth.current;
        for (let i = 0; i < N; i += 1) {
          // Halka simetrik: sol ve sağ yarı aynı bandı gösterir (üstte bas, altta tiz).
          const k = i <= N / 2 ? i : N - i;
          const v = f.level * f.bands[k];
          s[i] += (v - s[i]) * (v > s[i] ? 0.6 : 0.22);
          bars[i].style.transform = `scaleY(${(0.28 + s[i] * 1.2).toFixed(3)})`;
        }
        if (prog) prog.style.transform = `rotate(${(f.progress * 360).toFixed(1)}deg)`;
      });
      if (!f) smooth.current.fill(0);
    },
    [reduce]
  );
  const { activeId, playingId, toggle } = useAvatarVoice(onFrame);

  return (
    <section id="ust" className={`sv-yb${activeId ? ' is-talking' : ''}`} data-hero="b" data-konusan={playingId || ''}>
      <div className="sv-yb__copy">
        <h1 className="sv-yb__title">
          {t('Yazdığın,')}
          <br />
          <span className="sv-grad">{t('sese dönüşsün.')}</span>
        </h1>
      </div>

      <div ref={castRef} className="sv-yb__cast" role="group" aria-label={t('Ses seç')}>
        {HERO_AVATARS.map((a) => (
          <button
            key={a.id}
            type="button"
            className={`sv-yb__who sv-yb__who--${a.id}`}
            data-avatar={a.id}
            aria-pressed={activeId === a.id}
            aria-label={t('{ad} sesini dinle', { ad: t(a.name) })}
            onClick={() => toggle(a)}
          >
            <Orb id={a.id} />
            <span className="sv-yb__name">{t(a.name)}</span>
          </button>
        ))}
      </div>

      <div className="sv-yb__actions">
        {cta}
        <p className="sv-yb__meta">{t('macOS · Windows · ücretsiz ve açık kaynak (MIT)')}</p>
      </div>
    </section>
  );
}
