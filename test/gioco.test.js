// Prove automatiche: aprono il gioco vero in un browser, lo fanno avanzare a mano e controllano che cosa succede.
// Uso: npm install, npx playwright install chromium, npm test. Una parte sola: SOLO="Matriarca, salto" npm test
// PARTE=2/3 esegue un terzo delle prove, a turno: su GitHub ogni parte ha la sua macchina

const { test } = require('node:test'), os = require('node:os'), { chromium } = require('playwright'), { apri } = require('./aiuti.js');

test('gioco', { concurrency: Math.max(2, os.availableParallelism()) }, async t => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=document-user-activation-required'] }); t.after(() => browser.close());
  const solo = process.env.SOLO, [parte, parti] = (process.env.PARTE || '1/1').split('/').map(Number); let n = 0;
  const prova = (nome, f, telefono, storia) => n++ % parti == parte - 1 && (!solo || nome.includes(solo)) && t.test(nome, { timeout: 90000 }, async t => { const { p, fine } = await apri(browser, t, telefono, storia); await f(p); fine(); });
  await Promise.all([require('./base.js'), require('./storia.js'), require('./audio.js'), require('./costruire.js'), require('./colonia.js'), require('./esplora.js'), require('./matriarca.js'), require('./schermo.js'), require('./pannelli.js'), require('./salvataggi.js'), require('./caduta.js'), require('./strade.js'), require('./schivata.js'), require('./ritmo.js'), require('./voce.js'), require('./classifica.js'), require('./comune.js'), require('./musica.js'), require('./sfida.js'), require('./impostazioni.js'), require('./stanze.js'), require('./guida.js'), require('./mira.js'), require('./arsenale.js'), require('./avventura.js'), require('./nivalis.js'), require('./obiettivi.js'), require('./mappe.js'), require('./due.js')].flatMap(gruppo => gruppo(prova)));
});
