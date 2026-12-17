#!/usr/bin/env python3
# Ana sayfa önce/sonra görsel QA (başsız Chrome + CDP).
# kullanım: python3 qa.py <url> <390|1280> <çıktı-öneki> [--reduce] [--wait 10] [--scroll] [--etkilesim]
# Çıktı: <önek>.png (tam sayfa), <önek>.json (konsol hataları, ölçümler)
import json, subprocess, sys, time, urllib.request, os, base64, argparse

ap = argparse.ArgumentParser()
ap.add_argument('url'); ap.add_argument('width', type=int); ap.add_argument('out')
ap.add_argument('--reduce', action='store_true'); ap.add_argument('--wait', type=float, default=10)
ap.add_argument('--scroll', action='store_true'); ap.add_argument('--etkilesim', action='store_true')
ap.add_argument('--port', type=int, default=9491)
a = ap.parse_args()
PHONE = a.width < 700
W, H, DPR = (a.width, 844, 2) if PHONE else (a.width, 800, 1)
CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
prof = f'/Users/hamaratbey/.hermes/profiles/webdev/cache/scratch/hiz/qaprof-{a.port}'
proc = subprocess.Popen([CH, '--headless=new', '--hide-scrollbars', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal',
                         f'--remote-debugging-port={a.port}', f'--user-data-dir={prof}', '--autoplay-policy=no-user-gesture-required', 'about:blank'],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
res = {'url': a.url, 'width': a.width, 'reduce': a.reduce, 'logs': []}
try:
    for _ in range(80):
        try:
            tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{a.port}/json')); break
        except Exception:
            time.sleep(0.25)
    import websocket
    ws = websocket.create_connection([t for t in tabs if t['type'] == 'page'][0]['webSocketDebuggerUrl'], timeout=180)
    mid = [0]
    def pump(m):
        if m.get('method') == 'Runtime.exceptionThrown':
            res['logs'].append('EXC ' + m['params']['exceptionDetails'].get('exception', {}).get('description', '')[:200])
        if m.get('method') == 'Runtime.consoleAPICalled' and m['params']['type'] in ('error', 'warning'):
            res['logs'].append(m['params']['type'].upper() + ' ' + ' '.join(str(x.get('value', x.get('description', '')))[:200] for x in m['params']['args']))
        if m.get('method') == 'Network.responseReceived' and m['params']['response']['status'] >= 400:
            res['logs'].append(f"HTTP{m['params']['response']['status']} " + m['params']['response']['url'][-90:])
        if m.get('method') == 'Network.requestWillBeSent':
            res.setdefault('istekler', []).append(m['params']['request']['url'].split('/')[-1][:60])
    def cdp(method, **params):
        mid[0] += 1; ws.send(json.dumps({'id': mid[0], 'method': method, 'params': params}))
        while True:
            m = json.loads(ws.recv()); pump(m)
            if m.get('id') == mid[0]:
                return m.get('result', m.get('error'))
    def ev(e):
        r = cdp('Runtime.evaluate', expression=e, returnByValue=True, awaitPromise=True) or {}
        return r.get('result', {}).get('value')
    def sleep(s):
        end = time.time() + s
        while time.time() < end:
            ev('1'); time.sleep(0.2)
    cdp('Emulation.setDeviceMetricsOverride', width=W, height=H, deviceScaleFactor=DPR, mobile=PHONE)
    if PHONE:
        cdp('Emulation.setTouchEmulationEnabled', enabled=True, maxTouchPoints=5)
    if a.reduce:
        cdp('Emulation.setEmulatedMedia', features=[{'name': 'prefers-reduced-motion', 'value': 'reduce'}])
    cdp('Page.enable'); cdp('Runtime.enable'); cdp('Network.enable')
    cdp('Page.bringToFront'); cdp('Emulation.setFocusEmulationEnabled', enabled=True)
    cdp('Page.navigate', url=a.url)
    sleep(a.wait)
    if a.scroll:
        hgt = ev('document.documentElement.scrollHeight')
        y = 0
        while y < hgt:
            y += H // 2; ev(f'window.scrollTo(0,{y})'); sleep(0.35)
        ev('window.scrollTo(0,0)'); sleep(4)
    res['olcum'] = ev("""(() => {
      const q = s => document.querySelector(s);
      const box = el => { if (!el) return null; const r = el.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height].map(v => Math.round(v)); };
      return { scrollH: document.documentElement.scrollHeight, kart: box(q('.breath__lanyard .lanyard__card')),
               kar: box(q('.pixel-snow-container')), kure: box(q('.series__ball')),
               kureTuval: !!q('.crystal-ball canvas'), karTuval: document.querySelectorAll('.pixel-snow-canvas').length,
               h1: q('h1')?.textContent, canonical: q('link[rel=canonical]')?.href };
    })()""")
    if a.etkilesim:
        et = {}
        # 1) Kart sürükleme: kartın ortasından tut, 120 px sola ve 60 px aşağı çek, bırak; kart konumunu izle.
        k = ev("(() => { const r = document.querySelector('.breath__lanyard .lanyard__card').getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; })()")
        x0, y0 = k
        cdp('Input.dispatchMouseEvent', type='mousePressed', x=x0, y=y0, button='left', clickCount=1)
        for i in range(1, 13):
            cdp('Input.dispatchMouseEvent', type='mouseMoved', x=x0 - 10 * i, y=y0 + 5 * i, button='left', buttons=1); time.sleep(0.03)
        sleep(0.5)
        et['surukle_tutarken'] = ev("(() => { const r = document.querySelector('.breath__lanyard .lanyard__card').getBoundingClientRect(); return [Math.round(r.left + r.width/2), Math.round(r.top + r.height/2)]; })()")
        cdp('Input.dispatchMouseEvent', type='mouseReleased', x=x0 - 120, y=y0 + 60, button='left', clickCount=1)
        sleep(0.4)
        et['birakinca_0_4sn'] = ev("(() => { const r = document.querySelector('.breath__lanyard .lanyard__card').getBoundingClientRect(); return [Math.round(r.left + r.width/2), Math.round(r.top + r.height/2)]; })()")
        sleep(8)
        et['birakinca_8sn'] = ev("(() => { const r = document.querySelector('.breath__lanyard .lanyard__card').getBoundingClientRect(); return [Math.round(r.left + r.width/2), Math.round(r.top + r.height/2)]; })()")
        et['kart_baslangic'] = [round(x0), round(y0)]
        # 2) Kar: işaretçiyi hero üstünde gezdir (kar itilir), hata olmamalı.
        for i in range(20):
            cdp('Input.dispatchMouseEvent', type='mouseMoved', x=40 + i * (W - 80) / 20, y=H * 0.6); time.sleep(0.03)
        # 3) Ses düğmesi: küreye kaydır, tıkla, aria-pressed ve ses durumu.
        ev("document.querySelector('.series__ball').scrollIntoView({block:'center', behavior:'instant'})"); sleep(1.5)
        b = ev("(() => { const r = document.querySelector('.crystal-ball-btn').getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; })()")
        et['kure_tuval_gorununce'] = ev("!!document.querySelector('.crystal-ball canvas')")
        cdp('Input.dispatchMouseEvent', type='mousePressed', x=b[0], y=b[1], button='left', clickCount=1)
        cdp('Input.dispatchMouseEvent', type='mouseReleased', x=b[0], y=b[1], button='left', clickCount=1)
        sleep(2)
        et['ses_aria_pressed'] = ev("document.querySelector('.crystal-ball-btn').getAttribute('aria-pressed')")
        et['ses_sinif'] = ev("document.querySelector('.crystal-ball-btn').className")
        res['etkilesim'] = et
    shot = cdp('Page.captureScreenshot', format='png', captureBeyondViewport=True,
               clip={'x': 0, 'y': 0, 'width': W, 'height': res['olcum']['scrollH'], 'scale': 1})
    open(a.out + '.png', 'wb').write(base64.b64decode(shot['data']))
    vp = cdp('Page.captureScreenshot', format='png')
    open(a.out + '-ilk-ekran.png', 'wb').write(base64.b64decode(vp['data']))
finally:
    json.dump(res, open(a.out + '.json', 'w'), ensure_ascii=False, indent=1)
    proc.terminate()
print(json.dumps({k: v for k, v in res.items() if k != 'istekler'}, ensure_ascii=False))
