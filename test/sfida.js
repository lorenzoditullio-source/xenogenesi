// Prove della sfida a ondate: quando si apre, come cresce, come si contano i punti, che la partita resta com'era

const assert = require('node:assert/strict');

module.exports = prova => [

  prova('sfida: si apre solo dopo la Matriarca, anche da Nivalis, e alla fine la partita è come prima', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); H.relic = H.caldo = H.rampino = H.corrente = true; stand(2, -5); pausa(); const o = { prima: $('apriSf').hidden }; continua(); apriSfida(); o.no = SF.on; Q.won = true; H.open = gate = 1; pausa(); o.dopo = $('apriSf').hidden; continua(); PN.visto = true; cambiaMondo(2); posa(2, -12); AR.punti = 77; stats.kills = 40; run(.2); salva();
      const s = localStorage.getItem(CHIAVE), id = GARA.id; o.gara = []; for (let k = 0; k < 2; k++) { apriSfida(); o.gara.push([SF.on, mondo, view, H.p.z < DOOR]); run(6); o.gara.push([SF.n, bugs.length > 0]); swap(); apriArsenale(); run(1); if (fermo || !$('voce').hidden) o.gara.push('interrotta'); o.gara.push([view, localStorage.getItem(CHIAVE) == s || k]); for (const b of [...bugs]) strike(b, 1e9, 0, 0); H.hurt = 0; H.hp = .1; hurt(5); run(2.2); o.gara.push([SF.on, fermo]); chiudiClassifica(); }
      o.fine = [mondo, Math.round(H.p.x), Math.round(H.p.z), AR.punti, stats.kills, stats.falls, Q.won, GARA.id == id, document.body.classList.contains('gara')]; o.albo = albo.sfida.length; return o;
    });
    const giro = [[true, 1, 'cave', true], [1, true], ['cave', true], [false, 'classifica']]; assert.equal(r.prima, true); assert.equal(r.no, false); assert.equal(r.dopo, false); assert.deepEqual(r.gara.slice(0, 4), giro); assert.deepEqual(r.gara[4], giro[0]); assert.deepEqual(r.gara[7], giro[3]); assert.deepEqual(r.fine, [2, 2, -12, 77, 40, 0, true, true, false]); assert.equal(r.albo, 2);
  }),

  prova('sfida: le ondate crescono, arrivano tutte, e fra una e l’altra si riprende fiato', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); Q.won = true; H.open = gate = 1; apriSfida(); const o = { onde: [], max: 0, vicini: 0, fuori: 0 }; let n = 0, uccisi = 0; H.hp = 2;
      for (let i = 0; i < 60 * 150 && SF.n < 7; i++) { H.hurt = 1e9; const q = bugs.length; __x.step(1 / 60); if (bugs.length > q) { const b = bugs.at(-1); if (Math.hypot(b.x - H.p.x, b.z - H.p.z) < 5) o.vicini++; if (Math.abs(b.x) > cR(b.z) || b.z > DOOR) o.fuori++; } o.max = Math.max(o.max, bugs.length); if (SF.n > n) { if (n) o.onde.push(uccisi); n = SF.n; uccisi = 0; } if (i % 30 == 0) for (const b of [...bugs]) if (!b.air) { uccisi += b.kind != 'piccolo'; strike(b, 1e9, 0, 0); } }
      o.attese = [1, 2, 3, 4, 5, 6].map(k => schieraOnda(k).length); o.colossi = [3, 4, 8].map(k => schieraOnda(k).filter(q => q == 'colosso').length); o.vita = H.hp > 2; o.duro = duro() > 1.1; return o;
    });
    assert.deepEqual(r.onde, r.attese, JSON.stringify(r)); assert.ok(r.attese.every((v, i, l) => !i || v > l[i - 1])); assert.deepEqual(r.colossi, [0, 1, 2]); assert.ok(r.max <= 20 && !r.vicini && !r.fuori && r.vita && r.duro, JSON.stringify(r));
  }),

  prova('sfida: chi resta in fondo alla sala viene avanti, così un’ondata non resta in sospeso', async p => {
    const r = await p.evaluate(() => { only(() => false); clearFoes(); Q.won = true; H.open = gate = 1; apriSfida(); run(.1); SF.attesa = 99; posa(0, -70); const b = hatch('straziatore', 0, floorH(0, -97), -97, 0, 'caccia'), d = () => Math.hypot(b.x - H.p.x, b.z - H.p.z), a = d(); for (let i = 0; i < 240; i++) { H.hurt = 1e9; SF.attesa = 99; __x.step(1 / 60); } return [a, d()]; }); assert.ok(r[0] > 25 && r[1] < 18, r.join());
  }),

  prova('sfida: chi abbatte più ragni di fila fa più punti, e il risultato entra nella classifica sua con il nome', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); Q.won = true; H.open = gate = 1; chiamati('Eva'); apriSfida(); run(.1); SF.n = 1; const uno = { kind: 'straziatore' }, l = []; for (let i = 0; i < 9; i++) { const k = SF.punti; vantaggio(uno); l.push(SF.punti - k); } SF.attesa = 99; run(PROVA.catena + .2); const k = SF.punti; vantaggio(uno); l.push(SF.punti - k); compito(); const striscia = ORA.qui, righe = albo.righe.length; SF.n = 3; pausa(); const menu = [$('apriSf').textContent, $('obiettivo').textContent, getComputedStyle($('ricomincia')).display]; $('apriSf').click(); return { l, striscia, menu, testo: $('comeSf').textContent, frase: frasePrimato(SF.esito), mia: $('posti').querySelector('.mia').innerText, righe: albo.righe.length - righe };
    });
    assert.deepEqual(r.l, [20, 20, 20, 40, 40, 40, 40, 60, 60, 20]); assert.equal(r.striscia, 'Ondata 1, 360 punti'); assert.match(r.menu[0], /Chiudi la sfida/); assert.match(r.menu[1], /ondata 3, 360 punti/); assert.equal(r.menu[2], 'none'); assert.match(r.testo, /ondata 3: 360 punti, 1° posto/); assert.match(r.frase, /ondata 3.*360 punti/); assert.match(r.mia, /Eva/); assert.ok(r.righe <= 1);
  }),

  prova('sfida: sul telefono la schermata finale si legge e i pulsanti si toccano', async p => {
    for (const [width, height] of [[390, 780], [852, 393], [320, 568]]) {
      await p.setViewportSize({ width, height }); await p.evaluate(() => { only(() => false); clearFoes(); Q.won = true; H.open = gate = 1; apriSfida(); run(.2); SF.n = 2; SF.punti = 1234; chiudiSfida(); }); assert.deepEqual(await p.evaluate(() => [$('classifica').scrollWidth <= innerWidth, [...document.querySelectorAll('#classifica button')].filter(b => b.offsetParent).every(b => b.getBoundingClientRect().height >= 43)]), [true, true], `${width}`); await p.tap('#riprovaSf'); assert.ok(await p.evaluate(() => SF.on)); await p.evaluate(() => { run(.2); chiudiSfida(); chiudiClassifica(); });
    }
  }, true)
];
