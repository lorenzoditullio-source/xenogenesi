// Prove della stanza per giocare in due: il servizio vero, con finte prese di rete

const test = require('node:test'), assert = require('node:assert/strict'), { stanzeFinte } = require('./stanza-finta.js');
const K = n => String(n).repeat(32), testi = p => p.arrivati.map(m => JSON.parse(m));
async function banco() {
  const { default: w } = await import('../servizio/classifica.mjs'), { Stanza, LIMITI, CHIUSA } = await import('../servizio/stanza.mjs'), env = { STANZE: stanzeFinte(Stanza) };
  const chiedi = (via, headers = { upgrade: 'websocket' }) => w.fetch(new Request('https://x' + via, { headers }), env), entra = async (codice, ruolo, chiave, v = '0.30.0') => (await chiedi(`/stanza/${codice}?ruolo=${ruolo}&chiave=${chiave}&v=${v}`)).webSocket;
  return { env, chiedi, entra, LIMITI, CHIUSA, stanza: c => env.STANZE.tutte.get(c) };
}

test('stanza: chi la apre e chi entra si parlano, ognuno sa quando l’altro arriva e quando esce', async () => {
  const b = await banco(), a = await b.entra('LUPO', 'capo', K(1)); assert.deepEqual(testi(a), [{ s: 'dentro', altro: false }]);
  const o = await b.entra('LUPO', 'ospite', K(2)); assert.deepEqual(testi(o), [{ s: 'dentro', altro: true }]); assert.deepEqual(testi(a)[1], { s: 'entrato' });
  a.send('{"p":1}'); o.send('{"p":2}'); assert.equal(o.arrivati.at(-1), '{"p":1}'); assert.equal(a.arrivati.at(-1), '{"p":2}'); assert.equal(a.arrivati.length, 3);
  o.close(); assert.deepEqual(testi(a).at(-1), { s: 'uscito' }); const o2 = await b.entra('LUPO', 'ospite', K(3)); assert.deepEqual(testi(o2)[0], { s: 'dentro', altro: true });
});
test('stanza: codice sbagliato, versione diversa, posto già preso, codice già in uso', async () => {
  const b = await banco(), chiuso = async (...x) => (await b.entra(...x)).chiusa; assert.deepEqual(await chiuso('ZZZZ', 'ospite', K(2)), [4004, 'nessuna']); const a = await b.entra('LUPO', 'capo', K(1));
  assert.deepEqual(await chiuso('LUPO', 'ospite', K(2), '0.29.0'), [4005, 'versione']); assert.deepEqual(await chiuso('LUPO', 'capo', K(9)), [4007, 'occupata']); const o = await b.entra('LUPO', 'ospite', K(2)); assert.deepEqual(await chiuso('LUPO', 'ospite', K(3)), [4006, 'piena']); assert.equal(o.readyState, 1); assert.equal(a.readyState, 1);
});
test('stanza: chi torna dopo una caduta di linea riprende il suo posto e la vecchia presa si chiude senza disturbare l’altro', async () => {
  const b = await banco(), a = await b.entra('LUPO', 'capo', K(1)), o = await b.entra('LUPO', 'ospite', K(2)), n = a.arrivati.length, o2 = await b.entra('LUPO', 'ospite', K(2)); assert.deepEqual(o.chiusa, [4010, 'sostituita']);
  assert.deepEqual(testi(a).slice(n), [{ s: 'entrato' }]); a.send('ciao'); assert.equal(o2.arrivati.at(-1), 'ciao'); assert.ok(!o.arrivati.includes('ciao')); const a2 = await b.entra('LUPO', 'capo', K(1)); assert.deepEqual(testi(a2)[0], { s: 'dentro', altro: true }); assert.equal(a.chiusa[0], 4010);
});
test('stanza: un messaggio enorme o troppi al secondo chiudono solo chi li manda', async () => {
  const b = await banco(), a = await b.entra('LUPO', 'capo', K(1)), o = await b.entra('LUPO', 'ospite', K(2)); o.send('x'.repeat(b.LIMITI.lungo + 1)); assert.equal(o.chiusa[0], 1009); assert.equal(a.readyState, 1);
  const o2 = await b.entra('LUPO', 'ospite', K(2)); for (let i = 0; i < b.LIMITI.svelto * 2 + 2 && o2.readyState == 1; i++) o2.send('x'); assert.equal(o2.chiusa[0], 4008); assert.equal(a.readyState, 1);
});
test('stanza: vuota sparisce e il codice torna libero; non conserva i messaggi', async () => {
  const b = await banco(), a = await b.entra('LUPO', 'capo', K(1)), o = await b.entra('LUPO', 'ospite', K(2)); a.send('{"segreto":1}'); const s = b.stanza('LUPO'); assert.ok(s.sveglia > Date.now()); assert.ok(!JSON.stringify([...s.dati]).includes('segreto'));
  await s.stanza.alarm(); assert.equal(s.dati.size, 1); a.close(); o.close(); await s.stanza.alarm(); assert.equal(s.dati.size, 0); assert.equal((await b.entra('LUPO', 'capo', K(9))).readyState, 1);
});
test('stanza: la porta rifiuta ciò che non torna', async () => {
  const b = await banco(), stato = async (via, h) => (await b.chiedi(via, h)).status, buona = `ruolo=capo&chiave=${K(1)}&v=0.30.0`; assert.equal(await stato(`/stanza/LUPO?${buona}`, {}), 426);
  for (const via of [`/stanza/lupo?${buona}`, `/stanza/LUPOO?${buona}`, `/stanza/?${buona}`, `/stanza/LUPO?ruolo=re&chiave=${K(1)}&v=0.30.0`, '/stanza/LUPO?ruolo=capo&chiave=corta&v=0.30.0', `/stanza/LUPO?ruolo=capo&chiave=${K(1)}&v=x`]) assert.equal(await stato(via), 400, via); assert.equal(b.env.STANZE.tutte.size, 0);
});
