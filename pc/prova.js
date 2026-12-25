// Prova il programma vero: lo apre, gioca qualche secondo con la tastiera, controlla finestra, schermo intero e rete spenta
// Uso: node prova.js                            il programma dai sorgenti
//      node prova.js dist/Installa-….exe        solo su Windows: installa, prova il programma installato, disinstalla

const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { execFileSync, spawn } = require('node:child_process'), { _electron } = require('playwright');
const windows = process.platform == 'win32', attesa = ms => new Promise(r => setTimeout(r, ms)), passo = s => console.log('✔', s);
async function finche(f, secondi, cosa) { for (const t = Date.now(); !await f(); await attesa(250)) if (Date.now() - t > secondi * 1000) throw new Error(`Tempo scaduto: ${cosa}`); passo(cosa); }

async function gioca(executablePath, args) {
  const traffico = path.join(os.tmpdir(), `xenogenesi-rete-${process.pid}.json`), a = await _electron.launch({ executablePath, args: [`--log-net-log=${traffico}`, ...args], timeout: 60000 });
  try {
    const p = await a.firstWindow(), errori = [], finestra = f => a.evaluate(({ BrowserWindow }, f) => BrowserWindow.getAllWindows()[0][f](), f); p.on('pageerror', e => errori.push(e.message));
    await finche(() => p.evaluate(() => !!window.__x && document.getElementById('load').hidden), 60, 'il gioco si avvia');
    assert.equal(await p.title(), 'Xenogenesi'); assert.equal(await a.evaluate(({ Menu }) => Menu.getApplicationMenu()), null); await finche(() => finestra('isVisible'), 20, 'la finestra compare, senza menu');
    await a.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; w.unmaximize(); w.setSize(800, 560); });   // piccola: le macchine di prova non hanno una scheda grafica
    assert.deepEqual(await p.evaluate(() => performance.getEntriesByType('resource').map(r => r.name).filter(n => !/^(file|blob|data):/.test(n))), []); assert.ok(await p.evaluate(() => fetch('https://example.invalid/').then(() => false, () => window.open('https://example.invalid/') === null))); passo('non usa la rete e non apre altre pagine');
    await p.keyboard.down('w'); await finche(() => p.evaluate(() => H.p.z < -2), 60, 'tenendo premuto W l’esploratrice corre'); await p.keyboard.up('w');
    await p.keyboard.press('v'); await finche(() => p.evaluate(() => view == 'colony'), 60, 'con V si sale alla colonia');
    if (windows) { for (const pieno of [true, false]) { await a.evaluate(({ BrowserWindow }) => { const c = BrowserWindow.getAllWindows()[0].webContents; for (const type of ['keyDown', 'keyUp']) c.sendInputEvent({ type, keyCode: 'F11' }); }); await finche(async () => await finestra('isFullScreen') == pieno, 20, pieno ? 'F11 mette a schermo intero' : 'F11 di nuovo torna alla finestra'); } }
    const due = spawn(executablePath, args, { stdio: 'ignore' }); let uscita = null; due.on('exit', c => uscita = c ?? 1); await finche(() => uscita !== null, 40, 'aprirlo due volte non crea una seconda copia'); assert.equal(await a.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length), 1);
    const foto = path.join(__dirname, 'dist/prova.png'); fs.mkdirSync(path.dirname(foto), { recursive: true }); await p.screenshot({ path: foto, timeout: 60000 }); console.log('  immagine:', foto); console.log('  scheda grafica:', await p.evaluate(() => { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); }));
    assert.deepEqual(errori, []); passo('nessun errore');
  } finally { await a.close(); }
  /* tutto il traffico del programma, anche quello che non parte dalla pagina */
  await finche(() => fs.existsSync(traffico) && fs.statSync(traffico).size > 0, 10, 'registro del traffico scritto'); const fuori = [...new Set([...fs.readFileSync(traffico, 'utf8').matchAll(/"url":"((?:https?|wss?):[^"]+)/g)].map(m => m[1]))].filter(u => !u.includes('example.invalid')); fs.rmSync(traffico, { force: true }); assert.deepEqual(fuori, [], 'il programma cerca la rete'); passo('nessun traffico di rete');
}

async function installa(file) {
  if (!windows) throw new Error('L’installatore si prova solo su Windows');
  execFileSync(path.resolve(file), ['/S'], { timeout: 240000 }); const dir = path.join(process.env.LOCALAPPDATA, 'Programs/xenogenesi'), exe = path.join(dir, 'Xenogenesi.exe'), desktop = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetFolderPath('Desktop')"]).toString().trim();
  const collegamenti = [path.join(desktop, 'Xenogenesi.lnk'), path.join(process.env.APPDATA, 'Microsoft/Windows/Start Menu/Programs/Xenogenesi.lnk')]; assert.ok(fs.existsSync(exe), `manca ${exe}`); for (const c of collegamenti) assert.ok(fs.existsSync(c), `manca ${c}`); passo('installato, con icona sul desktop e nel menu Start');
  await gioca(exe, []);
  execFileSync(path.join(dir, 'Uninstall Xenogenesi.exe'), ['/S']); await finche(() => ![exe, ...collegamenti].some(f => fs.existsSync(f)), 60, 'si disinstalla senza lasciare il programma o le icone');
}

const file = process.argv[2]; (file ? installa(file) : (require('./prepara.js')(), gioca(require('electron'), [...process.getuid?.() === 0 ? ['--no-sandbox'] : [], __dirname]))).then(() => console.log('Tutto a posto'), e => { console.error(e); process.exit(1); });
