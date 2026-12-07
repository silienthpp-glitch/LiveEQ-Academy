"""HTTP smoke test without browser: all HTML/CSS/JS files remain locally reachable."""
import http.server
from pathlib import Path
import socketserver
import threading
from urllib.request import urlopen
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
PAGES = ['index.html','lessons.html','eq-lab.html','ear-training.html','mixer.html','mixer-console.html','progress.html','resources.html']
SCRIPTS = ['script.js','audio-engine.js','navbar.js','footer.js','theme.js','session-store.js','console-engine.js','console-profiles.js','console-app.js']

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args):
        pass
class Server(socketserver.TCPServer):
    allow_reuse_address = True

with Server(('127.0.0.1',0), Handler) as server:
    t=threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    base=f'http://127.0.0.1:{server.server_address[1]}/'
    for name in PAGES + SCRIPTS + ['style.css','console.css']:
        with urlopen(base+name,timeout=5) as response:
            content=response.read()
            assert response.status==200, name
            assert len(content)>100, name
            if name.endswith('.html'):
                assert b'Content-Security-Policy' in content,name
                assert b'liveeq-navbar' in content,name
    print(f'OK: {len(PAGES)} HTML-Seiten + {len(SCRIPTS)} Skripte + CSS via lokalem HTTP-Server')
    server.shutdown()
