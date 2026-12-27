// Prove delle nuove zone: cripta con il rampino, galleria alta con la tuta, fondo acido con le celle di energia

const assert = require('node:assert/strict');

/* porta l'esploratrice dentro una stanza, a u metri dall'imbocco, senza ragni in giro */
const dentro = (p, n, u) => p.evaluate(([n, u]) => { const q = STANZE[n]; only(() => false); H.relic = H.caldo = H.corrente = true; relic.visible = false; q.piena = true; if (!q.aperta) { q.aperta = q.porta = 1; } stand(q.s * (q.x0 + u), q.z0); H.yaw = -q.s * Math.PI / 2; run(.3); }, [n, u]);

module.exports = prova => [

  prova('stanze: la membrana della cripta si apre solo con il raggio termico', async p => {
    const r = await p.evaluate(() => {
      only(() => false); const q = STANZE[0]; q.piena = true; const spara = () => { stand(q.s * 2, q.z0); H.yaw = -q.s * Math.PI / 2; H.pitch = 0; run(.3); firing = true; run(1); firing = false; run(1.5); return q.porta; }, entra = () => { stand(q.s * 4, q.z0); H.yaw = -q.s * Math.PI / 2; keys.KeyW = true; run(3); keys.KeyW = false; return H.p.x * q.s - q.x0; };
      const prima = spara(), fuori = entra(); H.relic = H.caldo = true; const dopo = spara(), interno = entra(); __x.draw(); return { prima, fuori, dopo, interno, errore: R.getContext().getError() };
    });
    assert.equal(r.prima, 0); assert.ok(r.fuori < .2, `entra con la membrana chiusa: ${r.fuori}`); assert.equal(r.dopo, 1); assert.ok(r.interno > 5, `non entra: ${r.interno}`); assert.equal(r.errore, 0);
  }),

  prova('stanze: si trovano rampino, tuta e celle, ognuno al suo posto', async p => {
    for (const n of [0, 1, 2]) { await dentro(p, n, 3); await p.evaluate(n => { const o = STANZE[n].dono; if (n == 2) H.tuta = true; stand(o.x, o.z); H.p.y = o.y; run(.2); }, n); }
    const s = await p.evaluate(() => [H.rampino, H.tuta, H.celle, H.hp, massimo(), document.querySelectorAll('#tanks i').length]); assert.deepEqual(s, [true, true, 3, 9, 9, 9]);
  }),

  prova('rampino: porta alla galleria alta, che a piedi e saltando non si raggiunge', async p => {
    const r = await p.evaluate(() => {
      H.corrente = true; only(() => false); const q = STANZE[1]; q.piena = true; const prova = () => { stand(q.s * 2, q.z0); H.yaw = -q.s * Math.PI / 2; H.pitch = .35; run(.4); }; prova(); keys.KeyW = true; for (let i = 0; i < 6; i++) { jump(); run(.6); } keys.KeyW = false; const saltando = H.p.y;
      prova(); lancia(); run(1.5); const senza = H.p.y; H.rampino = true; prova(); const mira = !!H.gancio; lancia(); run(1.5); return { saltando, senza, mira, con: H.p.y, base: q.base, u: H.p.x * q.s - q.x0 };
    });
    assert.ok(r.saltando < r.base - 1 && r.senza < r.base - 1, JSON.stringify(r)); assert.ok(r.mira, 'nessun aggancio nel mirino'); assert.ok(r.con > r.base - .4 && r.u > .5, JSON.stringify(r));
  }),

  prova('rampino: dentro la galleria serve un secondo aggancio per la tuta', async p => {
    await dentro(p, 1, 9); const r = await p.evaluate(() => { const q = STANZE[1], o = q.dono; H.tuta = H.strappata = false; keys.KeyW = true; for (let i = 0; i < 8; i++) { jump(); run(.6); } keys.KeyW = false; const prima = H.strappata; H.rampino = true; stand(q.s * (q.x0 + 11), q.z0); H.pitch = .3; run(.3); lancia(); run(2.5); return [prima, H.strappata, H.p.y > q.base + 2]; }); assert.deepEqual(r, [false, true, true]);
  }),

  prova('rampino: attraversa il lago agganciandosi agli anelli', async p => {
    const r = await p.evaluate(() => { only(() => false); H.rampino = H.corrente = true; stand(0, -18); H.yaw = 0; H.pitch = .3; run(.3); let lanci = 0, t = 0; keys.KeyW = true; while (t < 8 && H.p.z > -37) { if (H.gancio && !H.tiro && H.gancio.z < H.p.z - 2 && H.gancio.z > -36) { lancia(); lanci++; } __x.step(1 / 60); t += 1 / 60; } keys.KeyW = false; return { z: H.p.z, hp: H.hp, lanci }; });
    assert.ok(r.z <= -36.9 && r.hp == 6 && r.lanci >= 1, JSON.stringify(r));
  }),

  prova('tuta: si cammina nel lago acido e si raggiunge il fondo, senza no', async p => {
    const prova = tuta => p.evaluate(tuta => { newGame(); only(() => false); const q = STANZE[2]; q.piena = true; H.tuta = tuta; stand(0, -19); H.hurt = 0; H.yaw = 0; const ok = go([[0, q.z0], [q.s * (q.x0 + 1), q.z0], [q.s * (q.x0 + 16), q.z0]], 25); return { ok, hp: H.hp, u: H.p.x * q.s - q.x0, testa: H.p.y + 1.8, celle: H.celle }; }, tuta);
    const no = await prova(false), si = await prova(true); assert.ok(!no.ok && no.hp < 6, JSON.stringify(no)); assert.ok(si.ok && si.hp == 6 && si.u > 14, JSON.stringify(si));
    assert.ok(await p.evaluate(() => { stand(0, -28); run(.5); return H.p.y + 1.8 > -.6; }), 'sparisce sotto l’acido'); assert.equal(await p.evaluate(() => { openPool(cave, 0, -5, 2, 5); stand(0, -5); H.hurt = 0; run(1); return H.hp; }), 6);
  }),

  prova('stanze: i ragni le abitano, combattono e non attraversano le pareti', async p => {
    for (const n of [0, 1, 2]) {
      const r = await p.evaluate(n => { newGame(); only(() => false); const q = STANZE[n]; q.aperta = q.porta = 1; H.relic = true; H.tuta = true; stand(q.s * (q.x0 + 1), q.z0); H.yaw = -q.s * Math.PI / 2; run(.2); const nati = bugs.length; stand(q.s * (q.x0 + (n == 2 ? 14 : 8)), q.z0); let fuori = 0, colpi = 0; for (let i = 0; i < 900; i++) { H.hurt = 1; __x.step(1 / 60); for (const b of bugs) { const u = b.x * q.s - q.x0; if (u < 0 || u > q.L || Math.abs(b.z - q.z0) > q.w(u) || b.y < q.base - 3 || b.y > q.base + 9) fuori++; if (b.act == 'colpo') colpi++; } } const vivi = bugs.length; for (const b of [...bugs]) strike(b, 99, 0, 1); run(.2); stand(0, 0); run(.2); stand(q.s * (q.x0 + 1), q.z0); run(.3); return { nati, fuori, colpi, vivi, poi: bugs.filter(b => !b.mother).length }; }, n);
      assert.ok(r.nati >= 3 && r.fuori == 0 && r.colpi > 0, `stanza ${n}: ${JSON.stringify(r)}`); assert.equal(r.poi, 0, 'rinascono');
    }
  }),

  prova('stanze: la telecamera resta nella roccia vuota e l’esploratrice non esce dai muri', async p => {
    for (const n of [0, 1, 2, 3, 4]) { await dentro(p, n, 2); const no = await p.evaluate(n => {
      const q = STANZE[n], no = []; H.tuta = true;
      for (const u of [1, 4, 9, q.L - 3]) for (let a = 0; a < 8; a++) { stand(q.s * (q.x0 + u), q.z0); H.yaw = a * Math.PI / 4; H.pitch = 0; run(.6); const c = cam.position; let sasso = false; const m = new T.Matrix4(), v = V(0, 0, 0); for (let i = 0; i < q.massi.count; i++) { q.massi.getMatrixAt(i, m); if (v.copy(c).applyMatrix4(m.invert()).length() < 1.05) sasso = true; } if (sasso || !vuoto(c.x, c.y, c.z)) no.push(`telecamera ${u} ${a}: ${c.toArray().map(v => v.toFixed(1))}`); keys.KeyW = true; run(1.5); keys.KeyW = false; const U = H.p.x * q.s - q.x0; if (U > q.L || U > 0 && Math.abs(H.p.z - q.z0) > q.w(U) || !Number.isFinite(H.p.y)) no.push(`corpo ${u} ${a}: ${H.p.toArray().map(v => v.toFixed(1))}`); }
      return no; }, n); assert.deepEqual(no, [], `stanza ${n}`); }
  }),

  prova('stanze: chi cade lì dentro riparte, e tutto si ritrova nel salvataggio', async p => {
    await dentro(p, 0, 8); assert.deepEqual(await p.evaluate(() => { H.hurt = 0; hurt(99); run(3); return [H.p.x, H.p.z, H.hp]; }), [0, 0, 6]);
    await dentro(p, 1, 8); const prima = await p.evaluate(() => { H.rampino = H.tuta = true; H.celle = 3; H.hp = 8; const f = () => [H.rampino, H.tuta, H.celle, H.hp, STANZE.map(q => q.porta), STANZE.map(q => q.piena), Math.round(H.p.x), Math.round(H.p.y), Math.round(H.p.z)]; const r = f(); salva(); return r; });
    await p.reload(); await p.waitForFunction(() => window.__x && document.getElementById('load').hidden); await p.click('#riprendi'); assert.deepEqual(await p.evaluate(() => [H.rampino, H.tuta, H.celle, H.hp, STANZE.map(q => q.porta), STANZE.map(q => q.piena), Math.round(H.p.x), Math.round(H.p.y), Math.round(H.p.z)]), prima);
    assert.deepEqual(await p.evaluate(() => { newGame(); return [H.rampino, H.tuta, H.celle, STANZE[0].porta, STANZE.some(q => q.piena), STANZE.every(q => q.dono.g.visible)]; }), [false, false, 0, 0, false, true]);
  }),

  prova('rampino: sul telefono compare il pulsante solo quando lo hai', async p => {
    assert.ok(!await p.locator('#hook').isVisible()); await p.evaluate(() => { only(() => false); H.rampino = H.corrente = true; stand(0, -18); H.yaw = 0; H.pitch = .3; run(.3); hud(); }); assert.ok(await p.locator('#hook').isVisible()); await p.tap('#hook'); assert.ok(await p.evaluate(() => { run(.3); return !!H.tiro || H.p.y > 1; }));
    for (const [width, height] of [[390, 780], [852, 393], [667, 375]]) { await p.setViewportSize({ width, height }); const [a, b] = [await p.locator('#hook').boundingBox(), await p.locator('#btns').boundingBox()]; assert.ok(a.y > b.y + b.height && a.x + a.width <= width, `${width}`); }
  }, true),

  prova('stanze: si percorrono tutte giocando, dalla reliquia alle celle di energia', async p => {
    const r = await p.evaluate(() => {
      const [a, g, f] = STANZE, P = (q, u, d = 0) => [q.s * (q.x0 + u), q.z0 + d], o = [], tappa = (n, ok) => o.push([n, !!ok, H.hp, stats.falls]); only(() => false); C.wave = 1e9; H.relic = H.caldo = H.corrente = true; relic.visible = false;
      stand(-3, a.z0); H.yaw = Math.PI / 2; H.pitch = 0; run(.3); firing = true; run(1); firing = false; run(1); tappa('membrana', a.porta == 1);
      esplora([P(a, 2), P(a, 9)], 60); esplora([P(a, a.L - 8.2)], 60); for (let t = 0; t < 4 && !H.rampino; t += .5) { mira(a.dono); keys.KeyW = true; jump(); run(.5); } keys.KeyW = false; tappa('rampino', H.rampino);
      esplora([P(a, 9, 2), P(a, 1), [0, a.z0 + 1], [0, g.z0]], 60); mira(ANELLI[2]); run(.3); lancia(); run(1.5); tappa('galleria', H.q == g);
      esplora([P(g, 4), P(g, 11)], 60); mira(ANELLI[3]); run(.3); lancia(); run(1.5); tappa('tuta', H.strappata); H.strappata = false; H.tuta = true; veste();
      esplora([P(g, 9), P(g, 1), P(g, -3)], 60); esplora([[0, -38], [0, f.z0], P(f, 1), P(f, 10), P(f, 14)], 90); esplora([P(f, f.L - 8.2)], 60); for (let t = 0; t < 4 && !H.celle; t += .5) { mira(f.dono); keys.KeyW = true; jump(); run(.5); } keys.KeyW = false; tappa('celle', H.celle == 3); return o;
    });
    if (process.env.LIVELLI) console.log(JSON.stringify(r)); for (const [n, ok] of r) assert.ok(ok, `${n}: ${JSON.stringify(r)}`);
  }),

  prova('stanze: i piccoli restano nella stanza della madre anche se nascono contro la parete', async p => {
    const r = await p.evaluate(() => {
      let oltre = 0; const q = STANZE[0], o = []; q.aperta = q.porta = 1; q.piena = true; H.relic = true;
      for (const v of [-1, 1]) for (const yaw of [0, 1.5, 3, 4.5]) {
        only(() => false); stand(q.s * (q.x0 + 4), q.z0); H.hurt = 1e9; const u = 13, z = q.z0 + v * q.w(u) * .99, b = hatch('covatrice', q.s * (q.x0 + u), 0, q.z0, yaw, 'terra'); b.y = floorH(b.x, b.z); replant(b); notice(b, false); run(.1);
        for (let t = 0; t < 7; t += 1 / 60) { b.z = z; __x.step(1 / 60); for (const k of bugs) if (k.mother && Math.abs(k.z - q.z0) > q.w(k.x * q.s - q.x0)) oltre++; } o.push([bugs.filter(k => k.mother).length, bugs.filter(k => k.mother && k.q != q).length + oltre]);
      }
      return o;
    });
    assert.ok(r.every(([n]) => n > 0), JSON.stringify(r)); assert.ok(r.every(([, fuori]) => fuori == 0), JSON.stringify(r));
  })
];
