// Prove dei salvataggi: chiudendo e riaprendo si riprende da dove si era

const assert = require('node:assert/strict');

const riapri = async p => { await p.reload(); await p.waitForFunction(() => window.__x && document.getElementById('load').hidden, null, { timeout: 45000 }); };
const passa = (p, s) => p.evaluate(s => { for (let i = 0; i < s * 60; i++) __x.step(1 / 60); }, s);
const foto = p => p.evaluate(() => ({ view, ore: Math.round(C.ore), hp: Math.round(C.hp), era: C.era, way: C.way, n: C.n, passo, truppe: crew.length, grandi: crew.filter(u => u.big).length, edifici: sites.map(s => `${s.kind} ${s.x} ${s.z}`), nemici: foes.length, x: Math.round(H.p.x), z: Math.round(H.p.z), energia: H.hp, reliquia: H.relic, aperta: H.open >= 1, tana: bugs.filter(b => !b.mother).map(b => b.kind).sort(), kills: stats.kills, falls: stats.falls }));

module.exports = prova => [

  prova('salvataggi: chiudendo e riaprendo si ritrova la stessa partita', async p => {
    await p.evaluate(() => { swap(); run(3); clearFoes(); C.ore = 700; const t = consiglia('turret'); C.plan = { k: 'turret', c: 100 }; buildAt(t); $('bSo').click(); H.relic = true; relic.visible = false; evo(); evolve('scientifica'); C.n = 4; C.hp = 73; passo = 3; rise('colosso', 22, -14); swap(); run(3); strike(bugs[0], 99, 0, 1); H.hp = 4; stand(1, -14); H.yaw = .7; run(6); });
    const prima = await foto(p); await p.evaluate(() => salva()); await riapri(p);
    assert.ok(await p.locator('#ripresa').isVisible(), 'non propone di riprendere'); assert.ok(!await p.locator('#storia').isVisible()); assert.match(await p.locator('#ripresa').innerText(), /ondata 4/i);
    const fermo = await p.evaluate(() => [C.ore, stats.t]); await passa(p, 1); assert.deepEqual(await p.evaluate(() => [C.ore, stats.t]), fermo, 'il mondo va avanti prima di riprendere');
    await p.click('#riprendi'); assert.deepEqual(await foto(p), prima); await passa(p, 2); assert.ok(await p.evaluate(() => !$('ripresa').offsetParent && stats.t > 1 && R.getContext().getError() == 0));
  }),

  prova('salvataggi: si salva da solo giocando e quando si esce', async p => {
    const letto = () => p.evaluate(() => JSON.parse(localStorage.getItem('xenogenesi-partita'))?.stats?.t ?? -1); await p.evaluate(() => run(12)); const a = await letto(); assert.ok(a > 5, `salvato a ${a} secondi`);
    await p.evaluate(() => { run(1); dispatchEvent(new Event('pagehide')); }); assert.ok(await letto() > a);
  }),

  prova('salvataggi: durante lo scontro si riparte dalla membrana con la Matriarca ferita', async p => {
    await p.evaluate(() => { sala(0, -75, 2); run(.5); salva(); }); await riapri(p); await p.click('#riprendi'); await passa(p, 1);
    const s = await p.evaluate(() => ({ z: H.p.z, fase: queen?.phase, vita: queen?.hp / queen?.s.vita, on: Q.on, gate, porta: DOOR })); assert.ok(s.z > s.porta + 3 && s.z < s.porta + 8, `z ${s.z}`); assert.equal(s.fase, 2); assert.ok(Math.abs(s.vita - 2 / 3) < .01); assert.equal(s.on, false); assert.equal(s.gate, 1);
  }),

  prova('salvataggi: mai in mezzo all’acido, né con la colonia già persa', async p => {
    await p.evaluate(() => { stand(-1.4, -30.2); C.hp = 1; C.wave = .5; salva(); }); await riapri(p); await p.click('#riprendi'); const s = await p.evaluate(() => [pool(H.p.z), C.hp, C.wave]); assert.equal(s[0], 0); assert.ok(s[1] >= 40 && s[2] >= 10, s.join());
  }),

  prova('salvataggi: ricominciare chiede conferma e riparte dalla storia', async p => {
    await p.evaluate(() => { C.n = 9; run(6); }); await riapri(p); await p.click('#dacapo'); assert.ok(await p.locator('#ripresa').isVisible()); await p.click('#ripensaci'); await p.click('#dacapo'); await p.click('#sicuro');
    assert.ok(await p.locator('#storia').isVisible()); await p.click('#salta'); assert.equal(await p.evaluate(() => C.n), 0);
  }),

  ...[['tagliato o vuoto', ['{"v":1', '{"v":1,"C":null}']], ['di un’altra versione o con valori sbagliati', ['{"v":999}', '{"v":1,"view":"cave","C":{"ore":"x"},"H":{},"crew":[["a"]]}']]].map(([nome, rovinati]) => prova(`salvataggi: un salvataggio ${nome} non blocca il gioco`, async p => {
    for (const s of rovinati) { await p.evaluate(s => { fermo = 'ripresa'; localStorage.setItem('xenogenesi-partita', s); }, s); await riapri(p); assert.ok(await p.locator('#storia').isVisible(), s); }
  })),

  prova('salvataggi: con la memoria spenta si gioca lo stesso', async p => {
    await p.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('vietato'); } }); }); await riapri(p); await p.click('#salta'); await passa(p, 12); assert.ok(await p.evaluate(() => stats.t > 10));
  })
];
