// Prova il programma vero: lo apre più volte, gioca qualche secondo con la tastiera, controlla finestra, immagine e rete spenta
// Uso: node prova.js                            il programma dai sorgenti
//      node prova.js dist/Installa-….exe        solo su Windows: installa, prova il programma installato, disinstalla
//      PARTE=avvii oppure PARTE=gioco           solo una delle due parti, così si possono provare insieme

const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { execFileSync, spawn } = require('node:child_process'), { _electron } = require('playwright');
const windows = process.platform == 'win32', attesa = ms => new Promise(r => setTimeout(r, ms)), passo = s => console.log('✔', s);

/* riprova finché f è vera; durante una ricarica la pagina non risponde, quindi gli errori contano solo se il tempo scade */
async function finche(f, secondi, cosa) {
  let errore = ''; const t = Date.now(), passati = () => (Date.now() - t) / 1000;
  while (!await f().catch(e => { errore = ` (${e.message})`; })) { if (passati() > secondi) throw new Error(`Tempo scaduto: ${cosa}${errore}`); await attesa(250); }
  if (cosa) passo(`${cosa} (${passati().toFixed(1)} s)`);
}

/* la grafica non deve interrompersi mentre il gioco si prepara. Succede a caso, quindi si apre più volte:
   "navigate" vuol dire partito al primo colpo, "reload" che si è dovuto ricaricare da solo */
const scheda = p => p.evaluate(() => { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); });
async function avvii(executablePath, args, quanti) {
  for (let i = 1; i <= quanti; i++) {
    const a = await _electron.launch({ executablePath, args, timeout: 60000 });
    try { const p = await a.firstWindow(); await finche(() => p.evaluate(() => !!window.__x), 90, `avvio ${i} di ${quanti}`); if (i == 1) console.log('  scheda grafica:', await scheda(p)); assert.equal(await p.evaluate(() => performance.getEntriesByType('navigation')[0].type), 'navigate', 'la grafica si è interrotta durante l’avvio'); } finally { await a.close(); }
  }
  passo('ogni volta parte al primo colpo');
}

