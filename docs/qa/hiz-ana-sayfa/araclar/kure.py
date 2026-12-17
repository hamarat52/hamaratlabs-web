#!/usr/bin/env python3
# Küre görünürlük denetimi: sayfayı aç, bekle, küreyi görünür alana kaydır, tuval durumunu ölç, ilk ekran görüntüsü al.
# kullanım: python3 kure.py <url> <genişlik> <çıktı-öneki> [port]
import json, subprocess, sys, time, urllib.request, base64
import websocket
url, width, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
port = int(sys.argv[4]) if len(sys.argv) > 4 else 9499
PHONE = width < 700
W, H, DPR = (width, 844, 2) if PHONE else (width, 800, 1)
CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
proc = subprocess.Popen([CH, '--headless=new', '--hide-scrollbars', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=metal',
                         f'--remote-debugging-port={port}', f'--user-data-dir=/Users/hamaratbey/.hermes/profiles/webdev/cache/scratch/hiz/qaprof-{port}', 'about:blank'],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    for _ in range(80):
        try:
            tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json')); break
        except Exception:
            time.sleep(0.25)
    ws = websocket.create_connection([t for t in tabs if t['type'] == 'page'][0]['webSocketDebuggerUrl'], timeout=120)
    mid = [0]; logs = []
    def cdp(method, **params):
        mid[0] += 1; ws.send(json.dumps({'id': mid[0], 'method': method, 'params': params}))
        while True:
            m = json.loads(ws.recv())
            if m.get('method') in ('Runtime.exceptionThrown',) or (m.get('method') == 'Runtime.consoleAPICalled' and m['params']['type'] in ('error', 'warning')):
                logs.append(json.dumps(m['params'])[:200])
            if m.get('id') == mid[0]:
                return m.get('result', m.get('error'))
    ev = lambda e: (cdp('Runtime.evaluate', expression=e, returnByValue=True, awaitPromise=True) or {}).get('result', {}).get('value')
    cdp('Emulation.setDeviceMetricsOverride', width=W, height=H, deviceScaleFactor=DPR, mobile=PHONE)
    cdp('Page.enable'); cdp('Runtime.enable')
    cdp('Page.bringToFront'); cdp('Emulation.setFocusEmulationEnabled', enabled=True)
    cdp('Page.navigate', url=url)
    time.sleep(8)
    olc = "(() => { const c = document.querySelector('.crystal-ball canvas'); const h = document.querySelector('.crystal-ball'); const r = h.getBoundingClientRect(); return { tuval: c ? [c.width, c.height] : null, kutu: [r.width, r.height], fallback: h.classList.contains('crystal-ball--fallback') }; })()"
    once = ev(olc)
    ev("document.querySelector('.series__ball').scrollIntoView({block:'center', behavior:'instant'})")
    for _ in range(10):
        ev('1'); time.sleep(0.2)
    sonra = ev(olc)
    shot = cdp('Page.captureScreenshot', format='png')
    open(out + '.png', 'wb').write(base64.b64decode(shot['data']))
    print(json.dumps({'url': url, 'width': width, 'kaydirmadan_once': once, 'kaydirinca': sonra, 'logs': logs}))
finally:
    proc.terminate()
