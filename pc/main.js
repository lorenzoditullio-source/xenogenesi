// Xenogenesi come programma per PC: una finestra che apre la copia del gioco contenuta nel programma

const { app, BrowserWindow, Menu, session } = require('electron'), path = require('node:path');

app.commandLine.appendSwitch('force_high_performance_gpu');    // sui portatili con due schede grafiche usa quella veloce
if (process.platform != 'win32') app.commandLine.appendSwitch('enable-unsafe-swiftshader');   // senza scheda grafica il gioco parte lo stesso, solo più lento. Windows ha già un ripiego suo, più veloce

/* nei primi istanti Chromium decide se disegnare con la scheda grafica o con il processore, e se cambia idea interrompe la grafica già avviata:
   il gioco si apre dopo la scelta (qualche decimo di secondo), o comunque dopo 3 secondi */
const scelta = new Promise(fatta => { app.once('gpu-info-update', fatta); setTimeout(fatta, 3000); });

let win = null;
function apri() {
  win = new BrowserWindow({ width: 1280, height: 800, minWidth: 800, minHeight: 560, title: 'Xenogenesi', backgroundColor: '#0b1c1c', show: false, webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } });
  win.once('ready-to-show', () => { win.maximize(); win.show(); }); win.on('closed', () => { win = null; });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', e => { if (e.url != win.webContents.getURL()) e.preventDefault(); });   // nessun'altra pagina: può solo ricaricare la sua (js/avvio.js)
  win.webContents.on('before-input-event', (e, t) => { if (t.type == 'keyDown' && !t.isAutoRepeat && (t.key == 'F11' || t.alt && t.key == 'Enter')) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.loadFile(path.join(__dirname, 'gioco/index.html'));
}

/* una sola copia aperta alla volta: la seconda porta in primo piano la prima */
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);                             // niente menu: così Ctrl+W o Ctrl+R non chiudono la partita per sbaglio
    const s = session.defaultSession; s.setSpellCheckerLanguages([]); s.setSpellCheckerEnabled(false);   // altrimenti scarica un dizionario
    s.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_, fine) => fine({ cancel: true }));   // il gioco non usa mai la rete
    scelta.then(apri);
  });
}
