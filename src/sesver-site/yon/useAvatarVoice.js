import { useCallback, useEffect, useRef, useState } from 'react';
import { asset } from '../../base';

// Kare başına verilen frekans bandı sayısı (B halkası ve C kart dalgası bunlardan örnekler).
export const BANDS = 22;

// İlk ekran avatarlarının ses denetimi (üç taslak yön ortak kullanır).
//  - Tek <audio> (DOM dışı). Açılışta hiç oluşturulmaz; ilk tıklamada kurulur ve src ancak o an verilir:
//    tıklanmadan tek bayt ses inmez. Avatar değişince aynı öğenin src'si değişir, öncekinin indirmesi kesilir.
//  - Aynı anda tek avatar konuşur: konuşana yeniden basınca susar, başkasına basınca öncekisi susar.
//    Sayfadaki başka bir ses/video başlarsa avatar susar; avatar başlarken sayfadaki ses/videolar durur.
//  - Seviye ölçümü WebAudio ile; AudioContext yalnız ilk tıklamada açılır. Açılamazsa (eski tarayıcı)
//    ses yine çalar, hareket zamana bağlı yumuşak bir yedek eğriyle sürer.
//  - Kare döngüsü (rAF) yalnız ses gerçekten çalarken döner; durunca onFrame(null) ile görsel sıfırlanır.
//    Değerler React state'ine yazılmaz, onFrame doğrudan DOM'a (CSS değişkeni / transform) yazar.
export function useAvatarVoice(onFrame) {
  const [activeId, setActiveId] = useState(null);
  const [playingId, setPlayingId] = useState(null);
  const elRef = useRef(null);
  const anRef = useRef(null);
  const ctxRef = useRef(null);
  const activeRef = useRef(null);
  const frameRef = useRef(onFrame);

  useEffect(() => {
    frameRef.current = onFrame;
  });

  const stop = useCallback(() => {
    activeRef.current = null;
    elRef.current?.pause();
    setActiveId(null);
    setPlayingId(null);
  }, []);

  const ensure = useCallback(() => {
    if (elRef.current) return elRef.current;
    const el = new Audio();
    el.preload = 'none';
    el.addEventListener('playing', () => {
      setPlayingId(activeRef.current);
      // Sayfadaki öbür örnekler (ses demosu, klon, tanıtım videosu) aynı anda konuşmasın.
      document.querySelectorAll('audio, video').forEach((m) => m.pause());
    });
    el.addEventListener('pause', () => setPlayingId(null));
    el.addEventListener('waiting', () => setPlayingId(null));
    const done = () => {
      activeRef.current = null;
      setActiveId(null);
      setPlayingId(null);
    };
    el.addEventListener('ended', done);
    el.addEventListener('error', () => {
      if (el.error) done();
    });
    elRef.current = el;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        const an = ctx.createAnalyser();
        an.fftSize = 512;
        an.smoothingTimeConstant = 0.5;
        ctx.createMediaElementSource(el).connect(an);
        an.connect(ctx.destination);
        ctxRef.current = ctx;
        anRef.current = an;
      }
    } catch {
      anRef.current = null;
    }
    return el;
  }, []);

  const toggle = useCallback(
    (avatar) => {
      if (activeRef.current === avatar.id) {
        stop();
        return;
      }
      const el = ensure();
      ctxRef.current?.resume?.().catch(() => {});
      el.pause();
      el.src = asset(avatar.src);
      activeRef.current = avatar.id;
      setActiveId(avatar.id);
      setPlayingId(null);
      // Hızlı geçişte (başka avatar / yeniden basma) bekleyen play() reddedilir; bu beklenen bir durumdur.
      el.play().catch(() => {
        if (activeRef.current === avatar.id) stop();
      });
    },
    [ensure, stop]
  );

  // Sayfadaki başka bir medya başlarsa avatar susar.
  useEffect(() => {
    const onPlay = (e) => {
      if (e.target !== elRef.current && activeRef.current) stop();
    };
    document.addEventListener('play', onPlay, true);
    return () => document.removeEventListener('play', onPlay, true);
  }, [stop]);

  // Bileşen kalkarken ses susar, WebAudio kapanır.
  useEffect(
    () => () => {
      elRef.current?.pause();
      ctxRef.current?.close?.().catch(() => {});
    },
    []
  );

  useEffect(() => {
    if (!playingId) {
      frameRef.current?.(null);
      return undefined;
    }
    const el = elRef.current;
    const an = anRef.current;
    const td = an ? new Uint8Array(an.fftSize) : null;
    const fd = an ? new Uint8Array(an.frequencyBinCount) : null;
    // bands: konuşma bandının (yaklaşık 90 Hz - 2 kHz) BANDS kutusu; şekil = o anki spektrum,
    // yükseklik = ses seviyesi. Kayıtlar farklı yükseklikte olabilir; tepe izleyici (peak) ölçeği eşitler.
    const bands = new Float32Array(BANDS);
    // Hareket azaltma tercihi sayfa açıkken de değişebilir; her karede canlı okunur.
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let level = 0;
    let peak = 0.05;
    let raf = 0;
    const tick = () => {
      let raw;
      const t = el.currentTime;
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
        an.getByteFrequencyData(fd);
        // Bayt değerleri desibel ölçeğinde: karedeki en güçlü banttan 80 birim (yaklaşık 22 dB) aşağısı sıfır sayılır,
        // böylece halka/dalga düz bir taç değil, o anki sesin biçimini gösterir.
        let max = 1;
        for (let k = 0; k < BANDS; k += 1) max = Math.max(max, fd[1 + k]);
        for (let k = 0; k < BANDS; k += 1) bands[k] = Math.max(0, (fd[1 + k] - (max - 80)) / 80) ** 1.3;
      } else {
        raw = 0.3 + 0.5 * Math.abs(Math.sin(t * 9.1) * Math.cos(t * 3.7));
        for (let k = 0; k < BANDS; k += 1) bands[k] = 0.55 + 0.45 * Math.sin(k * 1.3 + t * 8);
      }
      // Hızlı yüksel, yavaş düş: ağız/gövde titremeden konuşma ritmini izler.
      level += (raw - level) * (raw > level ? 0.5 : 0.18);
      const duration = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
      frameRef.current?.({
        id: activeRef.current,
        level,
        bands,
        still: Boolean(still?.matches),
        time: t,
        duration,
        progress: duration ? Math.min(1, t / duration) : 0
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playingId]);

  return { activeId, playingId, toggle };
}

// Metni kelimelere böler; her kelimenin konuşmadaki yaklaşık başlangıç payı harf sayısıyla orantılıdır.
// (Kayıtların kelime zaman damgası yok; vurgu görseldir, sese yaklaşık eşlik eder.)
export function wordTimeline(text) {
  const words = text.split(' ');
  const total = words.reduce((n, w) => n + w.length + 1, 0);
  let acc = 0;
  return words.map((w) => {
    const start = acc / total;
    acc += w.length + 1;
    return { w, start };
  });
}
