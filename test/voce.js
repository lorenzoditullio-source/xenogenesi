// Prove della voce di Varga: sottotitoli in uno spazio loro, che nessun altro messaggio cancella

const assert = require('node:assert/strict');

module.exports = prova => [

  prova('voce: un messaggio di Varga si legge tutto, frase per frase, anche se intanto ne arrivano altri', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); const m = MESSAGGI[3], q = STANZE[0]; q.aperta = q.porta = 1; q.piena = true; H.hurt = 1e9; H.p.set(m.x, floorH(m.x, m.z), m.z); H.q = q; const lette = []; let secondi = 0;
      for (let i = 0; i < 60 * 25; i++) { __x.step(1 / 60); if (i % 90 == 0) say('Un altro messaggio.', 2); if (!$('voce').hidden) { secondi += 1 / 60; const f = $('frase').textContent; if (lette.at(-1) != f) lette.push(f); } } return { tutto: lette.join(' ') == m.testo, n: lette.length, secondi: Math.round(secondi), chi: $('chiParla').textContent, zitta: $('voce').hidden, max: Math.max(...lette.map(f => f.length)) };
    });
    assert.ok(r.tutto && r.n >= 2 && r.secondi > 8 && r.secondi < 16 && r.zitta && r.max < 100, JSON.stringify(r)); assert.equal(r.chi, 'Varga, giorno 4');
  }),

  prova('voce: aspetta chi sale alla colonia, si accoda se ne arriva un’altra e una partita nuova la zittisce', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); passo = PASSI.length; const o = []; parla('Varga', 'Prima frase abbastanza lunga da restare sola sullo schermo. Seconda frase, anche questa piuttosto lunga da leggere.'); run(1); swap(); run(12); o.push($('voce').hidden, VOCE.frasi.length); swap(); run(1.6); o.push($('voce').hidden, $('frase').textContent.startsWith('Prima')); parla('Renzi', 'Terza.'); o.push(VOCE.frasi.length, $('chiParla').textContent); newGame(); o.push($('voce').hidden, VOCE.frasi.length); return o;
    });
    assert.deepEqual(r, [true, 1, false, true, 2, 'Varga', true, 0]);
  }),

  prova('voce: in pausa il messaggio e la voce restano fermi dove erano', async p => {
    const r = await p.evaluate(() => { only(() => false); clearFoes(); parla('Varga', 'Una frase abbastanza lunga da restare qualche secondo sullo schermo.'); say('Un avviso.', 3); run(.5); pausa(); run(20); continua(); run(.1); return [$('voce').hidden, $('msg').hidden, $('msg').textContent]; }); assert.deepEqual(r, [false, false, 'Un avviso.']);
  }),

  prova('voce: sul telefono sta nello schermo e non copre comandi, mappa, messaggi, barra del nemico', async p => {
    for (const [width, height] of [[390, 780], [320, 568], [852, 393], [667, 375]]) {
      await p.setViewportSize({ width, height }); const r = await p.evaluate(() => {
        only(() => false); clearFoes(); H.rampino = true; AR.mie = ['raggio', 'lancia']; mostraPunti(); const o = [], lunga = MESSAGGI.flatMap(m => inFrasi(m.testo)).sort((a, b) => b.length - a.length)[0]; zittisci(); parla('Varga, giorno 9', lunga);
        for (const capo of [false, true]) { run(.1); hud(); $('boss').hidden = !capo; $('voce').hidden = false; say('Un messaggio lungo come quelli che dicono che cosa fare adesso, su due righe.', 5); const m = $('voce').getBoundingClientRect(); if (m.left < 0 || m.right > innerWidth || m.top < 0 || m.bottom > innerHeight) o.push('fuori'); for (const s of ['#top .plate', '#btns', '#map', '#stick', '#schiva', '#jump', '#fire', '#hook', '#arma', '#msg', '#boss', '#aim', '#gira']) { const e = document.querySelector(s); if (!e.getClientRects().length || s == '#aim' && innerHeight > innerWidth && innerHeight < 600) continue;   // sul più piccolo dei telefoni, in verticale, non c'è posto per tutto
          const b = e.getBoundingClientRect(); if (m.left < b.right - 1 && b.left < m.right - 1 && m.top < b.bottom - 1 && b.top < m.bottom - 1) o.push(s); } } return o;
      }); assert.deepEqual(r, [], `${width}x${height}`);
    }
  }, true)
];
