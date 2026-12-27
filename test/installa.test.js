// Prove dell'installazione dal browser: icona, funzionamento senza rete, aggiornamenti, pulsante

const { describe, test } = require('node:test'), assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { chromium } = require('playwright'), { impronta, elenco } = require('../strumenti/impronta.js');
const root = path.join(__dirname, '..'), TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };

/* serve il gioco sotto /xenogenesi/ come fa GitHub Pages; cambia permette di fingere una versione nuova */
async function sito(t, opzioni = {}) {
  const stato = { cambia: (f, b) => b }, s = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]).replace(/^\/xenogenesi\/?/, '') || 'index.html', d = path.join(root, f); if (!d.startsWith(root) || !fs.existsSync(d)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPI[path.extname(f)] || 'text/plain' }); r.end(stato.cambia(f, fs.readFileSync(d))); });
  await new Promise(f => s.listen(0, '127.0.0.1', f)); const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); t.after(async () => { await browser.close(); s.closeAllConnections(); s.close(); });
  const c = await browser.newContext({ viewport: { width: 390, height: 780 }, ...opzioni }), errori = []; await c.addInitScript(() => { window.__manual = true; });
  await c.route('**/three.min.js', r => r.fulfill({ path: path.join(root, 'node_modules/three/build/three.min.js'), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } })); await c.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => errori.push(e.message)); const url = `http://127.0.0.1:${s.address().port}/xenogenesi/`; await p.goto(url); await pronto(p); return { p, c, s, url, stato, errori };
}
const pronto = p => p.waitForFunction(() => window.__x && document.getElementById('load').hidden, null, { timeout: 45000 });
const salvato = p => p.evaluate(() => navigator.serviceWorker.ready.then(r => new Promise(f => { const g = () => navigator.serviceWorker.controller ? f() : setTimeout(g, 50); g(); })));

