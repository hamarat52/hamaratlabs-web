import { useCallback, useRef } from 'react';
import { useI18n } from '../i18n';
import { HERO_AVATARS } from '../heroAvatars';
import { useAvatarVoice } from './useAvatarVoice';
import './yon-b.css';

// Taslak B · "Ses halkaları": yüzü olmayan soyut küreler. Dokununca küre sesle hafifçe büyür ve sesteki her
// hece vuruşunda (seviyenin sessizlikten ani yükselişi, WebAudio) küreden dışa doğru, suya taş atılmış gibi
// bir halka yayılıp söner; dışta küçük bir nokta konuşmanın ilerleyişini gösterir. Metin yok: ses kendini anlatır.
// Ek karar (2026-12-04): çubuk dizisi / ekvalizer görünümü yok; ses yalnız yayılan halkalarla görünür.

const RIPPLES = 4; // halka havuzu: yeni halka en eskisinin yerine geçer
const RIPPLE_MS = 1100; // bir halkanın kenardan dışa yayılıp sönme süresi

// Renkler kimlikten (sesver.css): pembe-turuncu ana vurgu; koyu kahve ve bal tonu ayırt etmek için.
const ORBS = {
  belgesel: { a: '#ffb15c', b: '#4a2a1c', ring: '#c2621c' },
  heyecanli: { a: '#ffb3c6', b: '#ff5c86', ring: '#ff5c86' },
  masalci: { a: '#fff0c9', b: '#f0902f', ring: '#e07b18' }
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
      </defs>
      <circle className="sv-yb__halo" r="104" />
      {/* Yayılan halkalar: dinlenmede görünmez; her hece vuruşunda biri küre kenarından dışa açılıp söner. */}
      <g className="sv-yb__ripples" fill="none" stroke={c.ring}>
        {Array.from({ length: RIPPLES }, (_, i) => (
          <circle key={i} className="sv-yb__ripple" r="72" />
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
  const next = useRef(0);

  const onFrame = useCallback(
    (f) => {
      const cast = castRef.current;
      if (!cast) return;
      cast.querySelectorAll('[data-avatar]').forEach((b) => {
        const prog = b.querySelector('.sv-yb__prog');
        if (!f || reduce || f.still || b.dataset.avatar !== f.id) {
          if (b.style.getPropertyValue('--lvl')) {
            b.style.removeProperty('--lvl');
            prog?.style.removeProperty('transform');
            b.querySelectorAll('.sv-yb__ripple').forEach((r) => r.getAnimations().forEach((a) => a.cancel()));
          }
          return;
        }
        b.style.setProperty('--lvl', f.level.toFixed(3));
        if (prog) prog.style.transform = `rotate(${(f.progress * 360).toFixed(1)}deg)`;
        if (f.beat) {
          const rings = b.querySelectorAll('.sv-yb__ripple');
          const ring = rings[next.current % rings.length];
          next.current += 1;
          if (ring?.animate) {
            // Güçlü hece daha geniş açılır. Yalnız transform + opacity (Web Animations API).
            const reach = (1.22 + f.level * 0.22).toFixed(3);
            ring.getAnimations().forEach((a) => a.cancel());
            ring.animate(
              [
                { transform: 'scale(1)', opacity: 0.75 },
                { transform: `scale(${reach})`, opacity: 0 }
              ],
              { duration: RIPPLE_MS, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }
            );
          }
        }
      });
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
