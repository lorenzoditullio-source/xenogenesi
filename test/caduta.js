// Prove della sconfitta: la base torna a prima dell'ondata persa, quello che si è trovato esplorando resta

const assert = require('node:assert/strict');

const su = p => p.evaluate(() => {
  swap(); run(2); clearFoes(); passo = 9; MI.t = 1e9;
  /* la base in poche parole; e l'ondata n che esce dal nido, senza ragni in giro */
  window.base = () => ({ edifici: sites.map(s => s.kind + s.liv).sort().join(), truppe: crew.length, ore: Math.round(C.ore) });
  window.parteOndata = n => { C.n = C.v = n - 1; C.wave = .001; run(.02); clearFoes(); };
  /* tutti in piedi e fermi: nessuno cammina sul posto contro un edificio */
  window.composti = () => { run(4); return crew.every(u => Math.hypot(u.vx, u.vz) < .3 && !sites.some(s => Math.hypot(u.x - s.x, u.z - s.z) < s.r)); };
  window.cade = () => { C.hp = .01; PO.attivo = 0; colpita(9); hud(); }; hud();
});
const riapri = async p => { await p.reload(); await p.waitForFunction(() => window.__x && document.getElementById('load').hidden, null, { timeout: 45000 }); };

module.exports = prova => [

  prova('caduta: si riparte dall’ondata persa, la base torna com’era e l’esplorazione resta', async p => {
    await su(p); const prima = await p.evaluate(() => { C.ore = 640; place('turret', 8, -12, false, 2); place('infermeria', -9, 6, false); while (crew.length < 9) recruit(crew.length * 2, 14); crew[0].x = crew[0].tx = 60; hud(); const b = base(); parteOndata(12); return b; });
    /* intanto: si spende, si perdono soldati, nelle caverne si trova il rampino e si guadagnano punti */
    await p.evaluate(() => { C.ore = 5; place('mortaio', 14, 0, false); while (crew.length > 2) wound(crew[0], 99); H.rampino = true; AV.note.add(0); AR.punti = 77; rise('straziatore', 9, 0); cade(); });
    assert.ok(await p.isVisible('#over')); assert.match(await p.innerText('#over'), /all’ondata 12/); assert.match(await p.innerText('#again'), /Riparti dall’ondata 12\s+.*9 truppe.*640 cristalli.*45 secondi/);
    await p.click('#again'); assert.ok(!await p.isVisible('#over')); const r = await p.evaluate(() => ({ base: base(), stato: [C.over, C.hp, C.n, C.v, foes.length, view], attesa: Math.round(C.wave), trovati: [H.rampino, AV.note.has(0), AR.punti] }));
    assert.deepEqual(r.base, prima); assert.deepEqual(r.stato, [false, 100, 11, 11, 0, 'colony']); assert.equal(r.attesa, 45); assert.deepEqual(r.trovati, [true, true, 77]);
    /* ognuno al suo posto, e chi era lontano davanti al Nucleo */
    assert.deepEqual(await p.evaluate(() => [RI.foto.crew.filter(([x, z]) => Math.hypot(x, z) < 26).every(([x, z]) => crew.some(u => Math.hypot(u.x - x, u.z - z) < .01)), crew.every(u => Math.hypot(u.x, u.z) < 26), composti()]), [true, true, true]);
    /* e la partita va avanti davvero */
    assert.deepEqual(await p.evaluate(() => { run(47, 1 / 30); draw(); return [C.n, foes.length > 5, C.over, R.getContext().getError()]; }), [12, true, false, 0]);
  }),

  prova('caduta: si torna all’ultimo momento buono, mai troppo indietro', async p => {
    await su(p); const r = await p.evaluate(() => {
      const o = [], segna = () => o.push(RI.foto.C.n + 1); while (crew.length < 10) recruit(4, 9); C.hp = 90; parteOndata(12); segna();
      C.hp = 20; parteOndata(13); segna();                                          // già in rovina: vale ancora la 12
      C.hp = 90; for (const u of crew.splice(3)) land.remove(u.g); parteOndata(14); segna();   // colonia sana ma squadra decimata: idem
      parteOndata(15); segna();                                                       // dopo tre ondate il ricordo si rinnova comunque
      while (crew.length < 10) recruit(4, 9); parteOndata(16); segna();
      place('radar', -9, -9, false, 2); parte('relitto'); parte('cratere'); run(8); parteOndata(17); o.push(crew.length); segna(); return o;   // metà squadra in spedizione: non è una perdita
    }); assert.deepEqual(r, [12, 12, 12, 15, 16, 5, 17]);
    await p.evaluate(() => { C.hp = 10; parteOndata(18); cade(); }); assert.match(await p.innerText('#over p'), /all’ondata 18\.$/); assert.match(await p.innerText('#again'), /Riparti dall’ondata 17/);
  }),

  prova('caduta: a chi è senza cristalli e soldati arrivano i soccorsi, di più se cade ancora', async p => {
    await su(p); const giro = () => p.evaluate(() => { for (const u of crew.splice(0)) land.remove(u.g); C.ore = 0; parteOndata(10); cade(); }), dopo = async () => { await p.click('#again'); return p.evaluate(() => [Math.round(C.ore), crew.length, $('msg').textContent]); };
    await p.evaluate(() => { for (const [x, z] of [[8, -9.5], [10, -8], [6, -11]]) place('turret', x, z, false); }); await giro(); const a = await dopo(); assert.ok(await p.evaluate(() => composti())); await giro(); const b = await dopo(); await giro(); const c = await dopo(); assert.equal(a[1], 6); assert.match(a[2], new RegExp(`Ondata 10 fra 45 secondi.*${a[0]} cristalli`)); assert.ok(a[0] >= 250 && b[0] >= a[0] + 100 && c[0] >= b[0] + 100, [a[0], b[0], c[0]].join());
    /* superata l'ondata, si torna all'aiuto normale; e chi ha già tanto non riceve niente di più la prima volta */
    assert.deepEqual(await p.evaluate(() => { C.ore = 2000; for (const n of [10, 11, 12]) parteOndata(n); return RI.volte; }), 0); await p.evaluate(() => cade()); const d = await dopo(); assert.equal(d[0], 2000); assert.doesNotMatch(d[2], /2000 cristalli/);
  }),

  prova('caduta: dalla prima ondata si tiene la base di adesso', async p => {
    await su(p); await p.evaluate(() => { C.ore = 640; parteOndata(9); place('mortaio', 14, 0, false); C.ore = 333; rise('straziatore', 9, 0); for (const u of crew.splice(2)) land.remove(u.g); for (const [x, z] of [[8, -9.5], [10, -8], [6, -11]]) place('turret', x, z, false); cade(); }); assert.match(await p.innerText('#dallaprima'), /dalla prima ondata\s+.*edifici, truppe e cristalli/); await p.click('#dallaprima');
    assert.deepEqual(await p.evaluate(() => [C.over, C.hp, C.n, C.v, foes.length, sites.some(s => s.kind == 'mortaio'), Math.round(C.ore), crew.length >= 6, view, RI.volte, C.tz]), [false, 100, 0, 0, 0, true, 333, true, 'colony', 0, -5]);
    assert.ok(await p.evaluate(() => composti())); /* e il ricordo è nuovo: cadendo subito c'è una scelta sola */
    await p.evaluate(() => { run(.1); cade(); }); assert.match(await p.innerText('#again'), /Riparti dall’ondata 1\b/); assert.ok(!await p.isVisible('#dallaprima'));
  }),

  prova('caduta: chiudendo il gioco sulla sconfitta si riprende da quell’ondata', async p => {
    await su(p); const prima = await p.evaluate(() => { C.ore = 640; place('turret', 8, -12, false, 2); hud(); const b = base(); parteOndata(12); C.ore = 0; H.rampino = true; cade(); salva(); return b; });
    await riapri(p); assert.match(await p.innerText('#ripresa'), /colonia era caduta.*ondata 12/i); await p.click('#riprendi');
    assert.deepEqual(await p.evaluate(() => { for (let i = 0; i < 6; i++) __x.step(1 / 60); return [C.over, C.hp, C.n, foes.length, view, H.rampino, sites.map(s => s.kind + s.liv).sort().join(), Math.round(C.ore / 5) * 5]; }), [false, 100, 11, 0, 'colony', true, prima.edifici, 640]);
  }),

  prova('caduta: il ricordo dell’ondata resta anche riaprendo il gioco, e sparisce con una partita nuova', async p => {
    await su(p); await p.evaluate(() => { C.ore = 640; C.hp = 90; parteOndata(12); C.ore = 10; C.hp = 30; run(3); salva(); const s = JSON.parse(localStorage.getItem('xenogenesi-partita')); s.C.n--; s.stats.t -= 5; localStorage.setItem('xenogenesi-partita', JSON.stringify(s)); fermo = 'ripresa'; }); await riapri(p); await p.click('#riprendi'); await p.evaluate(() => { for (let i = 0; i < 30; i++) __x.step(1 / 60); C.hp = .01; colpita(9); });
    assert.match(await p.innerText('#again'), /Riparti dall’ondata 12\s+.*640 cristalli/); await p.click('#again');
    assert.deepEqual(await p.evaluate(() => { cancella(); newGame(); __x.step(1 / 60); return [RI.foto.C.n, RI.volte, RI.foto.stats.t < 1]; }), [0, 0, true]);
    /* un ricordo rovinato non ferma niente */
    await p.evaluate(() => { salva(); localStorage.setItem('xenogenesi-ondata', '{"volte":1,"foto":{"C":null}}'); fermo = 'ripresa'; }); await riapri(p); await p.click('#riprendi'); assert.equal(await p.evaluate(() => { __x.step(1 / 60); return RI.foto.C.n; }), 0);
  }),

  prova('caduta: se cade mentre esplori si sale alla colonia, e la Matriarca resta ferita', async p => {
    await p.evaluate(() => { passo = 9; sala(0, -75, 2); run(.5); C.n = 7; C.wave = .001; run(.02); H.celle = 3; C.hp = .01; colpita(9); }); assert.match(await p.innerText('#over p'), /mentre eri sotto terra\. Quello che hai trovato resta tuo/); await p.click('#again');
    const r = await p.evaluate(() => { const a = [view, C.n, H.relic, H.open >= 1, queen?.phase, H.celle, C.over]; run(1); swap(); run(2); return [...a, view, H.p.z > DOOR, R.getContext().getError()]; }); assert.deepEqual(r, ['colony', 7, true, true, 2, 3, false, 'cave', true, 0]);
    /* morta la Matriarca lo sciame si spegne: gli ultimi ragni non possono più far perdere chi ha appena vinto */
    assert.deepEqual(await p.evaluate(() => { sala(0, -78, 3); for (let i = 0; i < 9 && !Q.won; i++) { woundQueen(60, 'occhio', 0, -1); run(.2); } C.hp = .01; colpita(9); return [Q.won, C.over]; }), [true, false]);
  }),

  prova('caduta: il consiglio guarda che cosa è mancato', async p => {
    await su(p); const r = await p.evaluate(() => {
      const o = {}, dice = (nome, f) => { resetLand(); foes.forEach(releaseSpider); foes.length = 0; Object.assign(C, { ore: 40, n: 8 }); Object.assign(RI, { volte: 0 }); while (crew.length < 9) recruit(4, 9); f(); const [k, titolo, testo] = consiglio(); o[nome] = [k, FOTO.includes(k), titolo.length > 8 && testo.length > 20]; };
      dice('poche', () => { }); const due = l => { place('turret', 12, 0, false, l); place('turret', 12, -6, false, l); }; dice('nucleo', () => due(1)); dice('cristalli', () => { C.ore = 700; }); dice('raggio', () => { due(1); livella(sites[0], 2); PO.orbita = 0; }); dice('lontani', () => { due(1); crew.forEach(u => { u.x = u.tx = 60; }); });
      const forte = () => { livella(sites[0], 2); PO.orbita = PO.rinforzi = 50; }; dice('torrette', () => { forte(); due(1); }); dice('infermeria', () => { forte(); due(2); }); dice('covi', () => { forte(); due(2); place('infermeria', -9, 6, false); });
      dice('difficile', () => { RI.volte = 3; }); dice('ancora', () => { C.ore = 700; due(1); RI.volte = 2; }); return o;
    });
    assert.deepEqual(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v[0]])), { poche: 'turret1', nucleo: 'hub2', cristalli: 'turret1', raggio: 'orbita', lontani: 'squadra', torrette: 'turret2', infermeria: 'infermeria1', covi: 'squadra', difficile: 'scudo', ancora: 'hub2' }); for (const [k, v] of Object.entries(r)) assert.ok(v[1] && v[2], k);
  }),

  prova('caduta: sul telefono la scelta sta nello schermo e un tocco dato per sbaglio non conta', async p => {
    await su(p); for (const [w, h] of [[390, 780], [320, 568], [844, 390], [667, 331]]) {
      await p.setViewportSize({ width: w, height: h }); const subito = await p.evaluate(() => { setView('cave'); C.ore = 700; parteOndata(12); C.hp = 0; C.over = false; fall(); return [$('again').disabled, $('dallaprima').disabled]; }); assert.deepEqual(subito, [true, true], 'nel primo istante i pulsanti dormono'); await p.waitForFunction(() => !$('again').disabled);
      const f = await p.evaluate(() => ['again', 'dallaprima', 'consiglio'].map(i => { const r = $(i).getBoundingClientRect(); return [r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, r.height]; })); for (const [si, alto] of f) assert.ok(si && alto >= 44, `${w}×${h} ${JSON.stringify(f)}`);
      await p.evaluate(() => { $('over').hidden = true; C.over = false; C.hp = 100; });
    }
  }, true)
];
