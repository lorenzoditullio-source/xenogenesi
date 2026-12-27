// La copia del gioco che resta sul dispositivo: si apre subito e anche senza rete. Se cambia un file, npm run impronta aggiorna la riga qui sotto

const IMPRONTA = '1ee06ff09bd5';
const FILE = ['./', 'css/style.css', 'manifest.json', 'icone/icona-192.png', 'icone/icona-iphone.png', 'foto/oggetti.webp', 'foto/mete.webp', 'js/installa.js', 'js/avvio.js', 'js/gfx.js', 'js/audio.js', 'js/shapes.js', 'js/rig.js', 'js/hero.js', 'js/specie.js', 'js/creatures.js', 'js/units.js', 'js/edifici.js', 'js/foto.js', 'js/arsenale.js', 'js/cave.js', 'js/queen.js', 'js/stanze.js', 'js/colony.js', 'js/tempesta.js', 'js/covi.js', 'js/poteri.js', 'js/vite.js', 'js/ui.js', 'js/missioni.js', 'js/pannello.js', 'js/spedizioni.js', 'js/nivalis.js', 'js/avventura.js', 'js/paesaggi.js', 'js/strade.js', 'js/schivata.js', 'js/ritmo.js', 'js/voce.js', 'js/classifica.js', 'js/comune.js', 'js/numeri.js', 'js/filo.js', 'js/musica.js', 'js/sfida.js', 'js/obiettivi.js', 'js/mappa.js', 'js/impostazioni.js', 'js/storia.js', 'js/salva.js', 'js/caduta.js', 'js/guida.js', 'js/titoli.js', 'js/compagno.js', 'js/insieme.js', 'js/due.js', 'js/aggiorna.js', 'js/main.js'];
const NOME = `xenogenesi-${IMPRONTA}`, GRAFICA = 'https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js', CARATTERE = 'https://fonts.googleapis.com/css2?family=Saira:wght@400;500;600;700&display=swap';

/* tutto o niente: se manca un file del gioco resta valida la copia precedente. Il carattere è facoltativo */
async function salva() {
  const c = await caches.open(NOME); await Promise.all([c.addAll(FILE.map(f => new Request(f, { cache: 'reload' }))), c.add(GRAFICA)]);
  try { const r = await fetch(CARATTERE), css = await r.clone().text(); await c.put(CARATTERE, r); await c.addAll([...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g))]); } catch { }
}
addEventListener('install', e => e.waitUntil(salva().then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('xenogenesi-') && n != NOME).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method != 'GET') return; const pagina = e.request.mode == 'navigate', inizio = new URL('./', location).pathname, via = new URL(e.request.url).pathname; if (pagina && via != inizio && via != inizio + 'index.html') return;
  e.respondWith(caches.open(NOME).then(c => c.match(pagina ? './' : e.request)).then(r => r || fetch(e.request)));
});
