// Copia il gioco nella cartella del programma e rende locale tutto ciò che la pagina prende dalla rete: libreria grafica e carattere

const fs = require('node:fs'), path = require('node:path'), ROOT = path.join(__dirname, '..'), MOD = path.join(ROOT, 'node_modules');

module.exports = function prepara(dove = path.join(__dirname, 'gioco')) {
  fs.rmSync(dove, { recursive: true, force: true }); fs.mkdirSync(path.join(dove, 'lib'), { recursive: true });
  for (const d of ['js', 'css', 'foto']) fs.cpSync(path.join(ROOT, d), path.join(dove, d), { recursive: true });
  const lib = (da, nome = path.basename(da)) => { fs.copyFileSync(path.join(MOD, da), path.join(dove, 'lib', nome)); return `lib/${nome}`; }, cambia = (testo, da, a) => { if (!da.test(testo)) throw new Error(`Nella pagina manca ${da}`); return testo.replace(da, a); };

  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); const three = /https:\/\/cdn\.jsdelivr\.net\/npm\/three@([\d.]+)\/build\/three\.min\.js/, chiesta = html.match(three)?.[1], presente = require(path.join(MOD, 'three/package.json')).version;
  if (chiesta != presente) throw new Error(`Il sito usa Three.js ${chiesta}, qui c'è la ${presente}`);
  html = cambia(html, /<link rel="manifest".*\r?\n/, '');   // icona e installazione dal browser qui non servono
  html = cambia(html, three, lib('three/build/three.min.js'));

  const pesi = html.match(/family=Saira:wght@([\d;]+)/)?.[1].split(';') || []; lib('three/LICENSE', 'three-LICENSE.txt'); lib('@fontsource/saira/LICENSE', 'saira-LICENSE.txt');
  fs.writeFileSync(path.join(dove, 'lib/saira.css'), pesi.map(w => `@font-face{font-family:Saira;font-weight:${w};font-display:block;src:url(${path.basename(lib(`@fontsource/saira/files/saira-latin-${w}-normal.woff2`))}) format("woff2")}`).join('\n'));
  html = cambia(html, /https:\/\/fonts\.googleapis\.com\/css2\?family=Saira[^"]*/, 'lib/saira.css');
  html = cambia(html, /(<div id="keys"[^>]*>[^<]*)/, '$1 F11 per lo schermo intero.');

  const resta = html.match(/(?:src|href)="https?:[^"]*/); if (resta) throw new Error(`La pagina chiede ancora qualcosa alla rete: ${resta[0]}`);
  fs.writeFileSync(path.join(dove, 'index.html'), html); return dove;
};

if (require.main === module) console.log('Gioco copiato in', module.exports());
