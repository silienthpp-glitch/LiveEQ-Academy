'use strict';

// LiveEQ Desktop – ausschliesslich lokale Anwendung, keine Node-APIs im Renderer.
const { app, BrowserWindow, Menu, net, protocol, session, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const APP_SCHEME = 'liveeq';
const APP_HOST = 'app';
const ROOT = path.resolve(__dirname, '..');
const LOCAL_FILES = new Set([
  'index.html', 'lessons.html', 'eq-lab.html', 'ear-training.html',
  'mixer.html', 'mixer-console.html', 'progress.html', 'resources.html',
  'style.css', 'themes.css', 'theme.js', 'console.css', 'console-engine.js', 'console-profiles.js', 'console-app.js', 'navbar.js', 'footer.js', 'audio-engine.js', 'session-store.js', 'script.js',
  'build/icon.png'
]);
const INTERNAL_PAGES = new Set([...LOCAL_FILES].filter(name => name.endsWith('.html')));
const EXTERNAL_HOSTS = new Set(['shure.com', 'www.shure.com', 'cambridge-mt.com', 'www.cambridge-mt.com', 'routledge.com', 'www.routledge.com']);

protocol.registerSchemesAsPrivileged([{
  scheme: APP_SCHEME,
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true }
}]);

function localName(requestUrl) {
  try {
    const u = new URL(requestUrl);
    if (u.protocol !== `${APP_SCHEME}:` || u.hostname !== APP_HOST || u.username || u.password || u.port) return null;
    // Keine Unterverzeichnisse ausser dem bekannten Icon; Traversal und Backslashes ablehnen.
    if (/%2f|%5c|%2e/i.test(u.pathname)) return null;
    const name = decodeURIComponent(u.pathname).replace(/^\//, '');
    return LOCAL_FILES.has(name) ? name : null;
  } catch { return null; }
}

function allowedExternal(address) {
  try {
    const u = new URL(address);
    return u.protocol === 'https:' && !u.username && !u.password && EXTERNAL_HOSTS.has(u.hostname);
  } catch { return false; }
}

function createWindow() {
  const win = new BrowserWindow({
    title: 'LiveEQ Academy',
    width: 1440,
    height: 900,
    minWidth: 860,
    minHeight: 640,
    show: false,
    backgroundColor: '#080d18',
    autoHideMenuBar: false,
    icon: path.join(ROOT, 'build', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: true
    }
  });
  // Externe Quellen duerfen nur auf expliziten Link-Klick im Standardbrowser erscheinen.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (allowedExternal(url)) shell.openExternal(url).catch(console.error);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, destination) => {
    const name = localName(destination);
    if (name && INTERNAL_PAGES.has(name)) return;
    event.preventDefault();
    if (allowedExternal(destination)) shell.openExternal(destination).catch(console.error);
  });
  win.once('ready-to-show', () => win.show());
  win.loadURL(`${APP_SCHEME}://${APP_HOST}/index.html`);
  return win;
}

// Standardmenues enthalten Zoom sowie Shortcuts und sind auch fuer Tastaturnutzer hilfreich.
function createMenu() {
  const template = [
    { label: 'LiveEQ', submenu: [
      { label: 'Startseite', accelerator: 'CmdOrCtrl+1', click: (_item, win) => win?.loadURL(`${APP_SCHEME}://${APP_HOST}/index.html`) },
      { label: 'EQ Lab', accelerator: 'CmdOrCtrl+2', click: (_item, win) => win?.loadURL(`${APP_SCHEME}://${APP_HOST}/eq-lab.html`) },
      { label: 'Stem-Mixer', accelerator: 'CmdOrCtrl+3', click: (_item, win) => win?.loadURL(`${APP_SCHEME}://${APP_HOST}/mixer.html`) },
      { label: 'Pult-Simulator', accelerator: 'CmdOrCtrl+4', click: (_item, win) => win?.loadURL(`${APP_SCHEME}://${APP_HOST}/mixer-console.html`) },
      { type: 'separator' },
      { role: 'quit', label: 'Beenden' }
    ] },
    { label: 'Ansicht', submenu: [{ role: 'reload', label: 'Neu laden' }, { role: 'resetZoom', label: 'Zoom zurücksetzen' }, { role: 'zoomIn', label: 'Vergrößern' }, { role: 'zoomOut', label: 'Verkleinern' }, { role: 'togglefullscreen', label: 'Vollbild' }] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

const instanceLock = app.requestSingleInstanceLock();
if (!instanceLock) app.quit();
else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    protocol.handle(APP_SCHEME, request => {
      const name = localName(request.url);
      if (!name) return new Response('Not Found', { status: 404 });
      return net.fetch(pathToFileURL(path.join(ROOT, name)).toString());
    });
    session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    createMenu();
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  }).catch(err => { console.error('LiveEQ konnte nicht starten:', err); app.quit(); });
}
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

// Exported solely for automated unit tests (does not expose APIs to the web app).
module.exports = { localName, allowedExternal, LOCAL_FILES };
