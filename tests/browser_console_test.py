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
            for name in ('style.css','console.css'):
                page.add_style_tag(content=(ROOT/name).read_text())
            for name in ('navbar.js','footer.js','console-engine.js','console-app.js'):
                page.add_script_tag(content=(ROOT/name).read_text())
            page.evaluate("document.dispatchEvent(new Event('DOMContentLoaded'))")
        inject(page)
        page.locator('button[data-profile="x32"]').click()
        assert page.locator('button[data-profile="x32"]').get_attribute('aria-pressed')=='true'
        assert 'Sends on Fader' in page.content()
        page.screenshot(path=str(ROOT/'screenshots'/'Mischpultauswahl.png'),full_page=True,animations='disabled')
        page.locator('button[data-action="demo"]').click()
        page.wait_for_function('window.LiveEQVisualConsole?.mix.buffers.filter(Boolean).length === 8',timeout=12000)
        page.locator('button[data-action="play"]').click()
        page.wait_for_function('window.LiveEQVisualConsole?.mix.playing === true',timeout=12000)
        assert page.evaluate('window.LiveEQVisualConsole.mix.sources.length') == 8
        page.locator('button[data-action="sends"]').click()
        assert page.locator('button[data-action="sends"]').get_attribute('aria-pressed')=='true'
        # Profile switching must retain the existing eight source nodes.
        assert page.evaluate('window.LiveEQVisualConsole.mix.sources.length') == 8
        page.locator('button[data-profile="m32"]').click()
        page.locator('button[data-action="m32flip"]').click()
        assert page.locator('[data-m32-bus]').count() == 2
        page.locator('[data-m32-bus="0"]').evaluate('(el) => { el.value=85; el.dispatchEvent(new Event("input",{bubbles:true})); }')
        assert page.evaluate('window.LiveEQVisualConsole.mix.channels[6].mon[0]') == .85
        assert page.evaluate('window.LiveEQVisualConsole.mix.sources.length') == 8
        page.locator('button[data-profile="qu32"]').click()
        page.locator('button[data-layer="custom"]').click()
        assert page.locator('.vc-strip').count()==4
        page.locator('button[data-profile="analog"]').click()
        assert page.locator('.vc-strip').count()==8
        page.locator('button[data-mode="guided"]').click()
        page.locator('button[data-action="next-task"]').click()
        page.locator('button[data-action="next-task"]').click()
        # Task 3: highpass, select voice already active
        page.locator('input[data-channel="6"][data-key="hpf"]').last.evaluate('(el) => { el.value = 115; el.dispatchEvent(new Event("input", {bubbles:true})); }')
        page.locator('button[data-action="evaluate"]').click()
        assert 'Aufgabe erreicht' in page.locator('#vc-task-feedback').inner_text()
        page.screenshot(path=str(ROOT/'screenshots'/'Gefuehrte-Uebung.png'),full_page=True,animations='disabled')
        # Scene save/load
        page.locator('#vc-scene-name').fill('Browser-Test')
        page.locator('button[data-action="save-scene"]').click()
        assert page.locator('#vc-scenes option').count()>=2
        page.locator('#vc-scenes').select_option('0')
        page.locator('button[data-action="load-scene"]').click()
        assert page.evaluate('window.LiveEQVisualConsole.mix.channels[6].hpf')==115
        page.locator('button[data-action="stop"]').click()
        assert page.evaluate('window.LiveEQVisualConsole.mix.playing')==False
        assert not exceptions, f'Browser JS errors: {exceptions}'
        # Tablet route and controls
        tablet=browser.new_page(viewport={'width':800,'height':1080},device_scale_factor=1,has_touch=True)
        tablet_exceptions=[];tablet.on('pageerror',lambda err: tablet_exceptions.append(str(err)))
        inject(tablet)
        assert tablet.locator('.vc-strip').count()==8
        tablet.screenshot(path=str(ROOT/'screenshots'/'Tablet-Ansicht.png'),full_page=True,animations='disabled')
        assert not tablet_exceptions, f'Tablet JS errors: {tablet_exceptions}'
        print('PASS Chromium: profile changes, audio demo/play, sends-on-fader, layers, guided task, scene restore, stop, tablet',flush=True)
        browser.close()
    server.shutdown()
