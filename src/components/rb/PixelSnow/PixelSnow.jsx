'use client';

import { useEffect, useRef } from 'react';

import { VARIANTS, clamp, createSnowEngine } from './snowEngine';
import './PixelSnow.css';

// transferControlToOffscreen bir tuvalde yalnız bir kez çağrılabilir (efekt yeniden kurulursa yeni tuval gerekir).
const transferred = new WeakSet();

export default function PixelSnow({
  color = '#ffffff',
  variant = 'snowflake',
  density = 0.5,
  speed = 1,
  wind = 0.25,
  sway = 0.5,
  flakeSize = 1,
  pixelSize = 3,
  depth = 0.6,
  brightness = 1,
  glow = 0.8,
  twinkle = 0.35,
  accumulate = false,
  mouseInteraction = true,
  intro = true,
  fade = 0,
  opacity = 1,
  lightMode = false,
  paused = false,
  dpr,
  className = '',
  ...rest
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const wakeRef = useRef(null);
  const settings = {
    color: String(color),
    variant: Math.max(0, VARIANTS.indexOf(variant)),
    density: clamp(density, 0, 1),
    speed,
    wind: clamp(wind, -2, 2),
    sway: Math.max(0, sway),
    flakeSize: clamp(flakeSize, 0, 2),
    pixelSize: Math.round(clamp(pixelSize, 1, 12)),
    depth: clamp(depth, 0, 1),
    brightness: Math.max(0, brightness),
    glow: Math.max(0, glow),
    twinkle: clamp(twinkle, 0, 1),
    accumulate,
    mouseInteraction,
    intro,
    fade: clamp(fade, 0, 1),
    opacity: clamp(opacity, 0, 1),
    lightMode,
    paused,
    dpr
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let probe;
    const colorCache = new Map();
    const toRgb = value => {
      if (colorCache.has(value)) return colorCache.get(value);
      if (probe === undefined) probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      let rgb = [1, 1, 1];
      if (probe) {
        probe.clearRect(0, 0, 1, 1);
        probe.fillStyle = '#ffffff';
        probe.fillStyle = value;
        probe.fillRect(0, 0, 1, 1);
        const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
        rgb = [r / 255, g / 255, b / 255];
      }
      colorCache.set(value, rgb);
      return rgb;
    };
    // Motora giden ayarlar: renk burada (DOM'da) çözülür, worker'a yalnız sayılar gider.
    const payload = () => ({ ...settingsRef.current, rgb: toRgb(settingsRef.current.color) });

    let disposed = false;
    let worker = null;
    let engine = null;
    let extra = null;
    let visibleNow = null;
    let detach = null;

    const call = (type, ...args) => {
      if (worker) worker.postMessage({ type, args });
      else engine?.[type](...args);
    };

    const sync = () => {
      call('setHidden', document.hidden);
      call('resize', container.clientWidth, container.clientHeight, window.devicePixelRatio || 1);
      if (visibleNow !== null) call('setVisible', visibleNow);
    };

    // Ana iş parçacığında çiz (OffscreenCanvas/worker yoksa ya da worker'da WebGL2 açılamadıysa).
    // Denetimi worker'a devredilmiş tuvale bir daha bağlam alınamaz; o durumda yerine yeni bir tuval konur.
    const startMain = () => {
      let target = canvas;
      if (transferred.has(canvas)) {
        extra = document.createElement('canvas');
        extra.className = 'pixel-snow-canvas';
        extra.setAttribute('aria-hidden', 'true');
        canvas.style.display = 'none';
        container.appendChild(extra);
        target = extra;
      }
      engine = createSnowEngine(target, payload(), reduce);
    };

    const fallback = () => {
      if (disposed || !worker) return;
      worker.terminate();
      worker = null;
      startMain();
      sync();
    };

    const attach = () => {
      const onResize = () => call('resize', container.clientWidth, container.clientHeight, window.devicePixelRatio || 1);
      const onPointerMove = event => {
        const rect = container.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        call('pointerMove', x, y, x >= 0 && y >= 0 && x <= rect.width && y <= rect.height, performance.now());
      };
      const onPointerLeave = () => call('pointerLeave');
      const onVisibility = () => call('setHidden', document.hidden);
      const resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(container);
      const intersection = new IntersectionObserver(entries => {
        visibleNow = entries.some(entry => entry.isIntersecting);
        call('setVisible', visibleNow);
      });
      intersection.observe(container);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onPointerLeave);
      document.addEventListener('visibilitychange', onVisibility);
      wakeRef.current = () => call('update', payload());
      return () => {
        wakeRef.current = null;
        resizeObserver.disconnect();
        intersection.disconnect();
        window.removeEventListener('pointermove', onPointerMove);
        document.documentElement.removeEventListener('pointerleave', onPointerLeave);
        document.removeEventListener('visibilitychange', onVisibility);
      };
    };

    // Kurulum ilk boyamadan sonra, tarayıcı boşa çıkınca (en geç ~1,2 sn): kar intro ile belirdiği için
    // ilk karede görünür fark yok, yalnız biraz geç başlar. WebGL bağlamı ve çizim mümkünse worker'da
    // (OffscreenCanvas) kurulur; ana iş parçacığı bağlam kurulumunu ve kare çizimini hiç taşımaz.
    const begin = () => {
      if (disposed) return;
      if (!transferred.has(canvas) && typeof canvas.transferControlToOffscreen === 'function' && typeof Worker !== 'undefined') {
        try {
          const offscreen = canvas.transferControlToOffscreen();
          transferred.add(canvas);
          worker = new Worker(new URL('./snow.worker.js', import.meta.url), { type: 'module' });
          worker.onmessage = ({ data }) => {
            if (data?.type === 'fail') fallback();
          };
          worker.onerror = fallback;
          worker.postMessage({ type: 'init', canvas: offscreen, settings: payload(), reduce }, [offscreen]);
        } catch {
          worker?.terminate();
          worker = null;
        }
      }
      if (!worker) startMain();
      detach = attach();
      sync();
    };

    let idle = 0;
    let timer = 0;
    if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(begin, { timeout: 1200 });
    else timer = window.setTimeout(begin, 300);

    return () => {
      disposed = true;
      if (idle) window.cancelIdleCallback?.(idle);
      if (timer) window.clearTimeout(timer);
      detach?.();
      worker?.terminate();
      worker = null;
      engine?.destroy();
      engine = null;
      extra?.remove();
    };
  }, []);

  useEffect(() => {
    wakeRef.current?.();
  });

  return (
    <div ref={containerRef} className={`pixel-snow-container${className ? ` ${className}` : ''}`} {...rest}>
      <canvas ref={canvasRef} className="pixel-snow-canvas" aria-hidden="true" />
    </div>
  );
}
