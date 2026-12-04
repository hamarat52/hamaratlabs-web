import { useCallback, useRef } from 'react';
import { useI18n } from '../i18n';
import { HERO_AVATARS } from '../heroAvatars';
import { useAvatarVoice } from './useAvatarVoice';
import './yon-a.css';

// Taslak A · "Karakterler": üç sevimli, kodla çizilmiş karakter (gerçek kişi değil). Dokununca ağzı sesin
// seviyesiyle açılıp kapanır, gövdesi sesle esner, okuduğu cümle konuşma balonunda belirir.
// Seviye CSS değişkeni --lvl ile (0..1) yalnız konuşan karakterin düğmesine yazılır; tüm hareket transform/opacity.

function Belgesel() {
  return (
    <svg className="sv-ya__svg" viewBox="0 0 200 240" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sv-ya-belgesel" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#6a4430" />
          <stop offset="1" stopColor="#2a1c15" />
        </linearGradient>
      </defs>
      <ellipse className="sv-ya__shadow" cx="100" cy="233" rx="56" ry="6" />
      <g className="sv-ya__body">
        <rect x="42" y="20" width="116" height="213" rx="58" fill="url(#sv-ya-belgesel)" />
        <ellipse cx="76" cy="52" rx="20" ry="10" fill="#fff" opacity="0.1" />
        <path d="M54 196c28 12 64 12 92 0v16c-28 12-64 12-92 0z" fill="#ff8f1f" />
        <path d="M120 206l10 24h-14l-6-20z" fill="#e5770f" />
        <g className="sv-ya__eyes">
          <circle cx="76" cy="98" r="18" fill="#fffdf9" stroke="#ffb15c" strokeWidth="5" />
          <circle cx="124" cy="98" r="18" fill="#fffdf9" stroke="#ffb15c" strokeWidth="5" />
          <path d="M94 97h12" stroke="#ffb15c" strokeWidth="5" strokeLinecap="round" />
          <circle cx="78" cy="100" r="6.5" fill="#231a14" />
          <circle cx="126" cy="100" r="6.5" fill="#231a14" />
        </g>
        <ellipse cx="62" cy="134" rx="9" ry="5.5" fill="#ff5c86" opacity="0.35" />
        <ellipse cx="138" cy="134" rx="9" ry="5.5" fill="#ff5c86" opacity="0.35" />
        <g className="sv-ya__mouth">
          <ellipse cx="100" cy="146" rx="16" ry="11" fill="#170d08" />
          <ellipse cx="100" cy="152" rx="9" ry="4" fill="#ff7a8f" />
        </g>
      </g>
    </svg>
  );
}

function Heyecanli() {
  return (
    <svg className="sv-ya__svg" viewBox="0 0 200 240" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sv-ya-heyecanli" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5c86" />
          <stop offset="1" stopColor="#ff8f1f" />
        </linearGradient>
      </defs>
      <ellipse className="sv-ya__shadow" cx="100" cy="233" rx="62" ry="6" />
      <g className="sv-ya__spark" stroke="#ff8f1f" strokeWidth="5" strokeLinecap="round">
        <path d="M168 62l12-12M176 84l16-3M158 46l4-15" />
        <path d="M32 62L20 50M24 84L8 81M42 46l-4-15" />
      </g>
      <g className="sv-ya__body">
        <ellipse cx="100" cy="148" rx="84" ry="85" fill="url(#sv-ya-heyecanli)" />
        <ellipse cx="70" cy="90" rx="22" ry="11" fill="#fff" opacity="0.22" />
        <g className="sv-ya__eyes">
          <path d="M56 98q16-14 32-4M112 94q16-10 32 4" stroke="#231a14" strokeWidth="6" strokeLinecap="round" fill="none" />
          <ellipse cx="72" cy="126" rx="15" ry="18" fill="#fffdf9" />
          <ellipse cx="128" cy="126" rx="15" ry="18" fill="#fffdf9" />
          <circle cx="75" cy="130" r="7.5" fill="#231a14" />
          <circle cx="131" cy="130" r="7.5" fill="#231a14" />
          <circle cx="77.5" cy="127" r="2.2" fill="#fff" />
          <circle cx="133.5" cy="127" r="2.2" fill="#fff" />
        </g>
        <g className="sv-ya__mouth">
          <ellipse cx="100" cy="176" rx="24" ry="16" fill="#3a0f1c" />
          <ellipse cx="100" cy="185" rx="13" ry="6" fill="#ff9aa8" />
        </g>
      </g>
    </svg>
  );
}

