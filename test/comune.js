// Prove della classifica comune: il gioco vero parla con il servizio vero, fatto girare qui

const assert = require('node:assert/strict'), { finto } = require('./servizio-finto.js');
/* collega la pagina al servizio. giu: rete assente */
async function collega(p) {
  const { default: w } = await import('../servizio/classifica.mjs'), o = { DB: finto(), richieste: [], giu: false }; await p.route(/\.workers\.dev/, async r => { const body = r.request().postData(); o.richieste.push(JSON.parse(body)); if (o.giu) return r.abort(); const a = await w.fetch(new Request('https://x/', { method: 'POST', body, headers: { 'content-length': String(Buffer.byteLength(body)) } }), o); await r.fulfill({ status: a.status, headers: Object.fromEntries(a.headers), body: await a.text() }); });
  o.altri = async l => { let i = 0; for (const [nome, punti] of l) o.DB.s.prepare('INSERT INTO punteggi VALUES (?,?,?,?,?,?,?)').run('sfida', 'altro' + i++, nome, punti, 'Ondata 9', 'normale', i); }; return o;
}
const calma = p => p.waitForFunction(() => CO.stato != 'attesa' && !CO.invio), prepara = p => p.evaluate(() => { only(() => false); clearFoes(); Q.won = true; albo.sfida = [{ id: 'a', nome: 'Lince', punti: 700, esito: 'Ondata 6', liv: 'normale', quando: 1 }]; });
const posti = p => p.evaluate(() => [...$('posti').children].map(l => [l.querySelector('b').textContent, l.querySelector('strong').textContent, l.classList.contains('mia')]));