describe('installazione', { concurrency: 2 }, () => {

test('la scheda dell’app è completa e le icone hanno la misura dichiarata', async () => {
  const m = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8')), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), misura = f => { const b = fs.readFileSync(path.join(root, f)); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; };
  assert.equal(m.name, 'Xenogenesi'); assert.equal(m.start_url, './'); assert.equal(m.scope, './'); assert.equal(m.display, 'fullscreen'); for (const i of m.icons) assert.equal(misura(i.src), i.sizes, i.src);
  for (const [s, p] of [['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable']]) assert.ok(m.icons.some(i => i.sizes == s && i.purpose == p), `${s} ${p}`);
  assert.match(html, /rel="manifest" href="manifest\.json"/); assert.equal(misura(html.match(/rel="apple-touch-icon" href="([^"]+)"/)[1]), '180x180');
});

test('la copia salvata contiene tutti i file del gioco e ha l’impronta giusta', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), file = elenco(); for (const [, f] of html.matchAll(/(?:src|href)="((?:js|css|icone)\/[^"]+|manifest\.json)"/g)) assert.ok(file.includes(f), f);
  assert.ok(sw.includes(`const IMPRONTA = '${impronta()}'`), 'il gioco è cambiato: lancia npm run impronta');
});

test('dopo la prima visita il gioco parte senza rete', { timeout: 90000 }, async t => {
  const { p, c, s, errori } = await sito(t); await salvato(p); s.closeAllConnections(); s.close(); await c.setOffline(true); await c.unrouteAll(); await p.reload(); await pronto(p);
  assert.ok(await p.evaluate(() => { chiudiStoria(); for (let i = 0; i < 60; i++) __x.step(1 / 60); return stats.t > .9; })); assert.deepEqual(errori, []);
});

test('una versione nuova arriva da sola', { timeout: 90000 }, async t => {
  const { p, c, url, stato } = await sito(t); await salvato(p); stato.cambia = (f, b) => f == 'sw.js' ? String(b).replace(/IMPRONTA = '\w+'/, "IMPRONTA = 'nuova'") : f == 'js/storia.js' ? String(b).replace('Un viaggio di sola andata', 'Titolo nuovo') : b;
  const q = await c.newPage(); await q.goto(url); await q.waitForFunction(() => document.getElementById('titolo')?.textContent == 'Titolo nuovo', null, { timeout: 40000 }); assert.equal(await q.evaluate(async () => (await caches.keys()).length), 1, 'restano copie vecchie'); await p.close();
});

const nuova = (f, b) => f == 'sw.js' ? String(b).replace(/IMPRONTA = '\w+'/, "IMPRONTA = 'nuova'") : f == 'js/storia.js' ? String(b).replace('Un viaggio di sola andata', 'Titolo nuovo') : b, passa = (p, s) => p.evaluate(s => { for (let i = 0; i < s * 60; i++) __x.step(1 / 60); }, s), ricaricata = p => p.waitForFunction(() => window.__x && document.getElementById('load').hidden && !window.vecchio, null, { timeout: 40000 });
/* una partita già cominciata, con la versione nuova che arriva mentre si gioca */
async function inPartita(t) {
  const x = await sito(t), { p } = x; await salvato(p); await p.evaluate(() => { window.vecchio = true; chiudiStoria(); for (const b of bugs) if (b.st != 'agguato') b.st = 'terra'; bugs.length = foes.length = 0; C.wave = 1e9; C.ore = 777; }); await passa(p, 1); x.stato.cambia = nuova; return x;
}
const arriva = p => p.evaluate(() => { AG.ultimo = 0; Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }).then(() => p.waitForFunction(() => AG.pronta, null, { timeout: 40000 }));

test('mentre si gioca la versione nuova entra da sola appena non c’è pericolo, e la partita resta', { timeout: 90000 }, async t => {
  const { p, errori } = await inPartita(t); await arriva(p); await p.evaluate(() => { rise('straziatore', 8, 0); foes[0].hp = 1e9; setView('colony'); H.hurt = 0; }); await passa(p, 2); assert.equal(await p.evaluate(() => window.vecchio && AG.conto), 0, 'mai durante uno scontro');
  await p.evaluate(() => { foes.length = 0; C.ore = 777; }); await passa(p, 1); assert.match(await p.textContent('#msg'), /[Vv]ersione nuova/); assert.ok(await p.evaluate(() => window.vecchio)); await passa(p, 6).catch(() => { }); await ricaricata(p);
  assert.match(await p.textContent('#dove'), /aggiornato/); assert.ok(await p.evaluate(() => fermo == 'ripresa' && C.ore >= 777 && C.ore < 900), 'la partita di prima'); assert.ok(await p.evaluate(() => fetch('js/storia.js').then(r => r.text()).then(s => s.includes('Titolo nuovo')))); assert.deepEqual(errori, []);
});

test('la versione nuova entra subito se il gioco è in pausa, mai durante la sfida a ondate', { timeout: 90000 }, async t => {
  const { p } = await inPartita(t); await p.evaluate(() => { Q.won = true; apriSfida(); }); await arriva(p); await passa(p, .5); await p.evaluate(() => pausa()); await passa(p, 1); assert.ok(await p.evaluate(() => window.vecchio && SF.on), 'la sfida non si interrompe');
  await p.evaluate(() => { continua(); chiudiSfida(); if (fermo) fermo = ''; for (const i of ['classifica', 'menu']) $(i).hidden = true; pausa(); }); await passa(p, .1).catch(() => { }); await ricaricata(p); assert.equal(await p.evaluate(() => fermo), 'ripresa');
});

test('la versione scritta nella pausa è quella del progetto', () => { assert.ok(fs.readFileSync(path.join(root, 'js/aggiorna.js'), 'utf8').includes(`VERSIONE = '${require('../package.json').version}'`)); });

test('il pulsante Installa compare solo quando serve', { timeout: 90000 }, async t => {
  const { p } = await sito(t); const visibile = () => p.locator('#installa').isVisible(); assert.equal(await visibile(), false);
  await p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); window.chiesto = 0; e.prompt = () => { chiesto++; return Promise.resolve({ outcome: 'accepted' }); }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e); });
  assert.equal(await visibile(), true); const a = await p.locator('#installa').boundingBox(), b = await p.locator('#salta').boundingBox(); assert.ok(a.height >= 44 && a.x >= 0 && a.x + a.width < b.x); await p.click('#installa'); assert.equal(await p.evaluate(() => chiesto), 1); assert.equal(await visibile(), false);
});

test('su iPhone il pulsante spiega come fare', { timeout: 90000 }, async t => {
  const { p } = await sito(t, { hasTouch: true, isMobile: true, viewport: { width: 375, height: 667 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  await p.tap('#installa'); const i = p.locator('#istruzioni'); assert.match(await i.innerText(), /Condividi[\s\S]*schermata Home/); const b = await i.boundingBox(); assert.ok(b.x >= 0 && b.x + b.width <= 375); await p.tap('#installa'); assert.equal(await i.isVisible(), false);
});

});
