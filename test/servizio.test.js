// Prove del servizio della classifica comune, su un vero database SQL in memoria

const test = require('node:test'), assert = require('node:assert/strict'), { finto } = require('./servizio-finto.js');
const K1 = '11111111-1111-4111-8111-111111111111', K2 = '22222222-2222-4222-8222-222222222222';
async function banco() {
  const { default: w, pulito } = await import('../servizio/classifica.mjs'), DB = finto(), env = { DB }; const manda = async (o, extra = {}) => { const body = typeof o == 'string' ? o : JSON.stringify(o), r = await w.fetch(new Request('https://x/', { method: 'POST', body, headers: { 'content-length': String(Buffer.byteLength(body)) }, ...extra }), env); return { stato: r.status, cors: r.headers.get('access-control-allow-origin'), ...await r.json() }; };
  return { manda, DB, env, w, pulito, segna: (chiave, nome, punti, tipo = 'sfida', altro = {}) => manda({ azione: 'segna', chiave, nome, punti, tipo, esito: 'Ondata 5', liv: 'normale', ...altro }) };
}
test('servizio: tiene il punteggio più alto per ogni nome, in ordine, e dice il tuo posto senza rivelare le chiavi', async () => {
  const b = await banco(); await b.segna(K1, 'Lince', 500); await b.segna(K1, 'Lince', 300); await b.segna(K2, 'Falco', 900); const r = await b.segna(K1, 'Lince', 700);
  assert.deepEqual(r.righe.map(q => [q.nome, q.punti, q.mia]), [['Falco', 900, false], ['Lince', 700, true]]); assert.deepEqual(r.mio, { nome: 'Lince', punti: 700, posto: 2 }); assert.equal(r.cors, '*'); assert.ok(!JSON.stringify(r).includes('chi"')); assert.ok(!JSON.stringify(b.DB.s.prepare('SELECT * FROM punteggi').all()).includes('1111-4111'));
  const l = await b.manda({ azione: 'leggi', tipo: 'sfida' }); assert.equal(l.righe.length, 2); assert.equal(l.mio, null); assert.ok(l.righe.every(q => !q.mia)); assert.equal((await b.manda({ azione: 'leggi', tipo: 'avventura' })).righe.length, 0);
});
test('servizio: chi vuole toglie i suoi punteggi, e solo i suoi', async () => {
  const b = await banco(); await b.segna(K1, 'Lince', 500); await b.segna(K1, 'Lince', 5000, 'avventura', { esito: 'Matriarca battuta' }); await b.segna(K2, 'Falco', 900); assert.equal((await b.manda({ azione: 'togli', chiave: K1 })).tolti, 2); assert.deepEqual((await b.manda({ azione: 'leggi', tipo: 'sfida' })).righe.map(q => q.nome), ['Falco']);
});
test('servizio: rifiuta ciò che non torna', async () => {
  const b = await banco(); const no = async (o, s = 400) => assert.equal((await b.manda(o)).stato, s, JSON.stringify(o).slice(0, 80)), buono = { azione: 'segna', chiave: K1, tipo: 'sfida', nome: 'Lince', punti: 10, esito: 'Ondata 2', liv: 'normale' };
  for (const x of [{ punti: 1e9 }, { punti: -1 }, { punti: 1.5 }, { punti: '10' }, { esito: '<b>' }, { esito: 'Storia finita' }, { liv: 'toString' }, { tipo: 'toString' }, { nome: '   ' }, { nome: 'M.e.r.d.a' }, { nome: {} }, { chiave: 'corta' }, { chiave: undefined }, { azione: 'altro' }]) await no({ ...buono, ...x });
  await no('{'); await no('null'); await no('x'.repeat(2000), 413); assert.equal(b.pulito(' <b>Ève  D’Arc</b> 123456789 '), 'bÈve D’Arcb 12'); assert.equal((await b.w.fetch(new Request('https://x/'), b.env)).status, 405);
  for (let i = 0; i < 6; i++) assert.equal((await b.segna(K1, 'Nome ' + i, 10)).stato, 200); assert.equal((await b.segna(K1, 'Nome 7', 10)).stato, 400); b.env.FRENO = { limit: async () => ({ success: false }) }; await no(buono, 429);
});
test('servizio: ne mostra trenta e ne tiene mille', async () => {
  const b = await banco(), k = i => K1.slice(0, -4) + i.toString(16).padStart(4, '0'); for (let i = 1; i <= 1010; i++) await b.segna(k(i), 'G' + i, i); assert.equal(b.DB.s.prepare('SELECT COUNT(*) n FROM punteggi').get().n, 1000); const r = await b.manda({ azione: 'leggi', tipo: 'sfida', chiave: k(500) }); assert.equal(r.righe.length, 30); assert.equal(r.righe[0].punti, 1010); assert.equal(r.mio.posto, 511);
});
test('servizio: conta per giorno e basta, e mostra i numeri in una pagina', async () => {
  const b = await banco(), pagina = async () => { const r = await b.w.fetch(new Request('https://x/numeri'), b.env); assert.match(r.headers.get('content-type'), /html/); return r.text(); }; assert.match(await pagina(), /Ancora nessuna partita/);
  for (const cosa of ['giocatori', 'giocatori', 'nuove']) assert.equal((await b.manda({ azione: 'conta', cosa, chiave: K1 })).fatto, true); assert.equal((await b.manda({ azione: 'conta', cosa: 'toString' })).stato, 400);
  b.DB.s.exec("INSERT INTO conteggi VALUES ('2026-12-20', 'sfide', 4)"); const righe = b.DB.s.prepare("SELECT cosa, n FROM conteggi WHERE giorno > '2026-12-20' ORDER BY cosa").all().map(r => ({ ...r })); assert.deepEqual(righe, [{ cosa: 'giocatori', n: 2 }, { cosa: 'nuove', n: 1 }]); assert.deepEqual(b.DB.s.prepare('SELECT * FROM conteggi').columns().map(c => c.name), ['giorno', 'cosa', 'n']);
  const h = await pagina(); assert.match(h, /Oggi<\/th><td>2<\/td><td>1<\/td><td>0<\/td>/); assert.match(h, /20 dicembre<\/th><td>0<\/td><td>0<\/td><td>4<\/td>/);
});
