// Prove della partita in due: due pagine del gioco vero collegate dalla stanza vera, fatta girare qui

const assert = require('node:assert/strict'), { apri } = require('./aiuti.js'), { stanzeFinte } = require('./stanza-finta.js');

/* collega una pagina alle stanze: il WebSocket del gioco diventa uno finto che arriva al codice di servizio/stanza.mjs. giu: rete assente */
async function collega(p, env, apriPorta, rete) {
  const prese = new Map();
  await p.exposeFunction('presaApri', async (id, url) => {
    if (rete.giu) return void p.evaluate(i => __prese[i].chiudi(1006), id).catch(() => { }); const r = await apriPorta(new Request(url.replace(/^ws/, 'http'), { headers: { upgrade: 'websocket' } }), env), w = r.webSocket; prese.set(id, w);
    const manda = m => { const v = p.evaluate(([i, m]) => __prese[i]?.arriva(m), [id, m]).catch(() => { }).then(() => rete.volo.delete(v)); rete.volo.add(v); }, chiudi = c => { p.evaluate(([i, c]) => __prese[i]?.chiudi(c), [id, c]).catch(() => { }); }; w.suMessaggio = manda; w.suChiusura = chiudi; w.arrivati.splice(0).forEach(manda); if (w.chiusa) chiudi(w.chiusa[0]); rete.cadi.push([p, () => { w.close(1006); chiudi(1006); }]);
  });
  await p.exposeFunction('presaManda', (id, m) => { rete.lungo = Math.max(rete.lungo, m.length); rete.n++; const w = prese.get(id); if (w?.readyState == 1) w.send(m); }); await p.exposeFunction('presaChiudi', id => prese.get(id)?.close(1000));
  await p.evaluate(() => { window.__prese = []; window.WebSocket = class { constructor(url) { this.id = __prese.push(this) - 1; this.readyState = 0; this.bufferedAmount = 0; presaApri(this.id, url); } arriva(data) { if (this.readyState > 1) return; this.readyState = 1; this.onmessage?.({ data }); } chiudi(code) { if (this.readyState == 3) return; this.readyState = 3; this.onclose?.({ code }); } send(m) { presaManda(this.id, m); } close() { this.readyState = 3; presaChiudi(this.id); } }; });
}
/* a: chi apre la stanza   b: l'ospite */
async function prepara(a) {
  const { Stanza, apriPorta, LIMITI } = await import('../servizio/stanza.mjs'); LIMITI.svelto = 1e6;   // qui il tempo corre più del vero: i messaggi di sei secondi arrivano in uno
  const env = { STANZE: stanzeFinte(Stanza) }, rete = { giu: false, volo: new Set(), cadi: [], lungo: 0, n: 0 }, chiusure = [], { p: b, fine } = await apri(a.context().browser(), { after: f => chiusure.push(f) }); await collega(a, env, apriPorta, rete); await collega(b, env, apriPorta, rete);
  const fuori = async () => { fine(); for (const f of chiusure) await f(); await b.context().close().catch(() => { }); };
  /* fa passare il tempo su tutti e due, un poco per volta, lasciando arrivare i messaggi */
  const insieme = async (s, passo = .1) => { for (let i = 0; i < s / passo; i++) { await Promise.all([a, b].map(p => p.evaluate(n => run(n), passo))); await new Promise(r => setTimeout(r, 4)); await Promise.all(rete.volo); } };
  return { a, b, env, rete, insieme, fuori };
}
async function unisci(a, prima) {
  const o = await prepara(a); if (prima) await prima(o); await a.evaluate(() => { apriCoppia(); }); await a.click('#creaDue'); await a.waitForFunction(() => FILO.stato == 'aperto'); const codice = await a.textContent('#lettere'); assert.match(codice, /^[A-Z]{4}$/);
  await o.b.evaluate(() => apriCoppia()); await o.b.fill('#codiceDue', codice.toLowerCase()); await o.b.click('#entraDue button'); await o.b.waitForFunction(() => DU.on); await a.waitForFunction(() => DU.on); return { ...o, codice };
}
const con = (f, prima) => async a => { const o = await unisci(a, prima); try { await f(o); } finally { await o.fuori(); } };
const tutti = (o, f, x) => Promise.all([o.a.evaluate(f, x), o.b.evaluate(f, x)]);
/* caverne senza ragni, colonia tranquilla */
const calma = o => tutti(o, () => { only(() => false); clearFoes(); H.hurt = 0; });

