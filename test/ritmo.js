// Prove del ritmo: il passo lungo, gli agguati a chi cammina in pace, il cerchio che riporta all'ingresso delle grandi caverne

const assert = require('node:assert/strict');

module.exports = prova => [

  prova('ritmo: dove non c’è pericolo si allunga il passo, e un ragno vicino lo spegne', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); resetRitmo(); stand(0, 4); H.v.set(0, 0, 0); H.yaw = 0; const v = () => +Math.hypot(H.v.x, H.v.z).toFixed(1), o = {}, gira = s => { for (let i = 0; i < s * 60; i++) { if (H.p.z < -14) H.p.z = 2; __x.step(1 / 60); } };
      keys.KeyW = true; gira(1); o.subito = v(); gira(3); o.pace = v(); RT.vuoto = 0; H.p.z = 2; __x.step(1 / 60); H.ground = true; jump(); run(.05); o.salto = v(); gira(4); const b = hatch('straziatore', 0, floorH(0, -8), -8, 0, 'terra'); H.p.z = 2; H.hurt = 1e9; for (let i = 0; i < 50; i++) { H.p.z = 2; __x.step(1 / 60); } o.ragno = v(); keys.KeyW = false; return o;
    });
    assert.ok(Math.abs(r.subito - 6.5) < .3 && r.pace > 8.5 && r.salto < 6.8 && r.ragno < 6.9, JSON.stringify(r));
  }),

  prova('ritmo: chi cammina a lungo in pace trova un agguato davanti, che si annuncia e non va mai oltre il numero stabilito', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); resetRitmo(); GU.passo = LEZIONI.length; Object.assign(H, { hp: 6, hurt: 1e9 }); stand(0, 4); H.yaw = 0; const o = { volte: 0 }; keys.KeyW = true;
      const avanti = s => { for (let i = 0; i < s * 60; i++) { if (H.p.z < -13) H.p.z = 4; H.hurt = 1e9; const n = bugs.length; __x.step(1 / 60); if (bugs.length > n) { o.volte++; o.primo ??= [bugs.length, +(Math.min(...bugs.map(b => Math.hypot(b.x - H.p.x, b.z - H.p.z)))).toFixed(0), bugs.every(b => b.air && b.y > 3)]; only(() => false); } } };
      avanti(7); o.presto = o.volte; avanti(9); o.dopo = o.volte; RT.agguati = AGGUATO.quanti; RT.vuoto = 0; avanti(60); o.fine = o.volte; keys.KeyW = false; return o;
    });
    assert.equal(r.presto, 0); assert.equal(r.dopo, 1, JSON.stringify(r)); assert.equal(r.fine, 1); assert.ok(r.primo[0] == 2 && r.primo[1] >= 8 && r.primo[2], JSON.stringify(r));
  }),

  prova('ritmo: nessun agguato mentre si impara, a corto di energia o dopo la Matriarca', async p => {
    const r = await p.evaluate(() => {
      const caso = f => { only(() => false); clearFoes(); resetRitmo(); GU.passo = LEZIONI.length; Object.assign(H, { hp: 6, hurt: 0 }); stand(0, 2); H.yaw = 0; f(); RT.vuoto = 99; keys.KeyW = true; for (let i = 0; i < 40; i++) __x.step(1 / 60); keys.KeyW = false; return bugs.length; };
      const o = [caso(() => {}), caso(() => { H.hp = 1.5; }), caso(() => { GU.passo = 0; })]; o.push(caso(() => { Q.won = true; })); return o;
    });
    assert.deepEqual(r, [2, 0, 0, 0]);
  }),

  prova('ritmo: il cerchio si accende quando si prende il dono e riporta all’ingresso, sulla grotta', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); const o = [];
      for (const c of CERCHI) { c.q.piena = true; if (c.q.pelle) { c.q.aperta = 1; c.q.porta = 1; } const su = () => { H.p.set(c.x, c.y + .1, c.z); H.v.set(0, 0, 0); H.q = c.q; run(.1); return H.q == c.q; }; const prima = su(); if (c.q.n == 3) H.spore = true; else H.stivali = true; const [px, pz] = posto(c.q, c.q.L - 6), libero = Math.hypot(px - c.x, pz - c.z) > 3; su(); run(.5); o.push([prima, libero, !H.q, Math.abs(H.p.z - c.q.z0) < 1, Math.abs(H.p.x) < c.q.x0, Math.abs(H.p.y - floorH(H.p.x, H.p.z)) < .1]); } return o;
    });
    assert.deepEqual(r, [[true, true, true, true, true, true], [true, true, true, true, true, true]]);
  }),

  prova('ragni del soffitto: cadendo usano la loro caduta, non quella della Matriarca', async p => {
    const r = await p.evaluate(() => { only(() => false); const b = hatch('straziatore', 3, 0, -12, 0, 'soffitto'); hang(b); drop(b); return [b.vy, b.surf == walkS, b.roll0 === undefined]; }); assert.deepEqual(r, [-1, true, true]);
  })
];