module.exports = prova => [

  prova('classifica comune: finché non si partecipa non parte nessun nome e nessun punteggio', async p => {
    const o = await collega(p); await o.altri([['Falco', 900]]); await prepara(p); await p.evaluate(() => { chiamati('Lince'); apriClassifica(null, 'sfida'); }); assert.equal(o.richieste.length, 0); await p.click('#doveAlbo [data-v=tutti]'); await calma(p);
    assert.deepEqual(o.richieste, [{ azione: 'leggi', tipo: 'sfida' }]); assert.deepEqual(await posti(p), [['Falco', '900', false]]); assert.ok(await p.isVisible('#partecipa')); assert.match(await p.textContent('#invitoCo'), /visibili a chiunque.*soprannome/);
    await p.evaluate(() => { chiudiClassifica(); victory(); }); await p.waitForTimeout(100); assert.equal(o.richieste.length, 1);
  }),

  prova('classifica comune: chi partecipa compare fra gli altri, il punteggio nuovo parte da solo e si può togliere tutto', async p => {
    const o = await collega(p); await o.altri([['Falco', 900], ['Gufo', 100]]); await prepara(p); await p.evaluate(() => { chiamati(''); apriClassifica(null, 'sfida'); }); await p.click('#doveAlbo [data-v=tutti]'); await calma(p); await p.click('#partecipa'); assert.match(await p.textContent('#statoCo'), /Prima scrivi un nome/); assert.ok(o.richieste.every(r => r.azione == 'leggi'));
    await p.evaluate(() => { albo.sfida[0].nome = 'Lince'; chiamati('Lince'); }); await p.click('#partecipa'); await calma(p); assert.deepEqual(await posti(p), [['Falco', '900', false], ['Lince', '700', true], ['Gufo', '100', false]]); assert.match(await p.textContent('#statoCo'), /2° posto con 700/);
    await p.evaluate(() => { chiudiClassifica(); albo.sfida.unshift({ id: 'b', nome: 'Lince', punti: 1200, esito: 'Ondata 8', liv: 'normale', quando: 2 }); apriClassifica(null, 'sfida'); }); await calma(p); assert.equal((await posti(p))[0][0], 'Lince'); const n = o.richieste.length; await p.evaluate(() => leggiComune()); await calma(p); assert.equal(o.richieste.length, n + 1, 'lo stesso punteggio non si rimanda'); assert.ok(await p.evaluate(() => JSON.parse(localStorage.getItem(COMUNE)).si));
    await p.click('#esciCo'); await p.waitForFunction(() => !CO.si && CO.stato == ''); assert.deepEqual((await posti(p)).map(l => l[0]), ['Falco', 'Gufo']); assert.equal(o.DB.s.prepare("SELECT COUNT(*) n FROM punteggi WHERE nome = 'Lince'").get().n, 0);
  }),

  prova('classifica comune: senza rete lo dice, il gioco va avanti e il punteggio parte quando la rete torna', async p => {
    const o = await collega(p); o.giu = true; await prepara(p); await p.evaluate(() => { chiamati('Lince'); Object.assign(CO, { si: true, chiave: nuovaChiave() }); apriClassifica(null, 'sfida'); vediTutti(true); }); await calma(p); assert.match(await p.textContent('#statoCo'), /Non riesco a collegarmi/); o.giu = false; await p.click('#riprovaCo'); await calma(p); assert.deepEqual(await posti(p), [['Lince', '700', true]]);
    await p.click('#doveAlbo [data-v=qui]'); assert.equal((await posti(p)).length, 1); await p.click('#chiudiClass'); assert.equal(await p.evaluate(() => fermo), '');
  }),

  prova('classifica comune: sul telefono si legge tutta e i pulsanti si toccano', async p => {
    const o = await collega(p); await o.altri(Array.from({ length: 40 }, (_, i) => ['Nome lunghissim', 3000000 - i])); await prepara(p); for (const [width, height] of [[390, 780], [852, 393], [320, 568]]) {
      await p.setViewportSize({ width, height }); await p.evaluate(() => { chiamati('Lince'); apriClassifica(null, 'sfida'); vediTutti(true); }); await calma(p); assert.deepEqual(await p.evaluate(() => [$('posti').children.length, $('classifica').scrollWidth <= innerWidth, [...document.querySelectorAll('#classifica button')].filter(b => b.offsetParent).every(b => { const q = b.getBoundingClientRect(); return q.height >= 43 && q.right <= innerWidth; })]), [30, true, true], `${width}`); await p.evaluate(() => chiudiClassifica());
    } await p.evaluate(() => { apriClassifica(null, 'sfida'); }); await p.tap('#partecipa'); await calma(p); assert.match(await p.textContent('#statoCo'), /41° posto.*primi trenta/);
  }, true),

  prova('contatore: conta la partita nuova, la sfida e il giorno una volta sola, senza dire chi gioca', async p => {
    const o = await collega(p), attesa = n => p.waitForTimeout(150).then(() => assert.equal(o.richieste.length, n)); await p.evaluate(() => { salva(); contaUna('nuove'); }); await attesa(0);   // nelle prove tace
    await p.evaluate(() => { window.__manual = false; chiamati('Lince'); only(() => false); clearFoes(); stats.t = 5; salva(); }); await attesa(0); o.giu = true; await p.evaluate(() => { stats.t = 30; salva(); }); await attesa(1); assert.equal(await p.evaluate(() => NUMERI.giorno), ''); o.giu = false;
    await p.evaluate(() => { NUMERI.inViaggio = false; salva(); salva(); }); await attesa(2); await p.evaluate(() => { NUMERI.inViaggio = false; salva(); }); await attesa(2); await p.evaluate(() => { rileggi(() => {}); chiudiStoria(); }); await attesa(2); await p.evaluate(() => { apriStoria(); chiudiStoria(); Q.won = true; apriSfida(); }); await attesa(4);
    assert.deepEqual(o.richieste.slice(1), [{ azione: 'conta', cosa: 'giocatori' }, { azione: 'conta', cosa: 'nuove' }, { azione: 'conta', cosa: 'sfide' }]); assert.equal(o.DB.s.prepare('SELECT SUM(n) n FROM conteggi').get().n, 3);
  })
];
