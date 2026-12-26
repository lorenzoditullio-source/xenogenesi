// Prove dell'esplorazione: tempesta, covi, frammenti, truppe di guardia, spedizioni, reperti

const assert = require('node:assert/strict');
/* nella colonia, senza ragni né ondate, con molti cristalli; le missioni non danno premi, così i conti tornano */
const su = p => p.evaluate(() => { swap(); run(2); clearFoes(); passo = 9; C.ore = 1e4; MI.t = 1e9; hud(); });
const metti = `window.metti = (u, x, z) => Object.assign(u, { x, z, tx: x, tz: z, vx: 0, vz: 0, va: null }); window.sola = () => { while (crew.length > 1) land.remove(crew.pop().g); return crew[0]; };`;

module.exports = prova => [

  prova('esplora: la tempesta copre ciò che nessuno ha visto, si dirada con truppe e radar, e si ritrova nel salvataggio', async p => {
    await su(p); await p.evaluate(metti); const r = await p.evaluate(() => {
      const chiare = () => TE.visto.reduce((n, v) => n + v, 0), q = casellaT(-36, 0), inizio = [coperto(0, 0), coperto(nest.x, nest.z), coperto(-36, 0), vieta('turret', -36, 0)], n0 = chiare(), scura = TE.ora[q];
      metti(crew[0], -36, 0); run(.6); const passa = [coperto(-36, 0), vieta('turret', -36, 0)], n1 = chiare(); run(1.6); const svanita = [scura, TE.ora[q]];
      const d = place('radar', 16, 14, false); run(4); const n2 = chiare(); livella(d, 3); run(5); const n3 = chiare(); __x.draw(); const errore = R.getContext().getError();
      const s = JSON.parse(JSON.stringify(fotografa())); newGame(); const nuova = chiare(); ripristina(s); const torna = chiare();
      /* un salvataggio di prima della 0.16, poi uno rovinato: restano chiari la base e i luoghi già scoperti */
      delete s.tempesta; s.luoghi = [1]; s.sites = []; s.crew.forEach(u => { u[0] = 0; u[1] = 9; }); ripristina(s); const vecchio = [coperto(0, 0), coperto(LUOGHI[1].x, LUOGHI[1].z), coperto(-36, 0)]; s.tempesta = 'rovinata!'; ripristina(s); const rotto = [coperto(0, 0), coperto(-36, 0)];
      Q.won = true; run(.5); return { inizio, passa, svanita, n: [n0, n1, n2, n3], nuova, torna, vecchio, rotto, vinta: chiare() == TE.visto.length, errore };
    });
    assert.deepEqual(r.inizio.slice(0, 3), [false, false, true]); assert.match(r.inizio[3], /tempesta/); assert.deepEqual(r.passa, [false, '']); assert.deepEqual(r.svanita, [255, 0]); assert.ok(r.n[0] < r.n[1] && r.n[1] < r.n[2] && r.n[2] < r.n[3], r.n.join());
    assert.ok(r.nuova <= r.n[0], 'la partita nuova ricomincia coperta'); assert.equal(r.torna, r.n[3]); assert.deepEqual(r.vecchio, [false, false, true]); assert.deepEqual(r.rotto, [false, true]); assert.ok(r.vinta, 'morta la Matriarca il cielo è sereno'); assert.equal(r.errore, 0);
  }),

  prova('esplora: un covo si sveglia, avvisa chi è in pochi, sputa acido e si ferisce con ogni arma', async p => {
    await su(p); await p.evaluate(metti); const r = await p.evaluate(() => {
      const c = COVI[1], u = sola(); u.hp = 1e6; metti(u, c.x + 12, c.z); run(.5); const sveglia = [c.svegli, foes.length, $('msg').textContent]; let palla = false; for (let i = 0; i < 700 && !palla; i++) { __x.step(1 / 60); palla = c.volo >= 0; } const pozze = land.pools.filter(q => q.t < q.life).length; run(1.4); const pozza = land.pools.filter(q => q.t < q.life).length;
      /* da qui il covo resta addormentato: ogni arma da sola, contro il covo intero */
      const ferite = (fa, s) => { clearFoes(); metti(u, 0, 14); Object.assign(c, { hp: c.vita, svegli: true, t: 1e9, cd: 1e9 }); fa(); for (let i = 0; i < s * 60; i++) { c.t = c.cd = 1e9; __x.step(1 / 60); } return c.vita - c.hp; };
      rivela(c.x, c.z, 40); let s; const o = { truppe: ferite(() => metti(u, c.x + 8, c.z), 2), torretta: ferite(() => s = place('turret', c.x - 12, c.z, false), 3) }; smonta(s); o.mortaio = ferite(() => s = place('mortaio', c.x - 20, c.z, false), 5); smonta(s); o.raggio = ferite(() => colpisci(c.x, c.z), 1.4); o.niente = ferite(() => { }, 1); return { sveglia, palla, pozza: pozza > pozze, o, vicino: vieta('turret', c.x + 5, c.z) };
    });
    assert.ok(r.sveglia[0] && r.sveglia[1] >= 7, JSON.stringify(r.sveglia)); assert.match(r.sveglia[2], /Siete in pochi.*almeno 12 soldati/); assert.ok(r.palla && r.pozza, 'sputa e lascia una pozza'); for (const k of ['truppe', 'torretta', 'mortaio', 'raggio']) assert.ok(r.o[k] > 0, `${k}: ${JSON.stringify(r.o)}`); assert.equal(r.o.niente, 0); assert.match(r.vicino, /covo/);
  }),

  prova('esplora: distruggere i covi premia, rimpicciolisce le ondate e resta nel salvataggio', async p => {
    await su(p); await p.evaluate(metti); const r = await p.evaluate(() => {
      const onda = n => { clearFoes(); const l = Array(24).fill('straziatore'), a = dirotta(l, n).length, b = COVI.map(c => foes.filter(f => Math.hypot(f.x - c.x, f.z - c.z) < 9).length); clearFoes(); return [a, b.join()]; }, prima = onda(COVO.da - 1), tutti3 = onda(COVO.da);
      const c = COVI[0], u = crew[0]; Object.assign(c, { hp: 2, svegli: true, t: 1e9, cd: 1e9 }); metti(u, c.x + 8, c.z); const a = [C.ore, AR.punti]; let t = 0; while (c.vivo && t < 6) { run(.25); t += .25; } const premio = [c.vivo, Math.round((C.ore - a[0] - t * rendita()) / 10) * 10, AR.punti - a[1], $('msg').textContent]; metti(u, 0, 9);
      COVI[2].hp = 77; COVI[2].quiete = 0; const s = JSON.parse(JSON.stringify(fotografa())); newGame(); const nuova = COVI.map(c => c.vivo).join(); ripristina(s); const torna = COVI.map(c => [c.vivo, Math.round(c.hp)].join(' ')), due = onda(COVO.da); s.covi = 'boh'; ripristina(s); const rotto = COVI.map(c => c.hp).join();
      COVI.forEach(c => damage(c, 1e6)); const zero = onda(12); return { prima, tutti3, premio, nuova, torna, due, rotto, zero, tutti: $('msg').textContent };
    });
    assert.deepEqual(r.prima, [24, '0,0,0'], 'le prime ondate escono solo dal nido'); assert.deepEqual(r.tutti3, [18, '2,2,2']); assert.deepEqual(r.premio.slice(0, 3), [false, 140, 20]); assert.match(r.premio[3], /Covo distrutto.*restano 2/); assert.equal(r.nuova, 'true,true,true'); assert.deepEqual(r.torna, ['false 0', 'true 300', 'true 77']);
    assert.deepEqual(r.due, [18, '0,2,2'], 'il covo distrutto non manda più nessuno'); assert.equal(r.rotto, '300,300,300'); assert.deepEqual(r.zero, [18, '0,0,0']); assert.match(r.tutti, /ultimo/);
  }),

  prova('esplora: i frammenti si raccolgono passandoci vicino, una volta sola', async p => {
    await su(p); await p.evaluate(metti); const r = await p.evaluate(() => {
      const f = FRAMMENTI[2], u = sola(), ore = s => { const a = C.ore, k = rendita(); run(s); return Math.round(C.ore - a - k * s); }, prima = coperto(f.x, f.z); metti(u, f.x + 1.5, f.z); const uno = ore(.5), msg = $('msg').textContent, due = ore(.5); metti(u, 0, 9); run(.2); metti(u, f.x, f.z); const tre = ore(.5);
      const s = JSON.parse(JSON.stringify(fotografa())); newGame(); const nuova = FRAMMENTI.filter(f => f.preso).length; ripristina(s); const torna = FRAMMENTI.map((f, i) => f.preso ? i : -1).filter(i => i >= 0).join(), quattro = ore(.5); delete s.frammenti; ripristina(s); return { n: FRAMMENTI.length, prima, uno, msg, due, tre, nuova, torna, quattro, vecchio: FRAMMENTI.filter(f => f.preso).length, posti: FRAMMENTI.filter(f => Math.hypot(f.x, f.z) > CAMPO || ROCCE.some(q => Math.hypot(q.x - f.x, q.z - f.z) < q.r + 1)).length };
    });
    assert.equal(r.n, 14); assert.ok(r.prima, 'sta sotto la tempesta'); assert.deepEqual([r.uno, r.due, r.tre, r.quattro], [25, 0, 0, 0]); assert.match(r.msg, /frammento.*25 cristalli/); assert.equal(r.nuova, 0); assert.equal(r.torna, '2'); assert.equal(r.vecchio, 0); assert.equal(r.posti, 0, 'tutti raggiungibili');
  }),

  prova('esplora: le truppe vicine alla base corrono da sole a difenderla e poi tornano al loro posto', async p => {
    await su(p); await p.evaluate(metti); const r = await p.evaluate(() => {
      sites.forEach(s => s.cd = 1e9); const u = sola(), ragno = (x, z) => { const f = rise('straziatore', x, z); f.hp = 6; return f; }, fermo = f => { Object.assign(f, { vx: 0, vz: 0, cd: 9, act: '', air: false }); }; u.hp = 1e6;
      const prova = (x, z, fx, fz) => { clearFoes(); metti(u, x, z); u.tg = 0; const f = ragno(fx, fz); let lontano = 0; for (let i = 0; i < 480 && !f.dead; i++) { fermo(f); f.x = fx; f.z = fz; __x.step(1 / 60); lontano = Math.max(lontano, Math.hypot(u.x - x, u.z - z)); } const morto = !!f.dead; clearFoes(); run(6); return [morto, lontano > 3, Math.hypot(u.x - x, u.z - z) < 1.2]; };
      const base = prova(-14, 12, 14, 14), fuori = prova(-34, 8, -14, 8), lontano = prova(-14, 12, 26, 20);
      /* un ordine vale più della guardia */
      clearFoes(); metti(u, -14, 12); u.tg = 0; const f = ragno(14, 14); for (let i = 0; i < 30; i++) { fermo(f); __x.step(1 / 60); } const va = !!u.va; u.sel = true; order({ x: -20, z: 18 }); const ordine = [u.va, Math.round(u.tx), Math.round(u.tz)];
      /* il medico corre dal ferito, anche lontano da lui */
      clearFoes(); metti(u, 16, 12); u.tipo == 'fante' && (u.hp = 2); const m = recruit(-16, 12, 'medico'); m.tg = 0; run(7); return { base, fuori, lontano, va, ordine, cura: u.hp > 3 };
    });
    assert.deepEqual(r.base, [true, true, true], 'va, abbatte, torna'); assert.deepEqual(r.fuori, [false, false, true], 'chi è lontano dalla base resta dov’è'); assert.deepEqual(r.lontano, [false, false, true], 'un ragno lontano non lo smuove'); assert.ok(r.va); assert.deepEqual(r.ordine, [null, -20, 18]); assert.ok(r.cura, 'il medico raggiunge il ferito');
  }),

  prova('esplora: una spedizione dal pulsante al ritorno, sul telefono', async p => {
    await su(p); await p.evaluate(() => { while (crew.length < 9) recruit(4, 9); hud(); }); assert.ok(!await p.isVisible('#pSp'), 'senza radar non si parte'); await p.evaluate(() => { place('radar', -9, -9, false); run(.2); hud(); });
    /* i pulsanti in fila stanno tutti nello schermo anche con tutti i poteri */
    await p.evaluate(() => { livella(sites[0], 3); crew[0].tx = 40; hud(); }); assert.ok(await p.evaluate(() => { const l = [...document.querySelectorAll('#poteri .casella')].filter(b => !b.hidden).map(b => b.getBoundingClientRect()); return l.length == 5 && l.every(r => r.left >= 0 && r.right <= innerWidth && r.width >= 44); }), 'cinque pulsanti nello schermo'); await p.evaluate(() => { crew[0].tx = 4; hud(); });
    await p.click('#pSp'); assert.ok(await p.isVisible('#spedizioni')); assert.match(await p.innerText('#squadre'), /0 di 1 fuori/); assert.equal(await p.locator('#mete .cartolina').count(), 6); assert.equal(await p.locator('#reperti .foto').count(), 6); assert.ok(await p.evaluate(() => { const f = () => [C.ore, stats.t, C.wave].join(), a = f(); run(1); return f() == a; }), 'il gioco aspetta');
    assert.match(await p.innerText('[data-meta=torre] em'), /radar al livello 2/); await p.click('[data-meta=torre]'); assert.ok(await p.isVisible('#spedizioni'), 'non si parte'); await p.click('[data-meta=cratere]'); assert.ok(!await p.isVisible('#spedizioni')); assert.match(await p.innerText('#msg'), /3 soldati in viaggio verso il cratere di vetro/);
    const via = await p.evaluate(() => { const n = crew.length; run(7); hud(); return [n, crew.length, fuori(), imbarco.length, lancio.t, $('res').textContent]; }); assert.deepEqual(via.slice(0, 5), [6, 6, 3, 0, -1]); assert.match(via[5], /Truppe 6 \+3 via/); await p.click('#pSp'); assert.match(await p.innerText('[data-meta=cratere] em'), /Arrivano fra 1:0/); assert.match(await p.innerText('[data-meta=relitto] em'), /già una squadra/); await p.click('#chiudiSpe');
    await p.evaluate(() => { SP.via[0].t = .1; say('Un altro messaggio.', 2); run(1); }); assert.match(await p.innerText('#msg'), /altro messaggio/); await p.evaluate(() => { run(1.2); hud(); }); assert.match(await p.innerText('#msg'), /cratere di vetro.*aspetta un tuo ordine/, 'l’avviso aspetta il suo turno'); assert.match(await p.innerText('#pSp'), /Decidi/); await p.click('#pSp'); assert.ok(await p.isVisible('#incontro')); assert.match(await p.innerText('#premio'), /Lente di vetro/); assert.match(await p.innerText('#rischia'), /Portate via la lente\s+Ma tornano tutti ustionati/); assert.match(await p.innerText('#sicuri'), /160 cristalli, tornano tutti/);
    await p.click('#dopo'); assert.ok(await p.isVisible('#spedizioni') && !await p.isVisible('#incontro'), 'decidere dopo porta alle mete'); await p.click('[data-meta=cratere]'); assert.ok(await p.isVisible('#incontro')); await p.click('#rischia'); assert.ok(!await p.isVisible('#incontro'));
    const casa = await p.evaluate(() => { run(17); hud(); const b = crew.slice(-3); return [crew.length, fuori(), SP.via.length, ha('lente'), b.every(u => u.hp < 9 * .4), b.every(u => Math.hypot(u.x, u.z) < 26), largo('orbita') > POTERI.orbita.raggio, ricarica('orbita'), R.getContext().getError()]; }); assert.deepEqual(casa, [9, 0, 0, true, true, true, true, 50, 0]); assert.match(await p.innerText('#msg'), /Lente di vetro: il raggio/);
  }, true),

  prova('esplora: ogni meta dà quello che promette e chi rischia ne paga il prezzo', async p => {
    await su(p); const r = await p.evaluate(() => {
      livella(sites[0], 3); livella(place('radar', -9, -9, false), 3); passo = 9; const giro = (k, rischia) => { clearFoes(); C.hp = 100; while (crew.length < 14) recruit(4, 9); crew.forEach(u => u.hp = vitaMax(u)); sites.forEach(s => s.cd = 1e9); const n = crew.length, persi = stats.lost; if (!parte(k)) return k + ' non parte: ' + ferma(k); const v = SP.via[0]; v.t = 0; run(5); if (v.fase != 'attesa') return k + ' ' + v.fase; ordina(v, rischia); v.t = 0; const a = [C.ore, AR.punti]; let t = 0; while (SP.via.length && t++ < 100) run(.25); const ore = Math.round((C.ore - a[0] - t * .25 * rendita()) / 10) * 10; return [n - crew.length, stats.lost - persi, ore, AR.punti - a[1], crew.slice(-1)[0].hp < 5, C.wave < 9, foes.some(f => f.kind == 'titano')].map(Number).join(); };
      const no = {}, si = {}; for (const k in METE) no[k] = giro(k, false); const nessuno = SP.reperti.size; for (const k in METE) si[k] = giro(k, true); const trovati = [...SP.reperti].join(); /* dove si è già stati: tornano da soli con una parte dei cristalli */
      clearFoes(); const a = C.ore; parte('cimitero'); SP.via[0].t = 0; run(.1); const fase = SP.via[0].fase; SP.via[0].t = 0; let t = 0; while (SP.via.length && t++ < 100) run(.25); return { no, si, nessuno, trovati, ripasso: [fase, Math.round((C.ore - a - (t * .25 + .1) * rendita()) / 10) * 10], partite: SP.partite };
    });
    assert.deepEqual(r.no, { relitto: '0,0,130,0,0,0,0', cratere: '0,0,160,0,0,0,0', oasi: '0,0,150,0,0,0,0', torre: '0,0,0,30,0,0,0', cimitero: '0,0,230,0,0,0,0', faglia: '0,0,0,40,0,0,0' }); assert.equal(r.nessuno, 0);
    assert.deepEqual(r.si, { relitto: '1,1,0,0,0,0,0', cratere: '0,0,0,0,1,0,0', oasi: '1,1,0,0,0,0,0', torre: '0,0,0,0,0,1,0', cimitero: '0,0,0,0,0,0,1', faglia: '2,2,0,0,0,0,0' }); assert.equal(r.trovati, 'reattore,lente,fiore,tavola,placca,feromone'); assert.deepEqual(r.ripasso, ['ritorno', 140]); assert.equal(r.partite, 13);
  }),

  prova('esplora: i reperti cambiano davvero la partita', async p => {
    await su(p); const r = await p.evaluate(() => {
      const tutti6 = f => { SP.reperti.clear(); const a = f(); for (const k in REPERTI) SP.reperti.add(k); const b = f(); SP.reperti.clear(); return +(b / a).toFixed(2); }, u = crew[0];
      const resa = tutti6(rendita), punti = tutti6(() => { const a = AR.punti; premiale({ s: { punti: 4 } }); return AR.punti - a; }), danni = tutti6(() => { C.hp = 90; colpita(20); return 90 - C.hp; }), raggio = tutti6(() => largo('orbita')), attesa = tutti6(() => { PO.orbita = 0; colpisci(40, 40); return PO.orbita; }); C.hp = 100;
      const guarisce = k => { SP.reperti.clear(); if (k) SP.reperti.add('fiore'); u.hp = 3; run(2); return u.hp > 3; }, fiore = [guarisce(false), guarisce(true)]; SP.reperti.clear();
      while (crew.length > 1) land.remove(crew.pop().g); const morso = () => { clearFoes(); Object.assign(u, { x: 30, z: 0, tx: 30, tz: 0, hp: vitaMax(u), va: null }); const f = rise('straziatore', 32, 0, undefined, Math.PI / 2), a = u.hp; for (let i = 0; i < 900 && u.hp == a; i++) { u.cd = 1e9; __x.step(1 / 60); } return a - u.hp; }; return { resa, punti, danni, raggio, attesa, fiore, morso: tutti6(morso) };
    });
    assert.deepEqual(r, { resa: 1.15, punti: 1.5, danni: .75, raggio: 1.3, attesa: .71, fiore: [false, true], morso: .75 });
  }),

  prova('esplora: spedizioni e limiti: radar, soldati, squadre insieme, quaranta in tutto; e il salvataggio in ogni momento', async p => {
    await su(p); const r = await p.evaluate(() => {
      const no = k => ferma(k)?.[0], o = [no('relitto')], d = place('radar', -9, -9, false); o.push(no('relitto'), no('torre'), (parte('relitto'), no('cratere'))); livella(d, 2); o.push(no('cratere'), no('cimitero'), no('faglia')); while (crew.length < 40 - fuori()) recruit(4, 9); o.push(tutti(), bloccato('fante')[0]);
      parte('torre'); livella(d, 3); parte('faglia'); o.push(SP.via.length, no('cratere'), tutti(), crew.length); const dico = () => JSON.stringify([crew.length, SP.via.map(v => [v.k, v.fase == 'scende' ? 'ritorno' : v.fase, Math.round(v.t), v.truppe.length, v.esito]), [...SP.reperti], SP.partite]);
      /* salvo mentre salgono, mentre viaggiano, mentre aspettano, mentre tornano e mentre la capsula scende */
      const giro = () => { const a = dico(), s = JSON.parse(JSON.stringify(fotografa())); newGame(); const vuota = SP.via.length + SP.reperti.size + imbarco.length + lancio.coda.length; swap(); ripristina(s); view == 'colony' || swap(); return dico() == a && vuota == 0 && leggi.call ? true : [a, dico(), vuota]; }, g = [giro()];
      run(9); g.push(giro()); SP.via[0].t = SP.via[1].t = 0; run(.1); g.push([SP.via[0].fase, giro()]); clearFoes(); ordina(SP.via[0], true); ordina(SP.via[1], false); g.push([SP.via[0].fase, giro()]); SP.via[0].t = 0; run(.05); g.push([SP.via[0].fase, giro()]); run(9); g.push([ha('reattore'), SP.via.length, tutti()]);
      const s = JSON.parse(JSON.stringify(fotografa())); s.spedizioni = { via: [null, { k: 'luna' }, { k: 'relitto', fase: 'boh', t: 1, truppe: [] }, { k: 'oasi', fase: 'attesa', t: 0, truppe: [['drago'], ['fante', 'boh', 5], ['fante', 'fucile', 'x']] }], reperti: ['lente', 'constructor', 7], partite: 'x' }; ripristina(s); const rotto = JSON.stringify(SP.via) + [...SP.reperti] + SP.partite; delete s.spedizioni; ripristina(s); return { o, g, rotto, vecchio: SP.via.length + SP.reperti.size };
    });
    assert.deepEqual(r.o, ['Serve il radar', undefined, 'Serve il radar al livello 2', 'Hai già una squadra fuori', undefined, 'Mancano 2 soldati', 'Serve il radar al livello 3', 40, '40 di 40', 3, 'Hai già 3 squadre fuori', 40, 28]); assert.deepEqual(r.g, [true, true, ['attesa', true], ['ritorno', true], ['scende', true], [true, 2, 39]]);
    assert.equal(r.rotto, '[{"k":"oasi","fase":"attesa","t":0,"esito":"","truppe":[["fante","fucile",5]]}]lente0'); assert.equal(r.vecchio, 0);
  }),

  prova('esplora: chi è nelle caverne lo viene a sapere, e la partita finita non lascia squadre in giro', async p => {
    await su(p); const r = await p.evaluate(() => {
      place('radar', -9, -9, false); while (crew.length < 9) recruit(4, 9); parte('relitto'); run(8); clearFoes(); swap(); run(2); only(() => false); sayT = 0; SP.via[0].t = .1; run(.3); const msg = $('msg').textContent, fase = SP.via[0].fase; run(2); const aspetta = SP.via[0].fase; apriSpedizioni(); const giu = $('spedizioni').hidden && $('incontro').hidden; ordina(SP.via[0], false); SP.via[0].t = 0; run(9); const torna = [SP.via.length, crew.length]; swap(); run(2);
      parte('cratere'); run(.5); const salgono = imbarco.length; fall(); newGame(); run(1); return { msg, fase, aspetta, giu, torna, salgono, dopo: [SP.via.length, imbarco.length, lancio.t, crew.length, land.children.filter(o => o.A && !crew.some(u => u.g == o)).length] };
    });
    assert.match(r.msg, /Aurora.*Risali alla colonia/); assert.deepEqual([r.fase, r.aspetta, r.giu], ['attesa', 'attesa', true]); assert.deepEqual(r.torna, [0, 9]); assert.equal(r.salgono, 3); assert.deepEqual(r.dopo.slice(0, 4), [0, 0, -1, 6]);
  })
];