async function gioca(executablePath, args) {
  const traffico = path.join(os.tmpdir(), `xenogenesi-rete-${process.pid}.json`), a = await _electron.launch({ executablePath, args: [`--log-net-log=${traffico}`, ...args], timeout: 60000 });
  try {
    const p = await a.firstWindow(), errori = [], finestra = f => a.evaluate(({ BrowserWindow }, f) => BrowserWindow.getAllWindows()[0][f](), f);
    p.on('pageerror', e => errori.push(e.message)); p.on('console', m => { if (m.type() == 'error' && !m.location().url.includes('example.invalid')) errori.push(m.text()); });
    await finche(() => p.evaluate(() => !!window.__x && document.getElementById('load').hidden), 90, 'il gioco si avvia');
    await p.evaluate(() => { window.__manual = true; });   // il gioco è già partito davvero: qui serve solo a non contare la prova fra chi gioca
    console.log('  scheda grafica:', await scheda(p));
    assert.ok(await p.evaluate(() => { const c = !$('storia').hidden; $('salta').click(); return c && $('storia').hidden; })); passo('si apre con la storia, che si può saltare');
    assert.equal(await p.title(), 'Xenogenesi'); assert.equal(await a.evaluate(({ Menu }) => Menu.getApplicationMenu()), null); await finche(() => finestra('isVisible'), 20, 'la finestra compare, senza menu');
    await a.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; w.unmaximize(); w.setSize(800, 560); });   // piccola: le macchine di prova non hanno una scheda grafica

    /* rete spenta e nessun'altra pagina */
    assert.deepEqual(await p.evaluate(() => performance.getEntriesByType('resource').map(r => r.name).filter(n => !/^(file|blob|data):/.test(n))), []);
    assert.ok(await p.evaluate(() => fetch('https://example.invalid/').then(() => false, () => window.open('https://example.invalid/') === null)));
    await p.evaluate(() => { location.href = new URL('css/style.css', location.href).href; }); await attesa(1000); assert.match(await p.evaluate(() => location.href), /index\.html$/); passo('non usa la rete e non apre altre pagine');

    /* si gioca */
    await p.keyboard.down('w'); await finche(() => p.evaluate(() => H.p.z < -2), 60, 'tenendo premuto W l’esploratrice corre'); await p.keyboard.up('w');
    await p.keyboard.press('v'); await finche(() => p.evaluate(() => view == 'colony'), 60, 'con V si sale alla colonia');
    if (windows) for (const pieno of [true, false]) {
      await a.evaluate(({ BrowserWindow }) => { const c = BrowserWindow.getAllWindows()[0].webContents; for (const type of ['keyDown', 'keyUp']) c.sendInputEvent({ type, keyCode: 'F11' }); });
      await finche(async () => await finestra('isFullScreen') == pieno, 20, pieno ? 'F11 mette a schermo intero' : 'F11 di nuovo torna alla finestra');
    }
    /* da qui a gioco fermo: senza scheda grafica il disegno occupa tutta la macchina e la seconda copia non riesce a parlare con la prima */
    await p.evaluate(() => { __x.manual = true; }); const due = spawn(executablePath, args, { stdio: 'ignore' }); let uscita = null; due.on('exit', c => { uscita = c ?? 1; });
    await finche(async () => uscita !== null, 40, 'aprirlo due volte non crea una seconda copia'); assert.equal(await a.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length), 1);

    /* la scena si vede davvero? quota di punti illuminati e numero di colori diversi */
    fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
    const guarda = async nome => {
      const foto = await p.screenshot({ path: path.join(__dirname, `dist/prova-${nome}.png`), timeout: 60000 });
      const [luce, colori, mini] = await p.evaluate(async b => {
        const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + b)).blob()), o = new OffscreenCanvas(400, 280), c = o.getContext('2d'), col = new Set(); let n = 0; c.drawImage(i, 0, 0, 400, 280);
        const d = c.getImageData(0, 0, 400, 280).data; for (let k = 0; k < d.length; k += 4) { if (d[k] + d[k + 1] + d[k + 2] > 60) n++; col.add((d[k] >> 4) << 8 | (d[k + 1] >> 4) << 4 | d[k + 2] >> 4); }
        return [Math.round(n / (d.length / 400)), col.size, btoa(String.fromCharCode(...new Uint8Array(await (await o.convertToBlob({ type: 'image/jpeg', quality: .6 })).arrayBuffer())))];
      }, foto.toString('base64'));
      if (process.env.GITHUB_ACTIONS) console.log(`::group::miniatura ${nome}, JPEG in base64\n${mini}\n::endgroup::`);   // per chi legge il registro senza poter scaricare le immagini
      assert.ok(luce > 40 && colori > 150, `${nome}: illuminata al ${luce}%, ${colori} colori`); passo(`${nome}: la scena si vede (illuminata al ${luce}%, ${colori} colori)`);
    };
    await p.evaluate(() => { for (let i = 0; i < 150; i++) __x.step(1 / 60); __x.draw(); }); await guarda('superficie');   // finisce il passaggio fra le due visuali
    const sala = await p.evaluate(() => {   // la sala della Matriarca, con tutti gli effetti a terra
      const passi = n => { for (let i = 0; i < n; i++) { H.hurt = 1; __x.step(1 / 60); } };
      setView('cave'); H.relic = true; relic.visible = false; H.open = 1; H.p.set(0, floorH(0, -72), -72); H.yaw = 0; passi(330);
      mark(3, -76, 3, 3); ripple(0, -78); spit(0); openPool(cave, -4, -75, 2, 5); passi(40); __x.draw(); return [Q.on, R.getContext().getError()];
    });
    assert.deepEqual(sala, [true, 0]); await guarda('matriarca');

    /* se la grafica si interrompe mentre il gioco si prepara, il gioco si ricarica: il programma deve permetterlo */
    const inizio = Date.now(); await p.evaluate(() => { window.__diPrima = 1; location.reload(); }); await finche(() => p.evaluate(() => !window.__diPrima && !!window.__x), 40, 'se serve il gioco si ricarica');   // con i due trattini: un nome uguale all'id di un elemento della pagina ci sarebbe sempre
    assert.ok(await p.evaluate(() => { const c = fermo == 'ripresa' && !$('ripresa').hidden; cancella(); return c; })); passo('la partita era salvata e propone di riprenderla');
    console.log('  la pagina si riapre dopo %s s e si prepara in %s s', ...(await p.evaluate(() => [performance.timeOrigin, performance.getEntriesByType('navigation')[0].domComplete])).map((x, i) => ((i ? x : x - inizio) / 1000).toFixed(1)));
    assert.deepEqual(errori, []); passo('nessun errore');
  } finally { await a.close(); }

  /* tutto il traffico del programma, anche quello che non parte dalla pagina */
  await finche(async () => fs.existsSync(traffico) && fs.statSync(traffico).size > 0, 10);
  const fuori = [...new Set([...fs.readFileSync(traffico, 'utf8').matchAll(/"url":"((?:https?|wss?):[^"]+)/g)].map(m => m[1]))].filter(u => !u.includes('example.invalid')); fs.rmSync(traffico, { force: true });
  assert.deepEqual(fuori, [], 'il programma cerca la rete'); passo('nessun traffico di rete');
}

async function installa(file) {
  if (!windows) throw new Error('L’installatore si prova solo su Windows');
  execFileSync(path.resolve(file), ['/S'], { timeout: 240000 });
  const dir = path.join(process.env.LOCALAPPDATA, 'Programs/xenogenesi'), exe = path.join(dir, 'Xenogenesi.exe'), desktop = execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetFolderPath('Desktop')"]).toString().trim();
  const tracce = [exe, path.join(desktop, 'Xenogenesi.lnk'), path.join(process.env.APPDATA, 'Microsoft/Windows/Start Menu/Programs/Xenogenesi.lnk')]; for (const f of tracce) assert.ok(fs.existsSync(f), `manca ${f}`); passo('installato, con icona sul desktop e nel menu Start');
  await avvii(exe, [], 4); await gioca(exe, ['--use-angle=d3d11-warp']);   // Direct3D, come sui PC veri, ma calcolato dal processore: qui non c'è una scheda grafica
  execFileSync(path.join(dir, 'Uninstall Xenogenesi.exe'), ['/S']); await finche(async () => !tracce.some(f => fs.existsSync(f)), 60, 'si disinstalla senza lasciare il programma o le icone');
}

async function sorgenti() {
  const parte = process.env.PARTE, dati = fs.mkdtempSync(path.join(os.tmpdir(), 'xenogenesi-')), args = [...process.getuid?.() === 0 ? ['--no-sandbox'] : [], `--user-data-dir=${dati}`, __dirname];
  if (parte != 'avvii') require('./prepara.js')(); if (parte != 'gioco') await avvii(require('electron'), args, 4); if (parte != 'avvii') await gioca(require('electron'), args);
  fs.rmSync(dati, { recursive: true, force: true });
}

const file = process.argv[2]; (file ? installa(file) : sorgenti()).then(() => console.log('Tutto a posto'), e => { console.error(e); process.exit(1); });
