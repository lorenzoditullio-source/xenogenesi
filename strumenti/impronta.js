// Calcola l'impronta dei file del gioco e la scrive in sw.js: quando cambia, chi ha installato il gioco dal browser riceve la versione nuova.
// Uso: npm run impronta

const fs = require('node:fs'), path = require('node:path'), { createHash } = require('node:crypto'), root = path.join(__dirname, '..'), sw = path.join(root, 'sw.js');
const elenco = () => eval(fs.readFileSync(sw, 'utf8').match(/const FILE = (\[[\s\S]*?\]);/)[1]);
function impronta() { const h = createHash('sha256'); for (const f of elenco()) h.update(f).update(fs.readFileSync(path.join(root, f == './' ? 'index.html' : f))); return h.digest('hex').slice(0, 12); }

module.exports = { elenco, impronta };
if (require.main === module) { const n = impronta(); fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const IMPRONTA = '\w*'/, `const IMPRONTA = '${n}'`)); console.log('Impronta', n); }
