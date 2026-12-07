"""Chromium UI/audio smoke test. Local only; optional: pip install playwright, playwright install chromium."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
import shutil
from threading import Thread
from playwright.sync_api import sync_playwright, Error as PlaywrightError

ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT))) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/mixer-console.html'
    print('Browser test URL:',url,flush=True)
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path=(shutil.which('chromium') or p.chromium.executable_path),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
        page=browser.new_page(viewport={'width':1500,'height':980},device_scale_factor=1)
        exceptions=[]; page.on('pageerror',lambda error: exceptions.append(str(error)))
        def inject(page):
            # Browser policy can block localhost and file: navigation in this environment.
            # Render the actual app JS/CSS in a browser-origin-independent page instead.
            page.set_content('<!doctype html><html lang="de"><head><meta charset="utf-8"></head><body data-page="visual-mixer"><liveeq-navbar></liveeq-navbar><main id="console-root" class="shell page"></main><liveeq-footer></liveeq-footer></body></html>')
            # about:blank often denies storage in secured test runners; a session-scoped
            # in-memory stand-in keeps UI testing meaningful without claiming persistence.
            page.evaluate("""() => { const map = new Map(); Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}}); }""")
            for name in ('style.css','console.css','themes.css'):
                page.add_style_tag(content=(ROOT/name).read_text())
            for name in ('theme.js','navbar.js','footer.js','console-engine.js','console-profiles.js','console-app.js'):
                page.add_script_tag(content=(ROOT/name).read_text())
            page.evaluate("document.dispatchEvent(new Event('DOMContentLoaded'))")
        def setrange(page,selector,value):
            page.locator(selector).first.evaluate('(el,v) => { el.value=v; el.dispatchEvent(new Event("input",{bubbles:true})); }',str(value))
        def surface_shot(page,name):
            page.locator('.vc-surface').screenshot(path=str(ROOT/'screenshots'/name),animations='disabled')
        inject(page)
        vc='window.LiveEQVisualConsole'
        # Zehn Pulte, X32 wählen
        assert page.locator('button[data-profile]').count()==10
        page.locator('button[data-profile="x32"]').click()
        assert page.locator('button[data-profile="x32"]').get_attribute('aria-pressed')=='true'
        assert 'SENDS ON FADER' in page.content()
        page.screenshot(path=str(ROOT/'screenshots'/'Mischpultauswahl.png'),full_page=True,animations='disabled')
        # Audio-Demo abspielen
        page.locator('button[data-action="demo"]').click()
        page.wait_for_function(f'{vc}?.mix.buffers.filter(Boolean).length === 8',timeout=12000)
        page.locator('button[data-action="play"]').click()
        page.wait_for_function(f'{vc}?.mix.playing === true',timeout=12000)
        assert page.evaluate(f'{vc}.mix.sources.length') == 8
        # X32: Sends on Fader + Bus wählen -> Fader regeln Monitor-Send
        page.locator('button[data-action="sof"]').click()
        page.locator('button[data-target="0"]').click()
        setrange(page,'[data-fader="6"]',85)
        assert page.evaluate(f'{vc}.mix.channels[6].mon[0]') == .85
        assert page.evaluate(f'{vc}.mix.channels[6].faderDb') == -8
        # Ebenen: FX-Return und DCA
        page.locator('button[data-bank="fx"]').click()
        assert page.locator('[data-fxreturn]').count()==2
        page.locator('button[data-bank="dca"]').click()
        assert page.locator('[data-dcafader]').count()==4
        # Profilwechsel behält die laufenden Quellen
        for pid in ('m32','wing','tf','cl','sq','qu','si','ui'):
            page.locator(f'button[data-profile="{pid}"]').click()
            assert page.evaluate(f'{vc}.mix.sources.length') == 8, pid
        # Allen & Heath: Mix-Taste
        page.locator('button[data-profile="sq"]').click()
        page.locator('button[data-target="1"]').click()
        assert page.locator('.vc-surface.mode-sends').count()==1
        # Yamaha: ON-Taste statt Mute
        page.locator('button[data-profile="tf"]').click()
        assert page.locator('[data-toggle="mute"][data-i="0"]').inner_text().strip()=='ON'
        # Analog: geführte Übung Hochpass
        page.locator('button[data-profile="analog"]').click()
        assert page.locator('.vc-strip[data-strip]').count()==8
        page.locator('button[data-mode="guided"]').click()
        page.locator('button[data-action="next-task"]').click()
        page.locator('button[data-action="next-task"]').click()
        setrange(page,'#vc-6-hpf',115)
        page.locator('button[data-action="hint"]').click()
        page.locator('button[data-action="evaluate"]').click()
        assert 'Geschafft' in page.locator('#vc-task-feedback').inner_text()
        page.screenshot(path=str(ROOT/'screenshots'/'Gefuehrte-Uebung.png'),full_page=True,animations='disabled')
        # Szene speichern/laden
        page.locator('#vc-scene-name').fill('Browser-Test')
        page.locator('button[data-action="save-scene"]').click()
        assert page.locator('#vc-scenes option').count()>=2
        page.locator('#vc-scenes').select_option('0')
        page.locator('button[data-action="load-scene"]').click()
        assert page.evaluate(f'{vc}.mix.channels[6].hpf')==115
        # Designs: Screenshots der Bedienoberfläche
        for theme,pid,name in (('studio','x32','Design-Modern-X32.png'),('hardware','si','Design-Pult-Si.png'),('tablet','ui','Design-Tablet-Ui24R.png')):
            page.evaluate(f"window.LiveEQTheme.set('{theme}')")
            page.locator(f'button[data-profile="{pid}"]').click()
            surface_shot(page,name)
        page.evaluate("window.LiveEQTheme.set('studio')")
        page.locator('button[data-action="stop"]').click()
        assert page.evaluate(f'{vc}.mix.playing')==False
        assert not exceptions, f'Browser JS errors: {exceptions}'
        # Schmale Tablet-Ansicht
        tablet=browser.new_page(viewport={'width':800,'height':1080},device_scale_factor=1,has_touch=True)
        tablet_exceptions=[];tablet.on('pageerror',lambda err: tablet_exceptions.append(str(err)))
        inject(tablet)
        tablet.evaluate("window.LiveEQTheme.set('tablet')")
        assert tablet.locator('.vc-strip[data-strip]').count()==8
        tablet.screenshot(path=str(ROOT/'screenshots'/'Tablet-Ansicht.png'),full_page=True,animations='disabled')
        assert not tablet_exceptions, f'Tablet JS errors: {tablet_exceptions}'
        print('PASS Chromium: 10 Pulte, Audio, Sends on Fader, Mix-Tasten, Ebenen, DCA, ON-Tasten, Übung, Szenen, 3 Designs, Tablet',flush=True)
        browser.close()
    server.shutdown()
