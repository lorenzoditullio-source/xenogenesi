// Prove della musica: cresce con il pericolo, tace in pausa, si spegne da sola, non copre i suoni del gioco

const assert = require('node:assert/strict');
const accendi = async p => { await p.mouse.click(500, 300); await p.waitForFunction(() => ac?.state == 'running', null, { timeout: 5000 }); await p.evaluate(() => { firing = false; only(() => false); clearFoes(); passo = PASSI.length; C.wave = 1e9; }); };

module.exports = prova => [

  prova('musica: la tensione sale con i ragni, è massima contro i grandi nemici e passa piano', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); stand(0, 0); H.hurt = 1e9; const o = {}; o.pace = pericolo(); const mostri = n => { only(() => false); for (let i = 0; i < n; i++) hatch('straziatore', i * 2 - 3, floorH(i * 2 - 3, -10), -10, 0, 'caccia'); return pericolo(); };
      o.uno = mostri(1); o.quattro = mostri(4); for (let i = 0; i < 180; i++) stepMusica(1 / 60); o.sale = MU.t; only(() => false); o.vaga = (hatch('straziatore', 3, floorH(3, -9), -9, 0, 'terra'), pericolo()); only(() => false); for (let i = 0; i < 60; i++) stepMusica(1 / 60); o.dopo = MU.t; for (let i = 0; i < 1800; i++) stepMusica(1 / 60); o.fine = MU.t; Q.on = true; o.regina = pericolo(); Q.on = false;
      setView('colony'); C.wave = 1e9; o.sopra = pericolo(); for (let i = 0; i < 12; i++) rise('straziatore', 12 + i, 0); o.assalto = pericolo(); newGame(); o.nuova = MU.t; return o;
    });
    assert.equal(r.pace, 0); assert.equal(r.vaga, 0); assert.ok(r.uno > .3 && r.quattro > r.uno && r.regina > r.quattro, JSON.stringify(r)); assert.ok(r.sale > .6 && r.dopo > r.sale * .6 && r.fine < .02, JSON.stringify(r)); assert.ok(r.sopra == 0 && r.assalto > .7 && r.nuova == 0, JSON.stringify(r));
  }),

  prova('musica: con il pericolo le note si infittiscono, in pausa e a volume zero non suona', async p => {
    await accendi(p); const conta = t => p.evaluate(async t => { pericolo = () => t; MU.t = t; const n = MU.suonate, a = performance.now(); while (performance.now() - a < 2500) { stepMusica(1 / 60); await new Promise(r => setTimeout(r, 16)); } return MU.suonate - n; }, t);
    const piano = await conta(0), forte = await conta(1); assert.ok(piano < 14 && forte > 15 && forte > piano * 3, `${piano} ${forte}`);
    const zitta = await p.evaluate(async () => { imposta('musica', 0); await new Promise(r => setTimeout(r, 300)); const n = MU.suonate; for (let i = 0; i < 60; i++) { stepMusica(1 / 60); await new Promise(r => setTimeout(r, 5)); } imposta('musica', 80); pausa(); const m = MU.suonate; for (let i = 0; i < 60; i++) { __x.step(1 / 60); await new Promise(r => setTimeout(r, 5)); } return [n, m, MU.suonate]; }); assert.ok(zitta[0] == zitta[1] && zitta[1] == zitta[2], zitta.join());
  }),

  prova('musica: anche al massimo resta sotto gli spari e i versi, e si sente dagli altoparlanti piccoli', async p => {
    await accendi(p); const l = f => p.evaluate(`(async () => { const h = new BiquadFilterNode(ac, { type: 'highpass', frequency: 250 }), a = new AnalyserNode(ac, { fftSize: 2048 }), d = new Float32Array(2048); uscita.connect(h).connect(a); pericolo = () => window.quanto; MU.t = quanto; let e = 0, n = 0; const t = performance.now(); while (performance.now() - t < 2500) { stepMusica(1 / 60); (${f})(); await new Promise(r => setTimeout(r, 16)); a.getFloatTimeDomainData(d); for (const x of d) { e += x * x; n++; } } uscita.disconnect(h); return 10 * Math.log10(e / n + 1e-12); })()`);
    await p.evaluate(() => { window.quanto = 1; imposta('musica', 0); }); const senza = await l('() => {}'); await p.evaluate(() => imposta('musica', 80)); const forte = await l('() => {}'), verso = await l('() => { if (!window.fatto || performance.now() - fatto > 1000) { window.fatto = performance.now(); shriek(1); } }'); if (process.env.LIVELLI) console.log(senza, forte, verso); assert.ok(forte > senza + 1.5 && verso > forte + 3, `${senza} ${forte} ${verso}`);
  })
];