function Masalci() {
  return (
    <svg className="sv-ya__svg" viewBox="0 0 200 240" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sv-ya-masalci" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd59a" />
          <stop offset="1" stopColor="#f0902f" />
        </linearGradient>
      </defs>
      <ellipse className="sv-ya__shadow" cx="100" cy="233" rx="70" ry="6" />
      <g className="sv-ya__body">
        <path d="M26 233C26 124 58 52 100 52s74 72 74 181z" fill="url(#sv-ya-masalci)" />
        {/* Yanlarda ve tepede ak saç tutamları */}
        <g fill="#fffdf9">
          <ellipse cx="38" cy="134" rx="13" ry="20" />
          <ellipse cx="162" cy="134" rx="13" ry="20" />
          <path d="M86 58c2-14 26-14 28 0-8-4-20-4-28 0z" />
        </g>
        <g className="sv-ya__eyes">
          <ellipse cx="74" cy="108" rx="16" ry="7" fill="#fffdf9" />
          <ellipse cx="126" cy="108" rx="16" ry="7" fill="#fffdf9" />
          <path d="M62 126q12 10 24 0M114 126q12 10 24 0" stroke="#231a14" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
        <ellipse cx="100" cy="144" rx="10" ry="8" fill="#e0782a" />
        <g className="sv-ya__mouth">
          <ellipse cx="100" cy="172" rx="14" ry="10" fill="#3a1a0c" />
        </g>
        <path d="M100 154c-12-9-34-5-42 10 13-3 27 3 42-3 15 6 29 0 42 3-8-15-30-19-42-10z" fill="#fffdf9" />
      </g>
    </svg>
  );
}

const FIGURES = { belgesel: Belgesel, heyecanli: Heyecanli, masalci: Masalci };

export default function HeroA({ cta, reduce }) {
  const { t } = useI18n();
  const castRef = useRef(null);

  const onFrame = useCallback(
    (f) => {
      castRef.current?.querySelectorAll('[data-avatar]').forEach((b) => {
        if (f && !reduce && !f.still && b.dataset.avatar === f.id) b.style.setProperty('--lvl', f.level.toFixed(3));
        else b.style.removeProperty('--lvl');
      });
    },
    [reduce]
  );
  const { activeId, playingId, toggle } = useAvatarVoice(onFrame);
  const index = HERO_AVATARS.findIndex((a) => a.id === activeId);
  const active = HERO_AVATARS[index];

  return (
    <section id="ust" className={`sv-ya${activeId ? ' is-talking' : ''}`} data-hero="a" data-konusan={playingId || ''}>
      <div className="sv-ya__copy">
        <h1 className="sv-ya__title">
          {t('Yazdığın,')}
          <br />
          <span className="sv-grad">{t('sese dönüşsün.')}</span>
        </h1>
      </div>

      <div className="sv-ya__stage">
        <div className={`sv-ya__bubble${active ? ' is-on' : ''}`} style={{ '--i': index < 0 ? 1 : index }}>
          {active ? (
            // Kayıtta okunan metnin birebir aynısı; ses Türkçe olduğu için her arayüz dilinde Türkçe kalır.
            <p key={active.id} className="sv-ya__say" lang="tr" dir="ltr">
              {active.text}
            </p>
          ) : (
            <span className="sv-ya__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
          <span className="sv-ya__tail" aria-hidden="true" />
        </div>

        <div ref={castRef} className="sv-ya__cast" role="group" aria-label={t('Ses seç')}>
          {HERO_AVATARS.map((a) => {
            const Figure = FIGURES[a.id];
            return (
              <button
                key={a.id}
                type="button"
                className={`sv-ya__who sv-ya__who--${a.id}`}
                data-avatar={a.id}
                aria-pressed={activeId === a.id}
                aria-label={t('{ad} sesini dinle', { ad: t(a.name) })}
                onClick={() => toggle(a)}
              >
                {Figure ? <Figure /> : null}
                <span className="sv-ya__name">{t(a.name)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="sv-ya__actions">
        {cta}
        <p className="sv-ya__meta">{t('macOS · Windows · ücretsiz ve açık kaynak (MIT)')}</p>
      </div>
    </section>
  );
}