module.exports = prova => [

  prova('in due: il codice sbagliato si spiega, quello giusto porta l’ospite nel mondo di chi ha aperto la stanza', async a => {
    const o = await prepara(a); try {
      const { b } = o; await b.evaluate(() => apriCoppia()); await b.fill('#codiceDue', 'zzzz'); await b.click('#entraDue button'); await b.waitForFunction(() => /Non trovo/.test($('comeDue').textContent)); assert.equal(await b.evaluate(() => DU.on), false);
      await a.evaluate(() => { C.ore = 777; C.n = 4; place('mortaio', 14, 9, false); H.relic = true; relic.visible = false; apriCoppia(); }); await a.click('#creaDue'); await a.waitForFunction(() => FILO.stato == 'aperto'); const c = await a.textContent('#lettere'); await b.fill('#codiceDue', c); await b.click('#entraDue button'); await b.waitForFunction(() => DU.on); await o.insieme(1);
      const s = await b.evaluate(() => ({ n: C.n, m: sites.some(s => s.kind == 'mortaio'), r: H.relic, fermo, view, altra: insieme(), socia: socia.visible, nome: $('comeDue').textContent })); assert.equal(s.n, 4); assert.ok(s.m && s.r && s.altra && s.socia); assert.equal(s.fermo, ''); assert.equal(s.view, 'cave');
      assert.ok(o.rete.lungo < 60000, `messaggio più lungo: ${o.rete.lungo}`);
    } finally { await o.fuori(); }
  }),

  prova('in due: l’ospite ritrova la sua partita quando esce e il suo salvataggio non cambia', con(async ({ a, b, insieme }) => {
    await insieme(6, .25); const s = await b.evaluate(() => JSON.parse(localStorage.getItem('xenogenesi-partita')).C.ore); assert.ok(s < 60, `salvati ${s}`); assert.ok(await b.evaluate(() => C.ore > 800)); await b.evaluate(() => $('esciDue').click()); const r = await b.evaluate(() => ({ on: DU.on, ore: C.ore, n: C.n, stato: FILO.stato })); assert.equal(r.on, false); assert.equal(r.n, 0); assert.ok(r.ore < 60); assert.equal(r.stato, '');
    await a.waitForFunction(() => !DU.on); assert.ok(await a.evaluate(() => C.ore > 800 && grottaMia() && !socia.visible));
  }, async ({ a, b }) => { await a.evaluate(() => { C.ore = 900; C.n = 3; }); await b.evaluate(() => { C.ore = 33; }); })),

  prova('in due: ci si vede muovere, e i ragni sono gli stessi', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); await a.evaluate(() => { stand(-3, -8); }); await b.evaluate(() => { stand(3, -6); }); await insieme(1); const [x, y] = await Promise.all([a.evaluate(() => [AL.p.x, AL.p.z, H.p.x, H.p.z]), b.evaluate(() => [AL.p.x, AL.p.z, H.p.x, H.p.z])]); assert.ok(Math.hypot(x[0] - y[2], x[1] - y[3]) < 1.2, `${x} ${y}`); assert.ok(Math.hypot(y[0] - x[2], y[1] - x[3]) < 1.2);
    const elenco = p => p.evaluate(() => bugs.map(b => [b.id, b.kind, Math.round(b.x), Math.round(b.z)]).sort((a, b) => a[0] - b[0])); await tutti(o, () => { H.hurt = 99; }); await insieme(2); const [l, m] = [await elenco(a), await elenco(b)]; assert.deepEqual(m.map(r => r.slice(0, 2)), l.map(r => r.slice(0, 2))); for (let i = 0; i < l.length; i++) assert.ok(Math.hypot(l[i][2] - m[i][2], l[i][3] - m[i][3]) < 3.2, `${l[i]} / ${m[i]}`); assert.ok(l.length > 5);
  })),

  prova('in due: i colpi dell’ospite abbattono un ragno su tutti e due i telefoni, e i punti vanno a tutti e due', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); await tutti(o, () => { H.hurt = 99; }); await a.evaluate(() => { only(() => false); clearFoes(); stand(4, 2); const q = hatch('straziatore', 0, floorH(0, -8), -8, 0, 'terra'); q.hp = 2; }); await b.evaluate(() => stand(0, 0)); await insieme(.8); assert.equal(await b.evaluate(() => bugs.length), 1);
    const p = await Promise.all([a, b].map(p => p.evaluate(() => AR.punti))); await b.evaluate(() => { strike(bugs[0], 5, 0, -1); }); await insieme(.8); assert.deepEqual(await Promise.all([a, b].map(p => p.evaluate(() => bugs.length))), [0, 0]); const d = await Promise.all([a, b].map(p => p.evaluate(() => AR.punti))); assert.ok(d[0] > p[0] && d[1] > p[1], `${p} ${d}`);
  })),

  prova('in due: i ragni inseguono la più vicina e il colpo ferisce lei, non l’altra', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); await a.evaluate(() => { only(() => false); clearFoes(); stand(3, 4); const q = hatch('straziatore', -2, floorH(-2, -12), -12, 0, 'caccia'); q.hp = 999; }); await b.evaluate(() => { stand(-2, -8); H.hurt = 0; }); const v = await Promise.all([a, b].map(p => p.evaluate(() => H.hp))); await insieme(4); const w = await Promise.all([a, b].map(p => p.evaluate(() => H.hp))); assert.equal(w[0], v[0]); assert.ok(w[1] < v[1], `ospite ${v[1]} → ${w[1]}`);
  })),

  prova('in due: quando chi muove le caverne sale alla colonia, le prende chi resta', con(async o => {
    const { a, b, insieme } = o; await insieme(.6); assert.deepEqual(await tutti(o, () => DU.guida), [true, false]); const n = await b.evaluate(() => bugs.length); await a.evaluate(() => { setView('colony'); }); await b.evaluate(() => { H.hurt = 99; }); await insieme(1); assert.deepEqual(await tutti(o, () => DU.guida), [false, true]); assert.equal(await b.evaluate(() => bugs.length), n);
    assert.ok(await a.evaluate(() => AL.sotto && view == 'colony' && !tuttiSotto())); await a.evaluate(() => { setView('cave'); H.hurt = 99; }); await insieme(1); assert.deepEqual(await tutti(o, () => DU.guida), [false, true]); assert.equal(await a.evaluate(() => bugs.length), await b.evaluate(() => bugs.length));
  })),

  prova('in due: chi cade può essere rialzato; se cadono tutte e due si riparte', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); await calma(o); await a.evaluate(() => stand(0, 0)); await b.evaluate(() => { stand(1, -1); }); await insieme(.4); await b.evaluate(() => { H.hurt = 0; H.hp = .5; hurt(1); }); assert.ok(await b.evaluate(() => H.down > 15)); await insieme(3.2); const s = await b.evaluate(() => [H.down, H.hp]); assert.equal(s[0], 0); assert.equal(s[1], 2);
    await tutti(o, () => { H.hurt = 0; H.hp = .5; hurt(1); }); await insieme(4); assert.deepEqual(await tutti(o, () => H.down === 0 && H.hp > 2), [true, true]);
  })),

  prova('in due: la reliquia e quello che si trova valgono per tutti e due', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); await calma(o); await b.evaluate(() => { H.relic = true; relic.visible = false; PA.casse.add(2); AV.note.add(1); incassa(50); }); const ore = await a.evaluate(() => C.ore); await insieme(1); const s = await a.evaluate(() => [H.relic, relic.visible, PA.casse.has(2), AV.note.has(1), C.ore]); assert.deepEqual(s.slice(0, 4), [true, false, true, true]); assert.ok(s[4] > ore + 49 && s[4] < ore + 60, `${ore} → ${s[4]}`); assert.ok(Math.abs(await b.evaluate(() => C.ore) - s[4]) < 3);
  })),

  prova('in due: dalla colonia l’ospite costruisce, addestra e muove le truppe nella partita dell’altro', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); await tutti(o, () => { clearFoes(); H.hurt = 99; }); await b.evaluate(() => setView('colony')); await insieme(.6); const n = await a.evaluate(() => [sites.length, crew.length]);
    await b.evaluate(() => { plan('turret'); buildAt({ x: 14, z: -11 }); annulla(); addestra('fante'); }); await insieme(1); assert.deepEqual(await tutti(o, () => [sites.length, crew.length]), [[n[0] + 1, n[1] + 1], [n[0] + 1, n[1] + 1]]);
    await b.evaluate(() => { crew.forEach(u => u.sel = true); order({ x: -14, z: -14 }); }); await insieme(5, .2); const d = await tutti(o, () => crew.filter(u => Math.hypot(u.x + 14, u.z + 14) < 8).length); assert.ok(d[0] > 4 && d[1] > 4, `${d}`);
    await b.evaluate(() => { const s = sites.at(-1); sali(s); }); await insieme(1); assert.deepEqual(await tutti(o, () => sites.at(-1).liv), [2, 2]); await b.evaluate(() => smonta(sites.at(-1))); await insieme(1); assert.deepEqual(await tutti(o, () => sites.length), [n[0], n[0]]);
  }, async ({ a }) => a.evaluate(() => { C.ore = 2000; passo = 9; }))),

  prova('in due: l’ospite vede l’ondata, e i ragni e i soldati che cadono sono gli stessi', con(async o => {
    const { a, b, insieme } = o; await insieme(.4); await tutti(o, () => { H.hurt = 99; setView('colony'); }); await a.evaluate(() => { C.wave = .1; }); await insieme(14, .2); const s = await tutti(o, () => [C.n, foes.length, crew.length, Math.round(C.hp)]); assert.equal(s[0][0], 1); assert.equal(s[1][0], 1); assert.ok(Math.abs(s[0][1] - s[1][1]) < 3, `${s}`); assert.ok(Math.abs(s[0][2] - s[1][2]) < 2, `${s}`); assert.ok(Math.abs(s[0][3] - s[1][3]) < 5);
    assert.ok(await b.evaluate(() => foes.concat(crew).every(u => u.id)));
  })),

  prova('in due: la Matriarca si batte insieme e cade su tutti e due i telefoni', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); await tutti(o, () => { H.hurt = 1e4; }); await insieme(1); await tutti(o, () => { stand(0, -69); only(b => !1); }); await insieme(6); const s = await tutti(o, () => [Q.on, queen?.st, Math.round(queen.x), Math.round(queen.z)]); assert.ok(s[0][0] && s[1][0], `${s}`); assert.ok(Math.hypot(s[0][2] - s[1][2], s[0][3] - s[1][3]) < 5, `${s}`);
    const hp = await a.evaluate(() => queen.hp); await b.evaluate(() => woundQueen(8, 'occhio', 0, -1)); await insieme(.6); assert.ok(await a.evaluate(() => queen.hp) < hp); for (let i = 0; i < 3; i++) { await b.evaluate(() => woundQueen(900, 'occhio', 0, -1)); await insieme(.8); } await insieme(1); assert.deepEqual(await tutti(o, () => Q.won), [true, true]); await insieme(9, .2); assert.deepEqual(await tutti(o, () => [!!queen, $('win').hidden]), [[false, false], [false, false]]);
  }, async ({ a }) => a.evaluate(() => { only(() => false); H.relic = H.caldo = true; relic.visible = false; H.open = 1; gate = 1; }))),

  prova('in due: il portale porta con sé il compagno e i fari valgono per tutti e due', con(async o => {
    const { a, b, insieme } = o; await insieme(.6); await tutti(o, () => { H.hurt = 1e4; }); await b.evaluate(() => attraversa()); await insieme(1); assert.deepEqual(await tutti(o, () => [mondo, view, pagina]), [[2, 'cave', -1], [2, 'cave', -1]]); const n = await tutti(o, () => bugs.length); assert.equal(n[0], n[1]); assert.ok(n[0] > 3);
    await b.evaluate(() => { PN.fari[0] = .99; stand(FARI[0].x, FARI[0].z); }); await insieme(.6); assert.ok(await a.evaluate(() => PN.fari[0] >= 1)); await insieme(.5); const m = await tutti(o, () => bugs.length); assert.equal(m[0], m[1]); assert.ok(m[0] > n[0]);
  }, async ({ a }) => a.evaluate(() => { H.relic = H.caldo = true; H.open = 1; Q.won = true; relic.visible = false; }))),

  prova('in due: se la rete cade si ricollega da solo, e intanto la colonia dell’ospite aspetta', con(async o => {
    const { a, b, rete, insieme } = o; await insieme(.5); await calma(o); rete.giu = true; rete.cadi.findLast(([p]) => p == b)[1](); await b.waitForFunction(() => FILO.stato == 'caduto'); await insieme(4, .25); assert.deepEqual(await tutti(o, () => AL.qui), [false, false]);
    const ore = await b.evaluate(() => C.ore); await insieme(1); assert.equal(await b.evaluate(() => C.ore), ore); await b.evaluate(() => { H.rampino = true; }); rete.giu = false; await b.waitForFunction(() => FILO.stato == 'aperto', null, { timeout: 15000 }); await insieme(1); assert.deepEqual(await tutti(o, () => AL.qui && DU.on), [true, true]); assert.ok(await a.evaluate(() => H.rampino)); assert.ok(await b.evaluate(() => C.ore) > ore);
  })),

  prova('in due: se la colonia cade si riparte insieme, e l’ospite resta dov’era', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); await calma(o); await b.evaluate(() => { stand(2, -9); H.hurt = 99; }); await insieme(.4); await a.evaluate(() => { C.hp = 0; fall(); }); await insieme(.6); assert.match(await b.textContent('#msg'), /colonia è caduta/i); const ep = await b.evaluate(() => DU.ep); await a.evaluate(() => riparti()); await insieme(1); const s = await b.evaluate(() => [DU.ep, C.hp, Math.round(H.p.x), Math.round(H.p.z), view, DU.on]); assert.equal(s[0], ep + 1); assert.ok(s[1] > 90); assert.deepEqual(s.slice(2), [2, -9, 'cave', true]);
  })),

  prova('in due: con il menu aperto il mondo va avanti ma nessuno ti colpisce; la versione nuova aspetta la fine', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); const t = await b.evaluate(() => { H.hurt = 0; pausa(); return time; }); await insieme(1); const s = await b.evaluate(t => ({ va: time > t, colpita: hurt(1), titolo: $('fermo').textContent, due: $('apriDue').textContent, liv: getComputedStyle($('livello')).display, qui: AL.qui }), t); assert.ok(s.va && s.qui); assert.equal(s.colpita, false); assert.equal(s.titolo, 'Il gioco continua'); assert.match(s.due, /In due con/); assert.equal(s.liv, 'none');
    await a.evaluate(() => { AG.pronta = true; AG.conto = 99; pausa(); }); await insieme(.5); assert.equal(await a.evaluate(() => AG.via), false);
  })),

  prova('in due: dalla colonia si manda energia a chi esplora', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); await calma(o); await a.evaluate(() => { setView('colony'); passo = 9; C.ore = 200; }); await b.evaluate(() => { H.hp = 1; }); await insieme(1); assert.ok(await a.isVisible('#pAi')); await a.click('#pAi'); await insieme(.6); assert.equal(await b.evaluate(() => H.hp), 3); assert.ok(await a.evaluate(() => C.ore < 175)); assert.match(await a.textContent('#pAi'), /\d/);
  })),

  prova('in due: chi apre il link dell’invito trova il codice già scritto', async p => {
    await p.evaluate(() => { apriCoppia(); FILO.codice = 'LUPO'; }); const url = await p.evaluate(async () => { let u; navigator.share = async d => { u = d.url; }; await $('invitaDue').onclick(); return u; }); assert.match(url, /\?stanza=LUPO$/); await p.goto(p.url().split('?')[0] + new URL(url).search); await p.waitForFunction(() => window.__x && document.getElementById('load').hidden);
    const r = await p.evaluate(() => { if (pagina >= 0) chiudiStoria(); if (fermo == 'ripresa') chiudiRipresa(); for (let i = 0; i < 9; i++) __x.step(1 / 60); return [fermo, $('codiceDue').value, location.search, FILO.stato]; }); assert.deepEqual(r, ['coppia', 'LUPO', '', '']);
  }),

  prova('in due: un messaggio rovinato non rompe la partita', con(async o => {
    const { a, b, insieme } = o; await insieme(.5); const r = await tutti(o, () => {
      const a = [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 5, 5, 0, 1, 'raggio', 0, 0], giro = x => ascolto.messaggio({ t: 'giro', ep: DU.ep, giro: DU.giro, gu: 0, a, ...x }); const ko = [];
      for (const x of [{ a: null }, { a: ['x'] }, { a: a.map(() => null) }, { ev: 5 }, { ev: [null, 1, { e: 'constructor' }, { e: 'toString' }, { e: 'colpo' }, { e: 'sparo', a: 'x' }, { e: 'sparo', a: 'raggio', p: [1], v: 'z' }, { e: 'ordine', k: 'constructor', a: [] }, { e: 'ordine', k: 'costruisci', a: ['toString', 1, 1] }, { e: 'ordine', k: 'addestra', a: [null] }, { e: 'preda', k: 'zzz' }, { e: 'sputo' }, { e: 'rete' }, { e: 'spento', i: 99 }, { e: 'bava', i: -1 }, { e: 'finale', k: 'x' }, { e: 'regina', n: 'a' }, { e: 'mondo', m: 7 }, { e: 'lento' }] }, { k: [null, ['a'], [1, null]] }, { b: { h: [1, 2] } }, { b: 7 }, { g: { m: 1, l: 1 } }, { g: { m: 1, l: [1], r: [null, [1, 'x']], s: [null], q: [1] } }, { c: { c: [null], f: [] } }, { d: 'x' }]) try { giro(x); } catch (e) { ko.push(JSON.stringify(x).slice(0, 60) + e.message); }
      for (const m of [{}, { t: 'giro' }, { t: 'ciao', nome: { a: 1 }, ep: DU.ep }]) try { ascolto.messaggio(m); } catch (e) { ko.push(e.message); } return [ko, DU.on, Number.isFinite(H.p.x) && Number.isFinite(C.ore) && Number.isFinite(H.hp)]; });
    assert.deepEqual(r, [[[], true, true], [[], true, true]]); await insieme(.5);
  })),
];
