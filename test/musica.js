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

  /* suono calcolato e non riprodotto: il risultato non dipende da quanto è veloce la macchina */
  prova('musica: anche al massimo resta sotto gli spari e i versi, e si sente dagli altoparlanti piccoli', async p => {
    const r = await p.evaluate(async () => {
      const livello = async (musica, verso) => {
        const S0 = 6, vero = window.AudioContext; window.AudioContext = function () { return new OfflineAudioContext(1, 44100 * S0, 44100); }; ac = null; MU.bus = null; audio(); window.AudioContext = vero;
        uscita.disconnect(); uscita.connect(new BiquadFilterNode(ac, { type: 'highpass', frequency: 250 })).connect(ac.destination); MU.bus = ac.createGain(); MU.bus.gain.value = imp.musica / 100; MU.bus.connect(master); MU.t = 1; view = 'cave';
        if (musica) { const d = 15 / RITMI.forte; for (let n = 0; n * d < S0 - .2; n++) sedicesimo(n, .02 + n * d, d); } if (verso) shriek(1); const x = (await ac.startRendering()).getChannelData(0), db = n => { let e = 0; for (let i = 0; i < n; i++) e += x[i] * x[i]; return 10 * Math.log10(e / n + 1e-12); };
        let picco = 0; for (const v of x) picco = Math.max(picco, Math.abs(v)); return { tutto: db(x.length), inizio: db(22050), picco };
      };
      return { senza: await livello(false), musica: await livello(true), verso: await livello(true, true) };
    });
    if (process.env.LIVELLI) console.log(JSON.stringify(r)); assert.ok(r.musica.tutto > r.senza.tutto + 1.5, JSON.stringify(r)); assert.ok(r.verso.inizio > r.musica.inizio + 5 && r.verso.picco < 1, JSON.stringify(r));
  })
];
