"""Başsız Chrome + CDP ile SesVer marka v2 taslaklarının ölçümü ve kareleri.
(sesver-hero-v1/araclar/olc.py'den uyarlandı: [data-indir] düğmesi, tam sayfa kare, font istekleri.)

Kullanım:
  python3 olc.py <url> <genislik> <adimlar-json> [rapor.json]

genislik 390 -> 390x844, dokunmatik, iPhone UA (indirme düğmesi "Ücretsiz indir");
diğer -> <genislik>x900, masaüstü Mac UA ("Mac için indir"). YUKSEKLIK ortam değişkeni yüksekliği ezer.
adimlar: [["bekle", sn], ["olc", "ad"], ["kare", "yol.png"], ["tam", "yol.png"], ["bas", indeks],
          ["tus", indeks, "Enter"|" "], ["js", "ifade"], ["hareket", "reduce"]]
Chrome yolu CHROME ortam değişkeninden (yoksa macOS varsayılanı). Profil TMPDIR altında geçici klasör.
"""
import base64
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.request

import websocket

CHROME = os.environ.get('CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
IPHONE_UA = ('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 '
             '(KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
MAC_UA = ('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 '
          '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36')

# Görünür kelime sayımı: görünüm alanıyla kesişen, görünür (opaklık > 0.05) metin düğümleri.
# select yalnız seçili seçeneğin metniyle sayılır. Kahraman bölümü (.sv-hero / [data-hero]) ayrıca sayılır.
OLC_JS = r"""
(() => {
  const vw = innerWidth, vh = innerHeight;
  const isWord = (x) => /[\p{L}\p{N}]/u.test(x);
  const all = [], hero = [], nav = [];
  document.querySelectorAll('[data-tek-kelime]').forEach((e) => { delete e.dataset.sayildi; });
  const op = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const n = tw.currentNode; const txt = n.textContent.trim(); if (!txt) continue;
    const el = n.parentElement; if (!el || el.closest('select, script, style, noscript')) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (op(el) < 0.05) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    const vis = [...r.getClientRects()].some((b) => b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < vh && b.right > 0 && b.left < vw);
    if (!vis) continue;
    let w = txt.split(/\s+/).filter(isWord);
    // [data-tek-kelime]: harfleri ayrı span'lere bölünmüş imza (wordmark) tek kelime sayılır.
    const tek = el.closest('[data-tek-kelime]');
    if (tek) { if (tek.dataset.sayildi === '1') continue; tek.dataset.sayildi = '1'; w = [tek.textContent.trim()]; }
    all.push(...w);
    if (el.closest('.sv-hero, [data-hero]')) hero.push(...w);
    if (el.closest('.sv-nav')) nav.push(...w);
  }
  document.querySelectorAll('select').forEach((s) => {
    const b = s.getBoundingClientRect();
    // Görünmez select (ör. simge üstüne bindirilmiş, opaklık 0) yazı göstermez; sayılmaz.
    if (b.bottom > 0 && b.top < vh && b.width > 0 && op(s) > 0.05) { const w = s.selectedOptions[0]?.textContent.trim().split(/\s+/).filter(isWord) || []; all.push(...w); nav.push(...w); }
  });
  const rect = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
  const inView = (b) => b && b.w > 0 && b.y >= 0 && b.y + b.h <= vh && b.x >= 0 && b.x + b.w <= vw;
  const h1 = document.querySelector('h1');
  const cta = document.querySelector('[data-hero] [data-indir], [data-indir]');
  const av = [...document.querySelectorAll('[data-avatar]')].map((b) => ({ id: b.dataset.avatar, ad: b.getAttribute('aria-label'), basili: b.getAttribute('aria-pressed'), kutu: rect(b), gorunur: inView(rect(b)) }));
  const kok = document.querySelector('[data-hero]');
  return {
    kelime: all.length, kelime_hero: hero.length, kelime_nav: nav.length, kelimeler: all.join(' '),
    h1: h1 ? h1.textContent.trim() : null, h1_gorunur: inView(rect(h1)), title: document.title,
    cta: cta ? { metin: cta.textContent.trim(), href: cta.getAttribute('href'), os: cta.dataset.os, gorunur: inView(rect(cta)), kutu: rect(cta) } : null,
    avatarlar: av, konusan: kok ? kok.dataset.konusan || '' : null,
    scrollWidth: document.documentElement.scrollWidth, innerWidth: vw, scrollHeight: document.documentElement.scrollHeight
  };
})()
"""


def main():
    url, width, steps = sys.argv[1], int(sys.argv[2]), json.loads(sys.argv[3])
    out = sys.argv[4] if len(sys.argv) > 4 else None
    phone = width < 700
    port = 9600 + os.getpid() % 300
    prof = tempfile.mkdtemp(prefix='svh-chrome-')
    proc = subprocess.Popen([CHROME, '--headless=new', '--hide-scrollbars', '--mute-audio', f'--remote-debugging-port={port}',
                             f'--user-data-dir={prof}', '--no-first-run', 'about:blank'],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    rapor = {'url': url, 'genislik': width, 'olcumler': {}, 'istekler': [], 'konsol': []}
    try:
        tabs = None
        for _ in range(80):
            try:
                tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json'))
                break
            except Exception:
                time.sleep(0.25)
        ws = websocket.create_connection([t for t in tabs if t['type'] == 'page'][0]['webSocketDebuggerUrl'], timeout=60)
        mid = [0]

        def olay(r):
            m, p = r.get('method'), r.get('params', {})
            if m == 'Network.requestWillBeSent':
                rapor['istekler'].append({'t': round(time.time() - t0, 2), 'url': p['request']['url']})
            elif m == 'Runtime.exceptionThrown':
                rapor['konsol'].append({'tur': 'exception', 'metin': p['exceptionDetails'].get('text', '') + ' ' + str(p['exceptionDetails'].get('exception', {}).get('description', ''))[:300]})
            elif m == 'Runtime.consoleAPICalled' and p.get('type') in ('error', 'warning', 'assert'):
                rapor['konsol'].append({'tur': p['type'], 'metin': ' '.join(str(a.get('value', a.get('description', ''))) for a in p.get('args', []))[:300]})
            elif m == 'Log.entryAdded' and p['entry'].get('level') in ('error', 'warning'):
                rapor['konsol'].append({'tur': 'log-' + p['entry']['level'], 'metin': p['entry'].get('text', '')[:300] + ' ' + p['entry'].get('url', '')})

        def cdp(method, **params):
            mid[0] += 1
            ws.send(json.dumps({'id': mid[0], 'method': method, 'params': params}))
            while True:
                r = json.loads(ws.recv())
                if r.get('id') == mid[0]:
                    return r.get('result', r.get('error'))
                olay(r)

        def pompala(sn):
            son = time.time() + sn
            ws.settimeout(0.1)
            while time.time() < son:
                try:
                    olay(json.loads(ws.recv()))
                except websocket.WebSocketTimeoutException:
                    pass
            ws.settimeout(60)

        def ev(expr):
            r = cdp('Runtime.evaluate', expression=expr, returnByValue=True, awaitPromise=True)
            return r.get('result', {}).get('value')

        t0 = time.time()
        for d in ('Network.enable', 'Runtime.enable', 'Log.enable', 'Page.enable'):
            cdp(d)
        yuk = int(os.environ.get('YUKSEKLIK') or (844 if phone else 900))
        cdp('Emulation.setDeviceMetricsOverride', width=width, height=yuk, deviceScaleFactor=2 if phone else 1, mobile=phone)
        cdp('Emulation.setUserAgentOverride', userAgent=IPHONE_UA if phone else MAC_UA, platform='iPhone' if phone else 'MacIntel')
        if phone:
            cdp('Emulation.setTouchEmulationEnabled', enabled=True, maxTouchPoints=5)
        # HAREKET=reduce: sayfa açılmadan önce prefers-reduced-motion (gerçek kullanıcı ayarı gibi).
        if os.environ.get('HAREKET'):
            cdp('Emulation.setEmulatedMedia', features=[{'name': 'prefers-reduced-motion', 'value': os.environ['HAREKET']}])
        # Önceki koşudan kalan dil seçimi olmasın.
        cdp('Page.navigate', url=url)
        pompala(3.0)

        def merkez(i):
            return ev(f"(() => {{ const b = document.querySelectorAll('[data-avatar]')[{i}].getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }})()")

        for st in steps:
            k = st[0]
            if k == 'bekle':
                pompala(float(st[1]))
            elif k == 'olc':
                rapor['olcumler'][st[1]] = ev(OLC_JS)
            elif k == 'kare':
                s = cdp('Page.captureScreenshot', format='png')
                os.makedirs(os.path.dirname(os.path.abspath(st[1])), exist_ok=True)
                with open(st[1], 'wb') as f:
                    f.write(base64.b64decode(s['data']))
                rapor.setdefault('kareler', []).append(st[1])
            elif k == 'tam':
                boy = ev('Math.ceil(document.documentElement.scrollHeight)')
                cdp('Emulation.setDeviceMetricsOverride', width=width, height=boy, deviceScaleFactor=2 if phone else 1, mobile=phone)
                pompala(0.8)
                s = cdp('Page.captureScreenshot', format='png')
                os.makedirs(os.path.dirname(os.path.abspath(st[1])), exist_ok=True)
                with open(st[1], 'wb') as f:
                    f.write(base64.b64decode(s['data']))
                cdp('Emulation.setDeviceMetricsOverride', width=width, height=yuk, deviceScaleFactor=2 if phone else 1, mobile=phone)
                rapor.setdefault('kareler', []).append(st[1])
            elif k == 'bas':
                x, y = merkez(st[1])
                if phone:
                    cdp('Input.dispatchTouchEvent', type='touchStart', touchPoints=[{'x': x, 'y': y}])
                    cdp('Input.dispatchTouchEvent', type='touchEnd', touchPoints=[])
                else:
                    cdp('Input.dispatchMouseEvent', type='mouseMoved', x=x, y=y)
                    cdp('Input.dispatchMouseEvent', type='mousePressed', x=x, y=y, button='left', clickCount=1)
                    cdp('Input.dispatchMouseEvent', type='mouseReleased', x=x, y=y, button='left', clickCount=1)
                rapor.setdefault('olaylar', []).append({'t': round(time.time() - t0, 2), 'bas': st[1]})
            elif k == 'tus':
                ev(f"document.querySelectorAll('[data-avatar]')[{st[1]}].focus()")
                key = st[2]
                txt = '\r' if key == 'Enter' else ' '
                code = 'Enter' if key == 'Enter' else 'Space'
                vk = 13 if key == 'Enter' else 32
                for typ in ('keyDown', 'keyUp'):
                    mid[0] += 1
                    params = {'type': typ, 'key': key, 'code': code, 'windowsVirtualKeyCode': vk}
                    if typ == 'keyDown':
                        params['text'] = txt
                    ws.send(json.dumps({'id': mid[0], 'method': 'Input.dispatchKeyEvent', 'params': params}))
                    pompala(0.15)
                rapor.setdefault('olaylar', []).append({'t': round(time.time() - t0, 2), 'tus': [st[1], key]})
            elif k == 'js':
                rapor.setdefault('js', []).append({'ifade': st[1][:80], 'sonuc': ev(st[1])})
            elif k == 'jsdosya':
                with open(st[1]) as jf:
                    rapor.setdefault('js', []).append({'ifade': st[1], 'sonuc': ev(jf.read())})
            elif k == 'hareket':
                cdp('Emulation.setEmulatedMedia', features=[{'name': 'prefers-reduced-motion', 'value': st[1]}])
        origin = url.split('/', 3)[:3]
        origin = '/'.join(origin)
        rapor['mp3'] = [r for r in rapor['istekler'] if '.mp3' in r['url']]
        rapor['font'] = sorted({r['url'].rsplit('/', 1)[-1] for r in rapor['istekler'] if '.woff2' in r['url']})
        rapor['dis_istek'] = [r['url'] for r in rapor['istekler'] if not r['url'].startswith(origin) and not r['url'].startswith('data:') and not r['url'].startswith('blob:')]
        rapor['istek_sayisi'] = len(rapor['istekler'])
        del rapor['istekler']
    finally:
        proc.terminate()
        proc.wait(timeout=10)
    s = json.dumps(rapor, ensure_ascii=False, indent=1)
    if out:
        with open(out, 'w') as f:
            f.write(s)
    print(s)


if __name__ == '__main__':
    main()
