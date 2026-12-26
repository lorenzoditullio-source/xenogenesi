// Lo studio fotografico: apre il gioco vero, mette in posa ogni oggetto dell'elenco FOTO (js/foto.js) e compone foto/oggetti.webp; poi costruisce le vedute delle spedizioni e compone foto/mete.webp
// Uso: npm run foto

const fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright'), { apri } = require('../test/aiuti.js'), studio = require('./studio.js'), vedute = require('./vedute.js'), dove = path.join(__dirname, '../foto');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const { p, fine } = await apri(b, { after() {} });
  const fogli = {}; await p.evaluate(studio); fogli['oggetti.webp'] = await p.evaluate(() => studio.tela.toDataURL('image/webp', .84)); await p.evaluate(vedute); fogli['mete.webp'] = await p.evaluate(() => vedute.tela.toDataURL('image/webp', .8)); fine(); await b.close();
  fs.mkdirSync(dove, { recursive: true }); for (const [n, d] of Object.entries(fogli)) { fs.writeFileSync(path.join(dove, n), Buffer.from(d.split(',')[1], 'base64')); console.log('foto/' + n, Math.round(fs.statSync(path.join(dove, n)).size / 1024), 'KB'); }
})();
