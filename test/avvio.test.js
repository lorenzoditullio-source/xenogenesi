// Prove dell'avvio: guasti della scheda grafica o della rete, e la copia che finisce nel programma per PC

const { describe, test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { pathToFileURL } = require('node:url'), { chromium } = require('playwright');
const root = path.join(__dirname, '..');

describe('avvio', { concurrency: 2 }, () => {

test('la copia per il programma parte senza internet', { timeout: 90000 }, async t => {
  const dove = fs.mkdtempSync(path.join(os.tmpdir(), 'xenogenesi-')); t.after(() => fs.rmSync(dove, { recursive: true, force: true }));
  require('../pc/prepara.js')(dove);
  for (const f of fs.readdirSync(path.join(root, 'js'))) assert.equal(fs.readFileSync(path.join(dove, 'js', f), 'utf8'), fs.readFileSync(path.join(root, 'js', f), 'utf8'), `js/${f} è diverso da quello del sito`);

  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); t.after(() => browser.close());
  const c = await browser.newContext({ offline: true, viewport: { width: 640, height: 400 } }), p = await c.newPage(), errori = [], fuori = []; await p.addInitScript(() => { window.__manual = true; });
  p.on('pageerror', e => errori.push(e.message)); p.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) fuori.push(r.url()); });
  await p.goto(pathToFileURL(path.join(dove, 'index.html')).href); await p.waitForFunction(() => window.__x && document.getElementById('load').hidden, null, { timeout: 40000 });
  const r = await p.evaluate(async () => { await document.fonts.ready; for (let i = 0; i < 120; i++) __x.step(1 / 60); return { z: H.p.z, carattere: [...document.fonts].filter(f => f.status == 'loaded').map(f => f.family.replace(/"/g, ''))[0], aiuto: document.getElementById('keys').textContent.includes('F11') }; });
  assert.deepEqual(errori, []); assert.deepEqual(fuori, [], 'chiede qualcosa alla rete'); assert.deepEqual(r, { z: 0, carattere: 'Saira', aiuto: true });
});

/* apre il gioco simulando guasti: quante volte la scheda grafica si interrompe mentre il gioco si prepara, se la libreria grafica si scarica, se un altro programma sbaglia nella stessa pagina */
async function guasto(t, volte, rete = true, estraneo = false) {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); t.after(() => browser.close()); const p = await browser.newPage({ viewport: { width: 390, height: 780 } });
  await p.route('**/three.min.js', r => rete ? r.fulfill({ path: path.join(root, 'node_modules/three/build/three.min.js'), contentType: 'text/javascript' }) : r.abort()); await p.route('**/fonts.googleapis.com/**', r => r.abort());
  if (estraneo) await p.addInitScript(() => { let v; Object.defineProperty(window, 'THREE', { get: () => v, set: x => { v = x; dispatchEvent(new ErrorEvent('error', { message: 'errore di un altro programma' })); } }); });
  await p.addInitScript(volte => { window.__manual = true; const n = +sessionStorage.giri || 0, g = WebGL2RenderingContext.prototype, f = g.compileShader; sessionStorage.giri = n + 1; if (n < volte) g.compileShader = function (s) { this.getExtension('WEBGL_lose_context')?.loseContext(); f.call(this, s); }; }, volte);
  await p.goto(pathToFileURL(path.join(root, 'index.html')).href); return p;
}
const partito = p => p.waitForFunction(() => window.__x && document.getElementById('load').hidden, null, { timeout: 45000 }), giri = p => p.evaluate(() => +sessionStorage.giri);

test('se la scheda grafica si interrompe durante l’avvio il gioco riprova da solo', { timeout: 90000 }, async t => { const p = await guasto(t, 1); await partito(p); assert.equal(await giri(p), 2); });

test('se la scheda grafica non risponde mai il gioco lo dice e si ferma', { timeout: 90000 }, async t => {
  const p = await guasto(t, 6), b = p.getByRole('button', { name: 'Riprova' }); await b.waitFor({ timeout: 45000 }); const n = await giri(p); await p.waitForTimeout(2500); assert.equal(await giri(p), n, 'continua a ricaricare'); assert.ok(n <= 4, `ricarica ${n} volte`);
  assert.match(await p.locator('#load').innerText(), /grafica/); const q = await b.boundingBox(); assert.ok(q.height >= 44 && q.x >= 0 && q.x + q.width <= 390); await b.click(); await partito(p);
});

test('un errore estraneo mentre il gioco si carica non lo fa ripartire', { timeout: 90000 }, async t => { const p = await guasto(t, 0, true, true); await partito(p); await p.waitForTimeout(1500); assert.equal(await giri(p), 1); });

test('se la libreria grafica non si scarica il gioco parla della connessione', { timeout: 90000 }, async t => { const p = await guasto(t, 0, false); await p.getByRole('button', { name: 'Riprova' }).waitFor({ timeout: 45000 }); assert.match(await p.locator('#load').innerText(), /connessione/); });

});
