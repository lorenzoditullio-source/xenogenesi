// Prove automatiche: aprono il gioco vero in un browser, lo fanno avanzare a mano e controllano che cosa succede.
// Uso: npm install, npx playwright install chromium, npm test. Una parte sola: SOLO="Matriarca, salto" npm test

const { test } = require('node:test'), os = require('node:os'), { chromium } = require('playwright'), { apri } = require('./aiuti.js');

test('gioco', { concurrency: Math.max(2, os.availableParallelism()) }, async t => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=document-user-activation-required'] }); t.after(() => browser.close());
  const solo = process.env.SOLO, prova = (nome, f, telefono, storia) => (!solo || nome.includes(solo)) && t.test(nome, { timeout: 90000 }, async t => { const { p, fine } = await apri(browser, t, telefono, storia); await f(p); fine(); });
  await Promise.all([require('./base.js'), require('./storia.js'), require('./audio.js'), require('./costruire.js'), require('./matriarca.js')].flatMap(gruppo => gruppo(prova)));
});
