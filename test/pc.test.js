// Prova della copia che finisce nel programma per PC: deve partire a rete spenta ed essere uguale al gioco del sito

const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { pathToFileURL } = require('node:url'), { chromium } = require('playwright');
const root = path.join(__dirname, '..');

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
