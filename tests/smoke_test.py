"""Optionaler Browser-Rauchtest. Installation: pip install playwright. Startet lokalen HTTP-Server."""
import http.server, threading, socketserver, pathlib, tempfile, wave, math, struct
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
  def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
  def log_message(self,*a): pass
class S(socketserver.TCPServer): allow_reuse_address=True
with S(('127.0.0.1',0),Handler) as server:
 thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
 base=f'http://127.0.0.1:{server.server_address[1]}'
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium' if pathlib.Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  page=browser.new_page(viewport={'width':1365,'height':900});errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  for url in ['index.html','lessons.html','eq-lab.html','ear-training.html','mixer.html','progress.html','resources.html']:
   response=page.goto(base+'/'+url);page.wait_for_load_state('networkidle')
   assert response.status==200,(url,response.status)
   assert page.locator('h1').count()>=1,url
   assert page.locator('nav a').count()==7,url
   print('PAGE',url,'OK')
  page.goto(base+'/lessons.html?id=signal')
  assert page.locator('[data-answer]').count()==3
  page.locator('[data-answer="0"]').click()
  page.locator('#quiz-next').click()
  page.locator('[data-answer="1"]').click()
  page.locator('#quiz-next').click()
  assert 'Lektion bestanden' in page.locator('#quiz-area').inner_text()
  page.goto(base+'/progress.html')
  assert '1 / 12' in page.locator('main').inner_text()
  print('LESSON & PERSISTENCE OK')
  page.goto(base+'/ear-training.html')
  page.locator('#ear-original').click()
  page.locator('#ear-modified').click()
  page.locator('[data-hz]').first.click()
  assert 'von 1' in page.locator('#ear-stats').inner_text()
  print('EAR TRAINING OK')
  page.goto(base+'/mixer.html');page.locator('#demo-mix').click()
  page.wait_for_function("document.querySelectorAll('.strip').length===6",timeout=15000)
  page.locator('#mixer-play').click()
  page.wait_for_timeout(500)
  assert page.locator('#mixer-play').inner_text().startswith('Ⅱ')
  page.locator('[data-action="mute"]').first.click()
  assert page.locator('[data-action="mute"]').first.get_attribute('aria-pressed')=='true'
  page.locator('#mixer-stop').click()
  page.locator('#mixer-session-name').fill('Erste Bandprobe')
  page.locator('#mixer-save-session').click()
  assert page.locator('#mixer-session-list option').count() == 1
  page.locator('#mixer-load-session').click()
  assert page.locator('#mixer-master').input_value() == '-12'
  print('MULTITRACK DEMO AND SESSION OK')
  tmp=pathlib.Path(tempfile.mktemp(suffix='.wav'))
  with wave.open(str(tmp),'wb') as wav:
   wav.setnchannels(1);wav.setsampwidth(2);wav.setframerate(44100)
   wav.writeframes(b''.join(struct.pack('<h',int(2000*math.sin(2*math.pi*440*i/44100))) for i in range(44100)))
  page.goto(base+'/eq-lab.html')
  page.locator('#audio-file').set_input_files(str(tmp))
  page.wait_for_function("!document.querySelector('#audio-play').disabled",timeout=12000)
  page.locator('#audio-play').click()
  page.wait_for_timeout(250)
  assert 'Pause' in page.locator('#audio-play').inner_text()
  page.locator('#eq-g-0').evaluate("el=>{el.value='5';el.dispatchEvent(new Event('input',{bubbles:true}));}")
  page.locator('#eq-type-0').select_option('lowshelf')
  page.locator('#eq-lpf-toggle').click()
  assert page.locator('#eq-lpf-toggle').get_attribute('aria-pressed') == 'true'
  page.locator('#eq-emergency').click()
  assert page.locator('#eq-emergency').get_attribute('aria-pressed') == 'true'
  page.locator('#eq-emergency').click()
  page.locator('#eq-session-name').fill('Vocal Practice')
  page.locator('#eq-save-session').click()
  assert page.locator('#eq-session-list option').count() == 1
  page.locator('#eq-snapshot-b').click()
  page.locator('#eq-bypass').click()
  page.locator('#audio-stop').click()
  print('EQ LAB AUDIO OK')
  page.set_viewport_size({'width':375,'height':760})
  page.goto(base+'/index.html')
  page.locator('#nav-toggle').click()
  assert page.locator('#main-nav').is_visible()
  print('MOBILE NAV OK')
  print('PAGE ERRORS:',errors)
  assert not errors,errors
  browser.close()
  tmp.unlink(missing_ok=True)
 server.shutdown()
