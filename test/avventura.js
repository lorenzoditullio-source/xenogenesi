// Prove dell'avventura: obiettivi, messaggi di Varga, diario

const assert = require('node:assert/strict');

module.exports = prova => [

  prova('avventura: l’obiettivo segue la partita, tappa dopo tappa, e non torna indietro', async p => {
    const r = await p.evaluate(() => {
      clearFoes(); only(() => false); const l = [], dico = () => l.push(oppure(tappa()?.testo) || ''); dico(); stand(0, -38); dico(); H.relic = true; stand(0, -5); dico(); H.caldo = true; dico(); H.rampino = true; dico(); H.corrente = true; dico(); H.strappata = true; dico(); H.strappata = false; H.tuta = true; dico(); H.celle = 3; dico(); H.open = 1; dico(); Q.won = true; dico(); AV.note.add(6); dico(); cambiaMondo(2); posa(0, 2); dico(); PN.fuochi[0] = true; dico(); posa(0, -62); dico(); PN.aperto = true; dico(); PN.vinto = true; dico(); PN.finita = 'casa'; dico();
      newGame(); H.relic = true; H.open = 1; return { l, salto: tappa().id };
    });
    assert.equal(new Set(r.l).size, 18, r.l.join(' | ')); assert.equal(r.l.at(-1), ''); assert.equal(r.salto, 'matriarca');
  }),

  prova('avventura: ogni messaggio si raggiunge a piedi, si sente una volta e finisce nel diario', async p => {
    const r = await p.evaluate(() => {
      clearFoes(); H.hurt = 1e9; const l = MESSAGGI.map((m, i) => {
        if (m.mondo && mondo == 1) { Q.won = true; cambiaMondo(2); PN.aperto = PN.vinto = true; } else if (!m.mondo) cambiaMondo(1); only(() => false); STANZE.forEach(q => { q.aperta = q.porta = 1; q.piena = true; }); H.tuta = true; if (m.se) Q.won = true; const s = m.stanza === undefined ? null : STANZE[m.stanza], da = s ? posto(s, m.u - 3, 0) : [m.x * .3, m.z + 3]; stand(...da); H.q = stanza(...da); run(.1); const prima = AR.punti, visto = m.g.visible; go([[m.x, m.z]], 5); run(.1); const msg = [$('frase').textContent, ...VOCE.frasi.map(f => f[1])].join(' '), ok = AV.note.has(i), punti = AR.punti - prima; run(.3); zittisci(); return { visto, ok, punti, msg: msg.includes(m.testo), sparito: !m.g.visible }; });
      return { l, diario: $('diario').children.length };
    });
    r.l.forEach((m, i) => assert.deepEqual(m, { visto: true, ok: true, punti: 6, msg: true, sparito: true }, `messaggio ${i + 1}`)); assert.equal(r.diario, 13);
  }),

  prova('avventura: l’ultimo segnale arriva solo dopo la Matriarca', async p => {
    assert.deepEqual(await p.evaluate(() => { only(() => false); stand(0, -98); run(.2); const prima = AV.note.has(6); return prima; }), false);
  }),

  prova('avventura: il diario si legge dalla pausa e resta nel salvataggio', async p => {
    await p.evaluate(() => { only(() => false); const m = MESSAGGI[0]; stand(m.x, m.z); run(.1); }); await p.click('#pausa'); assert.match(await p.locator('#obiettivo').innerText(), /lago/); await p.click('#apriDiario'); assert.match(await p.locator('#diario').innerText(), /scavato da mani/); await p.click('#continua');
    const r = await p.evaluate(() => { const s = JSON.parse(JSON.stringify(fotografa())); newGame(); const vuoto = AV.note.size; ripristina(s); const pieno = [...AV.note]; delete s.note; ripristina(s); return { vuoto, pieno, vecchio: AV.note.size }; }); assert.deepEqual(r, { vuoto: 0, pieno: [0], vecchio: 0 });
  }),

  prova('avventura: sul telefono l’obiettivo si legge senza coprire i comandi e lascia il posto ai messaggi', async p => {
    for (const [width, height] of [[390, 780], [320, 568], [852, 393], [667, 375]]) {
      await p.setViewportSize({ width, height }); for (const v of ['cave', 'colony']) {
        const r = await p.evaluate(v => { only(() => false); clearFoes(); passo = PASSI.length; if (view != v) { swap(); run(3); } run(10); for (let i = 0; i < 40 && sayT > 0; i++) run(.5); H.relic = true; hud(); const m = $('meta').getBoundingClientRect(), tocca = ['#top .plate', '#btns', '#map', '#stick', '#acts', '#cmd'].filter(s => { const e = document.querySelector(s); if (!e.getClientRects().length) return false; const b = e.getBoundingClientRect(); return m.left < b.right - 1 && b.left < m.right - 1 && m.top < b.bottom - 1 && b.top < m.bottom - 1; }), si = !$('meta').hidden, dentro = m.left >= 0 && m.right <= innerWidth; say('Prova.'); return { si, dentro, tocca, dopo: $('meta').hidden }; }, v);
        assert.deepEqual(r, { si: true, dentro: true, tocca: [], dopo: true }, `${v} ${width}x${height}`);
      }
    }
  }, true),

  prova('avventura: la storia si rilegge dalla pausa senza toccare la partita, anche da Nivalis', async p => {
    for (const caso of ['cave', 'colony', 'nivalis']) {
      const prima = await p.evaluate(c => { newGame(); clearFoes(); only(() => false); H.relic = true; H.rampino = true; relic.visible = false; AR.punti = 33; if (c == 'nivalis') { Q.won = PN.visto = true; cambiaMondo(2); entra(); stand(2, -12); } else { stand(2, -12); if (c == 'colony') setView('colony'); } run(.3); window.foto = () => JSON.stringify([view, mondo, AR.punti, H.p.x.toFixed(2), H.p.z.toFixed(2), H.hp, stats.t.toFixed(1), relic.visible]); return foto(); }, caso);
      await p.click('#pausa'); await p.click('#rileggi'); assert.equal(await p.locator('#titolo').innerText(), 'Un viaggio di sola andata'); const n = caso == 'nivalis' ? 7 : 4; assert.match(await p.locator('#conta').innerText(), new RegExp(`1 di ${n}`));
      for (let i = 1; i < n; i++) { await p.click('#avanti'); await p.evaluate(() => run(.2)); } assert.equal(await p.locator('#avanti').innerText(), 'Torna al gioco'); await p.click('#avanti');
      assert.ok(await p.locator('#menu').isVisible(), 'si torna alla pausa'); assert.equal(await p.evaluate(() => foto()), prima, caso); await p.click('#continua'); await p.evaluate(() => run(.2));
    }
  }),

  prova('avventura: chi riprende un vecchio salvataggio vede l’introduzione una volta sola', async p => {
    const r = await p.evaluate(() => {
      clearFoes(); stand(1, -10); AR.punti = 21; const s = JSON.parse(JSON.stringify(fotografa())), giro = s => { proponi(s); $('riprendi').click(); const l = pagina; if (l >= 0) chiudiStoria(); run(.1); return [l, AR.punti, Math.round(H.p.z), fermo]; };
      const nuovo = giro(s); delete s.letta; const vecchio = giro(s), dopo = giro(JSON.parse(localStorage.getItem('xenogenesi-partita'))); return { nuovo, vecchio, dopo };
    });
    assert.deepEqual(r, { nuovo: [-1, 21, -10, ''], vecchio: [0, 21, -10, ''], dopo: [-1, 21, -10, ''] });
  })
];
