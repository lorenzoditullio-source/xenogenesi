// Prove delle zone grandi: foresta, necropoli, casse, deserto con i luoghi da scoprire, lati di Nivalis

const assert = require('node:assert/strict');

module.exports = prova => [

  ...[[3, 'foresta'], [4, 'necropoli']].map(([n, nome]) => prova(`mappe: la ${nome} si attraversa a piedi fino all’oggetto e si torna indietro`, async p => {
    const r = await p.evaluate(n => {
      only(() => false); clearFoes(); C.wave = 1e9; H.hurt = 1e9; const q = STANZE[n], P = (u, d = 0) => posto(q, u, d); H.relic = H.caldo = n == 4; q.aperta = q.porta = 1; q.piena = true; stand(0, q.z0); const via = n == 3 ? [[1], [8], [15, 1], [22, 2.5], [31, 1], [39, -2], [46, -3], [53]] : [[1], [8], [20], [32], [44], [53]];
      const andata = go(via.map(v => P(...v)), 40), o = q.dono; stand(...P(q.L - 6)); H.p.y = o.y; run(.2); const dono = preso(n); const ritorno = go([...via].reverse().map(v => P(...v)).concat([[0, q.z0]]), 40); __x.draw(); return { andata, dono, ritorno, fuori: !H.q, errore: R.getContext().getError() };
    }, n); assert.deepEqual(r, { andata: true, dono: true, ritorno: true, fuori: true, errore: 0 });
  })),

  prova('mappe: la necropoli resta chiusa finché non si ha il raggio termico', async p => {
    const r = await p.evaluate(() => { only(() => false); clearFoes(); const q = STANZE[4]; q.piena = true; const spara = () => { stand(q.s * 2, q.z0); H.yaw = -q.s * Math.PI / 2; H.pitch = 0; run(.3); firing = true; run(1); firing = false; run(1.5); return q.porta; }; const prima = spara(); H.relic = H.caldo = true; return [prima, spara()]; }); assert.deepEqual(r, [0, 1]);
  }),

  prova('mappe: i ragni delle caverne enormi si muovono solo quando ci sei', async p => {
    const r = await p.evaluate(() => { only(() => false); clearFoes(); const q = STANZE[3]; H.hurt = 1e9; stand(...posto(q, 12)); run(1); const nati = bugs.length, visti = bugs.filter(b => b.m.visible).length; run(4); const caccia = bugs.some(b => b.st == 'caccia'), dentro = bugs.every(b => stanza(b.x, b.z) == q); stand(0, 0); run(.1); const fermi = bugs.map(b => b.x), nascosti = bugs.every(b => !b.m.visible); run(1); return { nati, visti, caccia, dentro, nascosti, fermi: bugs.every((b, i) => b.x == fermi[i]), arredo: STANZE[4].arredo.visible }; });
    assert.deepEqual(r, { nati: 5, visti: 5, caccia: true, dentro: true, nascosti: true, fermi: true, arredo: false });
  }),

  prova('mappe: ogni cassa si raggiunge a piedi, dà punti ed energia e resta aperta nel salvataggio', async p => {
    const r = await p.evaluate(() => {
      clearFoes(); H.hurt = 1e9; const l = CASSE.map((c, i) => { if (c.mondo && mondo == 1) { Q.won = true; cambiaMondo(2); PN.aperto = PN.vinto = true; } only(() => false); STANZE.forEach(q => { q.aperta = q.porta = 1; q.piena = true; }); const s = STANZE[c.stanza], da = s ? posto(s, c.u - 2, c.d * .75) : [c.x - Math.sign(c.x) * 4, c.z + 3]; stand(...da); H.q = stanza(...da); H.hp = 3; run(.1); const a = AR.punti; go([[c.x, c.z]], 6); run(.1); return [PA.casse.has(i), AR.punti - a, H.hp]; });
      const s = JSON.parse(JSON.stringify(fotografa())); newGame(); const nuova = PA.casse.size; ripristina(s); const torna = PA.casse.size; delete s.casse; ripristina(s); return { l, nuova, torna, vecchio: PA.casse.size, tutte: CASSE.length };
    });
    r.l.forEach((c, i) => assert.deepEqual(c, [true, 12, 4], `cassa ${i}`)); assert.deepEqual([r.nuova, r.torna, r.vecchio], [0, r.tutte, 0]);
  }),

  prova('mappe: gli stivali danno un secondo salto e uno solo, le spore ridanno energia con la quiete', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); const salto = n => { stand(0, 0); run(.3); let top = 0; for (let i = 0; i < 90; i++) { if (i % 20 == 0 && i / 20 < n) jump(); __x.step(1 / 60); top = Math.max(top, H.p.y); } return top; };
      const senza = salto(3); H.stivali = true; const due = salto(2), tre = salto(4); H.hp = 3; H.quiete = 0; run(14); const ferma = H.hp; H.spore = true; H.quiete = 0; run(6); const presto = H.hp; run(12); const dopo = H.hp; const s = JSON.parse(JSON.stringify(fotografa())); newGame(); const nuova = [H.stivali, H.spore]; ripristina(s); return { senza, due, tre, ferma, presto, dopo, nuova, torna: [H.stivali, H.spore] };
    });
    assert.ok(r.due > r.senza + .9 && r.due < 3.9, JSON.stringify(r)); assert.ok(Math.abs(r.tre - r.due) < .2, JSON.stringify(r)); assert.equal(r.ferma, 3); assert.equal(r.presto, 3); assert.ok(r.dopo > 3.9); assert.deepEqual([r.nuova, r.torna], [[false, false], [true, true]]);
  }),

  prova('mappe: la squadra raggiunge ogni luogo del deserto, sveglia i ragni e riceve il premio una volta', async p => {
    const r = await p.evaluate(() => {
      swap(); run(3); passo = 9; const l = LUOGHI.map((q, i) => { resetLand(); clearFoes(); C.wave = 1e9; crew.forEach(u => { u.hp = 1e4; u.sel = true; }); const prima = [C.ore, AR.punti, crew.length]; order(q); let t = 0, svegli = 0; while (t < 40 && !PA.luoghi.has(i)) { run(.5); t += .5; svegli = Math.max(svegli, foes.length); } return { arriva: PA.luoghi.has(i), svegli: svegli > 0, premio: C.ore > prima[0] + 75 || AR.punti >= prima[1] + 25 || crew.length == prima[2] + 3 }; });
      const n = PA.luoghi.size, ore = C.ore; run(1); const s = JSON.parse(JSON.stringify(fotografa())); newGame(); const nuova = PA.luoghi.size; ripristina(s); const torna = PA.luoghi.size; delete s.luoghi; ripristina(s); return { l, n, una: C.ore < ore + 40, nuova, torna, vecchio: PA.luoghi.size };
    });
    r.l.forEach((x, i) => assert.deepEqual(x, { arriva: true, svegli: true, premio: true }, `luogo ${i}`)); assert.deepEqual([r.n, r.una, r.nuova, r.torna, r.vecchio], [1, true, 0, 1, 0]);
  }),

  prova('truppe: mandate contro un edificio, una roccia o un gruppo si fermano accanto, e nessuno cammina sul posto', async p => {
    const r = await p.evaluate(() => {
      swap(); run(2); clearFoes(); MI.t = 1e9; while (crew.length < 14) recruit(8, 14); place('turret', 14, 2, false); place('mortaio', 20, 9, false); crew.forEach(u => { u.sel = true; });
      /* cammina sul posto chi in un secondo fa quasi mezzo ciclo di passi e non si sposta di un palmo */
      const o = {}, prova = (nome, x, z, dt = 7) => {
        order({ x, z }); run(dt, 1 / 30); const s = [...sites, ...ROCCE], via = crew.map(u => ({ x: u.x, z: u.z, f: u.g.A.q.phase, passi: 0 })); for (let i = 0; i < 30; i++) { __x.step(1 / 30); crew.forEach((u, i) => { const v = via[i], f = u.g.A.q.phase, k = (f - v.f + 1) % 1; if (k < .3) v.passi += k; v.f = f; }); }
        o[nome] = [crew.filter((u, i) => via[i].passi > .4 && Math.hypot(u.x - via[i].x, u.z - via[i].z) < .25).length, crew.filter(u => s.some(b => Math.hypot(b.x - u.x, b.z - u.z) < b.r)).length, Math.round(Math.max(...crew.map(u => Math.hypot(u.x - x, u.z - z))) / 5) * 5]; };
      prova('torretta', 14, 2); prova('nucleo', 0, 7); prova('fra due edifici', 17, 6); prova('roccia', 27, 21); prova('aperto', 34, -4, 9); return o;
    });
    for (const [nome, [camminano, dentro, lontano]] of Object.entries(r)) { assert.deepEqual([camminano, dentro], [0, 0], nome + ' ' + JSON.stringify(r)); assert.ok(lontano <= 10, nome + ': tutti arrivano vicino ' + JSON.stringify(r)); }
  }),

  prova('mappe: nel deserto si costruisce lontano ma non sulle rocce né oltre il bordo, e nessuno resta contro una roccia', async p => {
    const r = await p.evaluate(() => {
      swap(); run(3); clearFoes(); C.wave = 1e9; const sabbia = [vieta('turret', -36, 0), vieta('extractor', 41, 31)]; rivela(0, 0, 99); COVI.forEach(c => c.vivo = false); const v = [vieta('turret', -36, 0), vieta('extractor', 41, 31), vieta('turret', ROCCE[0].x, ROCCE[0].z), vieta('turret', 60, 0), vieta('turret', LUOGHI[1].x, LUOGHI[1].z)];
      const q = ROCCE[2], u = crew[0]; Object.assign(u, { x: q.x, z: q.z + 9, tx: q.x, tz: q.z - 9, vx: 0, vz: 0, va: null }); let dentro = 0; for (let i = 0; i < 600; i++) { __x.step(1 / 60); if (Math.hypot(u.x - q.x, u.z - q.z) < q.r - .3) dentro++; } return { v, sabbia, passa: Math.hypot(u.x - q.x, u.z - q.z + 9) < 2, dentro };
    });
    assert.ok(r.sabbia.every(x => /tempesta/.test(x)), 'sotto la tempesta no'); assert.deepEqual(r.v.map(x => !!x), [false, false, true, true, true], r.v.join('|')); assert.ok(r.passa, 'resta contro la roccia'); assert.equal(r.dentro, 0);
  }),

  prova('mappe: su Nivalis i ragni non salgono sui tetti e la telecamera resta nel canyon', async p => {
    const r = await p.evaluate(() => { Q.won = true; cambiaMondo(2); only(() => false); const no = []; for (const q of NIV.plats) if (q.alto && walkS(q.x, q.z) > NIV.terra(q.x, q.z) + .1) no.push('tetto'); for (const [x, z] of [[16, -20], [-16, -30], [17, -90], [-17, -105]]) for (let a = 0; a < 6; a++) { stand(x, z); H.yaw = a * Math.PI / 3; run(.4); const c = cam.position; if (c.y < NIV.terra(c.x, c.z) || !Number.isFinite(c.x)) no.push(`${x} ${z} ${a}`); } return no; }); assert.deepEqual(r, []);
  }),
];
