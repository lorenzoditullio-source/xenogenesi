// Lo studio fotografico: apre il gioco vero, mette in posa ogni oggetto dell'elenco FOTO (js/foto.js) e compone foto/oggetti.webp
// Uso: npm run foto

const fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright'), { apri } = require('../test/aiuti.js'), studio = require('./studio.js'), dove = path.join(__dirname, '../foto');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const { p, fine } = await apri(b, { after() {} });
  await p.evaluate(studio); const dati = await p.evaluate(() => studio.tela.toDataURL('image/webp', .84)); fine(); await b.close();
  fs.mkdirSync(dove, { recursive: true }); fs.writeFileSync(path.join(dove, 'oggetti.webp'), Buffer.from(dati.split(',')[1], 'base64')); console.log('foto/oggetti.webp', Math.round(fs.statSync(path.join(dove, 'oggetti.webp')).size / 1024), 'KB');
})();
