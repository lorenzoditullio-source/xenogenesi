// Prove della colonia che cresce: livelli, edifici nuovi, truppe, poteri, missioni, foto, salvataggio

const assert = require('node:assert/strict');
/* in superficie, con tutto ciò che le caverne danno alla colonia già trovato */
const su = p => p.evaluate(() => { Object.assign(H, { rampino: true, corrente: true, tuta: true, celle: 3, spore: true, stivali: true, open: 1 }); swap(); run(2); clearFoes(); passo = 9; C.ore = 1e5; hud(); });

module.exports = prova => [

  prova('colonia: ogni edificio sale di tre livelli, costa quanto promesso e fa davvero di più', async p => {
    await su(p); const r = await p.evaluate(() => {
      const o = []; livella(sites[0], 3); livella(sites[1], 3); let i = 0;
      for (const k in EDIFICI) {
        const e = EDIFICI[k], s = place(k, 20 + 6 * (i % 5), 22 + 6 * (i++ / 5 | 0), false), prima = Object.keys(VOCI).map(v => val(s, v)), g = s.g, ore = C.ore, su = [sali(s), sali(s), sali(s)], dopo = Object.keys(VOCI).map(v => val(s, v));
        o.push([k, su, s.liv, ore - C.ore == e.costo[1] + e.costo[2], dopo.some((v, i) => v > prima[i]), g != s.g && !land.children.includes(g) && land.children.includes(s.g)]);
      }
      C.ore = 10; const t = place('turret', -20, 22, false), senza = [sali(t), t.liv, $('msg').textContent]; run(2); __x.draw(); return { o, senza, errore: R.getContext().getError() };
    });
    assert.equal(r.o.length, 11); for (const x of r.o) assert.deepEqual(x.slice(1), [[true, true, false], 3, true, true, true], x[0]);
    assert.deepEqual(r.senza.slice(0, 2), [false, 1]); assert.match(r.senza[2], /mancano 90 cristalli/); assert.equal(r.errore, 0);
  }),

  prova('colonia: il Nucleo e la Caserma sbloccano il resto, e il pulsante chiuso porta a chi lo apre', async p => {
    await su(p); const stato = () => p.evaluate(() => { hud(); return ['bMo', 'bGe', 'bMe', 'bCa'].map(i => $(i).classList.contains('chiusa')); }); assert.deepEqual(await stato(), [true, true, true, true]); assert.ok(!await p.isVisible('#porbita'));
    await p.click('#bMo'); assert.ok(await p.isVisible('#scheda')); assert.match(await p.innerText('#chi'), /Nucleo/); assert.match(await p.innerText('#msg'), /Nucleo al livello 2/); await p.click('#bMigliora'); assert.match(await p.innerText('#msg'), /raggio orbitale/);
    await p.click('#bVia'); await p.click('#bMe'); assert.match(await p.innerText('#chi'), /Caserma/); await p.click('#bMigliora'); await p.click('#bVia'); assert.deepEqual(await stato(), [false, false, false, false]); assert.ok(await p.isVisible('#porbita') && await p.isVisible('#prinforzi') && !await p.isVisible('#pscudo'));
    const r = await p.evaluate(() => { const n = crew.length; $('bMe').click(); $('bCa').click(); const t = crew.slice(n).map(u => u.tipo), d = [], prova = (k, x) => { const c = bloccato(k); return c && c[0]; }; let i = 0; while (difese() < 10) place('turret', -30 + 4 * (i++ % 6), 24 + 4 * (i / 6 | 0), false); d.push(prova('turret'), prova('mortaio'), prova('extractor')); livella(sites[0], 3); d.push(prova('turret')); place('radar', -20, 0, false); d.push(prova('radar')); return { t, d }; });
    assert.deepEqual(r.t, ['medico', 'camminatore']); assert.deepEqual(r.d, ['difese 10 di 10', 'difese 10 di 10', null, null, '1 di 1']);
  }),

  prova('colonia: la scheda si apre toccando l’edificio, lo migliora, lo smonta e si chiude', async p => {
    await su(p); await p.evaluate(() => { place('turret', 4, -13, false); C.tx = 4; C.tz = -9; run(.1); hud(); }); const tocca = (x, y, z) => p.evaluate(([x, y, z]) => scr(x, y, z), [x, y, z]).then(([a, b]) => p.mouse.click(a, b)), dove = () => p.evaluate(() => crew.map(u => [u.tx, u.tz]).join());
    const prima = await dove(); await tocca(4, 1.5, -13); assert.ok(await p.isVisible('#scheda')); assert.equal(await dove(), prima, 'la squadra non deve partire'); assert.match(await p.innerText('#cosa'), /Danno 2 → 3,8/); assert.ok(await p.evaluate(() => getComputedStyle(document.querySelector('#ritratto .foto')).backgroundImage.includes('oggetti.webp')));
    const c = await p.evaluate(() => C.ore); await p.click('#bMigliora'); assert.deepEqual(await p.evaluate(() => [scelto.liv, EDIFICI.turret.costo[1]]), [2, 100]); assert.match(await p.innerText('#bSmonta'), /ridà 120/); const n = await p.evaluate(() => sites.length); await p.click('#bSmonta'); assert.equal(await p.evaluate(() => sites.length), n - 1); assert.ok(await p.evaluate(c => Math.abs(C.ore - (c - 100 + 120)) < 5, c)); assert.ok(await p.isVisible('#lista'));
    await tocca(0, 3, 0); assert.match(await p.innerText('#chi'), /Nucleo/); assert.ok(!await p.isVisible('#bSmonta'), 'il Nucleo non si smonta'); await p.keyboard.press('Escape'); assert.ok(!await p.isVisible('#scheda'));
  }),

  prova('colonia: mortaio, pilone, infermeria e medico fanno il loro mestiere', async p => {
    await su(p); const r = await p.evaluate(() => {
      while (crew.length > 1) land.remove(crew.pop().g); const solo = crew[0], via = () => { Object.assign(solo, { x: -12, z: 26, tx: -12, tz: 26 }); sites.forEach(s => s.cd = 1e9); clearFoes(); }; via();
      /* un gruppo fermo a venti metri dal mortaio */
      const m = place('mortaio', -10, -14, false), gruppo = [0, 1.4, 2.8].map(d => { const f = rise('straziatore', 10 + d, -14); f.hp = 1000; return f; }), fermi = () => gruppo.forEach((f, i) => Object.assign(f, { x: 10 + i * 1.4, z: -14, vx: 0, vz: 0, air: false, cd: 9, act: '' })); for (let i = 0; i < 420; i++) { fermi(); __x.step(1 / 60); } const colpiti = gruppo.map(f => 1000 - f.hp);
      clearFoes(); const vicino = rise('straziatore', -10, -19); vicino.hp = 1000; m.cd = 0; for (let i = 0; i < 300; i++) { Object.assign(vicino, { x: -10, z: -19, vx: 0, vz: 0, cd: 9, act: '' }); __x.step(1 / 60); } const sotto = 1000 - vicino.hp;
      /* la stessa corsa con e senza pilone */
      const corsa = () => { via(); const f = rise('colosso', 30, 10); f.hp = 1e6; f.yaw = Math.PI / 2; const x = f.x; run(3); return x - f.x; }; smonta(m); const libera = corsa(), g = place('gelo', 26, 14, false), gelata = corsa(); smonta(g);
      via(); const inf = place('infermeria', -22, 26, false); Object.assign(solo, { x: -22, z: 21, tx: -22, tz: 21, hp: 3 }); C.hp = 50; run(3); const curato = solo.hp - 3, riparata = C.hp - 50; smonta(inf); solo.hp = 3; C.hp = 50; run(3); const senza = [solo.hp - 3, C.hp - 50];
      const med = recruit(-22, 23, 'medico'); solo.hp = 3; run(3); return { colpiti, sotto, libera, gelata, curato, riparata, senza, medico: solo.hp - 3, spara: med.tipo };
    });
    assert.ok(r.colpiti.every(n => n >= 8), `il mortaio colpisce tutto il gruppo: ${r.colpiti}`); assert.equal(r.sotto, 0, 'il mortaio non spara da vicino'); assert.ok(r.gelata < r.libera * .72, `${r.gelata} contro ${r.libera}`);
    assert.ok(r.curato > 2.5 && r.riparata > .2, JSON.stringify(r)); assert.deepEqual(r.senza, [0, 0]); assert.ok(r.medico > 4, `il medico cura ${r.medico}`);
  }),

  prova('colonia: i poteri colpiscono dove si tocca, portano soldati, fermano i danni e poi si ricaricano', async p => {
    await su(p); await p.evaluate(() => { livella(sites[0], 3); sites.forEach(s => s.cd = 1e9); crew.forEach(u => Object.assign(u, { x: -12, z: 26, tx: -12, tz: 26 })); C.tx = 6; C.tz = -18; for (let i = 0; i < 6; i++) { const f = rise('straziatore', 4 + i % 3 * 1.5, -22 + (i / 3 | 0) * 1.5); f.act = ''; } stepLand(0, time); hud(); });
    await p.click('#porbita'); assert.match(await p.innerText('#sel'), /Raggio orbitale/); const [x, y] = await p.evaluate(() => { const f = foes[4]; return scr(f.x, 0, f.z); }); await p.mouse.click(x, y); const r = await p.evaluate(() => { const n = foes.length; run(1.3); hud(); return [n, foes.length, pronto('orbita'), $('porbita').innerText]; }); assert.equal(r[0], 6); assert.ok(r[1] <= 1, `ne restano ${r[1]}`); assert.equal(r[2], false); assert.match(r[3], /1:0\d/);
    await p.click('#porbita'); assert.match(await p.innerText('#msg'), /pronto fra \d+ secondi/); const n = await p.evaluate(() => { clearFoes(); return crew.length; }); await p.click('#prinforzi'); assert.equal(await p.evaluate(() => { run(4); return crew.length; }), n + 3);
    await p.click('#pscudo'); const s = await p.evaluate(() => { C.hp = 60; colpita(20); const con = C.hp; run(12.5); const a = C.hp; colpita(20); return [con, a - C.hp > 5, (run(120), pronto('scudo')), pronto('orbita')]; }); assert.deepEqual(s, [60, true, true, true]);
  }),

  prova('colonia: le missioni vanno una alla volta, premiano e saltano ciò che è già fatto', async p => {
    await p.evaluate(() => { swap(); run(2); clearFoes(); hud(); }); assert.equal(await p.evaluate(() => { livella(sites[3], 2); run(1.2); return MI.fatte.size; }), 0, 'prima viene la guida'); await p.evaluate(() => { $('chiudi').click(); C.ore = 0; MI.t = 0; OB.zitto = 0; Object.assign(H, { relic: true, caldo: true, rampino: true, corrente: true, tuta: true, celle: 3, spore: true, stivali: true, open: 1 }); });
    const r = await p.evaluate(() => { const dopo = () => { const a = [C.ore, AR.punti]; run(.7); hud(); return [[...MI.fatte].pop(), Math.round(C.ore - a[0]), AR.punti - a[1]]; }, o = [dopo()]; const ind = $('bIn').classList.contains('indica'); place('infermeria', -8, -8, false); o.push(dopo()); PA.luoghi.add(3); o.push(dopo()); const meta = ($('msg').hidden = true, sayT = 0, hud(), $('meta').textContent); place('radar', -9, 14, false); o.push(dopo()); return { o, ind, meta, esplora: $('pSp').classList.contains('indica') }; });
    assert.equal(r.o[0][0], 'torretta'); assert.ok(r.o[0][1] >= 50 && r.o[0][1] < 60, JSON.stringify(r.o)); assert.ok(r.ind, 'l’infermeria è in evidenza'); assert.equal(r.o[1][0], 'infermeria'); assert.deepEqual([r.o[2][0], r.o[2][2]], ['segnale', 10]); assert.match(r.meta, /radar.*60 cristalli/); assert.equal(r.o[3][0], 'radar'); assert.ok(r.esplora, 'poi si accende Esplora');
    const tutte = await p.evaluate(() => { mondo = 2; livella(sites.find(s => s.kind == 'radar'), 2); livella(sites[0], 3); livella(sites[1], 2); place('mortaio', 20, 0, false); usati.add('orbita'); recruit(0, 9, 'medico'); recruit(0, 9, 'camminatore'); recruit(0, 9, 'camminatore'); for (let i = 0; i < 4; i++) place('extractor', 10 + i, 14, false, 3); LUOGHI.forEach((_, i) => PA.luoghi.add(i)); COVI.forEach(c => c.vivo = false); SP.partite = 1; for (const k in REPERTI) SP.reperti.add(k); run(25); hud(); return [MI.fatte.size, MISSIONI.length, new Set(MISSIONI.map(m => m.id)).size, missione()]; }); assert.equal(tutte[0], tutte[1]); assert.equal(tutte[2], tutte[1]); assert.equal(tutte[3], undefined);
  }),

  prova('colonia: il salvataggio ricorda livelli, poteri, missioni e medici, e apre anche quelli vecchi', async p => {
    const r = await p.evaluate(() => {
      const dico = () => ({ sites: sites.map(s => [s.kind, s.liv, s.x, s.z]).join(' '), crew: crew.map(u => u.tipo + u.hp.toFixed(1)).join(), po: Object.values(PO).join(), mi: [...MI.fatte].join(), usati: [...usati].join(), v: C.v }), nuova = JSON.stringify(dico());
      swap(); run(2); clearFoes(); livella(sites[0], 2); rafforza(() => livella(sites[1], 3)); livella(sites[3], 3); place('mortaio', 10, -2, false, 2); recruit(3, 9, 'medico'); PO.orbita = 33; for (const k of ['torretta', 'infermeria', 'segnale', 'covo']) MI.fatte.add(k); usati.add('orbita'); C.n = 12; C.v = 9; const s = JSON.parse(JSON.stringify(fotografa())), a = dico(); newGame(); const pulita = JSON.stringify(dico()) == nuova; ripristina(s); const b = dico();
      /* come li scriveva la 0.14: niente livelli, poteri, missioni, tipi */
      for (const k of ['livelli', 'poteri', 'missioni']) delete s[k]; delete s.C.v; s.sites = [['turret', 10, -2]]; s.crew = s.crew.map(u => u.slice(0, 5)); s.crew[0][3] = true; ripristina(s); const vecchio = { livelli: sites.map(s => s.liv).join(), tipi: crew.slice(0, 2).map(u => u.tipo).join(), mi: MI.fatte.size, v: C.v }; s.missioni = { n: 5, usati: ['orbita'] }; ripristina(s); const di15 = [...MI.fatte].join();   /* la 0.15 salvava quante, nel suo ordine */
      s.livelli = [99, 'x', null, -3]; s.poteri = { orbita: 'boh' }; s.missioni = { n: 1e9, usati: 7 }; ripristina(s); run(.2); const tutte = MI.fatte.size; s.missioni = { fatte: ['radar', 'boh', 'radar', 3] }; ripristina(s); return { a, b, pulita, vecchio, di15, rotto: [sites.slice(0, 4).map(s => s.liv).join(), PO.orbita, tutte, [...MI.fatte].join()] };
    });
    assert.ok(r.pulita, 'la partita nuova ricomincia da capo'); assert.deepEqual(r.b, r.a); assert.deepEqual(r.vecchio, { livelli: '1,1,1,1,1', tipi: 'camminatore,fante', mi: 0, v: 5 }); assert.equal(r.di15, 'torretta,infermeria,segnale,radar,nucleo2'); assert.deepEqual(r.rotto, ['3,1,1,1', 0, 12, 'radar']);
  }),

  prova('colonia: lo sciame cresce e porta i Titani, ma non mentre esplori; la caserma rimpiazza chi cade', async p => {
    const r = await p.evaluate(() => {
      const t = [5, 9, 10, 14, 15, 20].map(n => swarm(n).filter(k => k == 'titano').length); swap(); run(2); clearFoes(); passo = 9; C.ore = 1000; crew.forEach(u => u.cd = 1e9); sites.forEach(s => s.cd = 1e9);
      const vita = v => { C.v = v; const h = rise('straziatore', 25, -20).hp; clearFoes(); return h; }, forti = [vita(0), vita(5), vita(15)]; C.v = 6; C.wave = 0; run(.1); const su = C.v; clearFoes(); swap(); run(2); C.wave = 0; run(.1); const giu = C.v; clearFoes();
      const n = crew.length, ore = C.ore; wound(crew[0], 1e9); wound(crew.find(u => u.big), 1e9); run(12); const nati = [n, crew.length, Math.round(ore - C.ore + 12 * rendita())]; swap(); run(2); return { t, forti, su, giu, nati, msg: $('msg').textContent };
    });
    assert.deepEqual(r.t, [0, 0, 1, 0, 1, 1]); assert.equal(r.forti[0], r.forti[1]); assert.ok(r.forti[2] > r.forti[1] * 1.8, r.forti.join()); assert.deepEqual([r.su, r.giu], [7, 7]); assert.equal(r.nati[0], r.nati[1]); assert.ok(r.nati[2] > 90 && r.nati[2] < 110, `spesi ${r.nati[2]}`); assert.match(r.msg, /Mentre eri via: un’ondata respinta, 2 soldati caduti e 2 rimpiazzati/);
  }),

  prova('colonia: ogni cosa che si costruisce, si addestra o si compra ha la sua foto', async p => {
    const r = await p.evaluate(async () => {
      const serve = [...Object.keys(EDIFICI).flatMap(k => [1, 2, 3].map(l => k + l)), ...Object.keys(TRUPPE), ...Object.keys(POTERI), ...Object.keys(ARMI), ...Object.keys(DOTAZIONI), ...Object.keys(MIGLIORIE), ...Object.values(STRADE).flatMap(Object.keys), 'ambra', ...Object.keys(REPERTI), 'bussola', ...new Set([...Array(30).keys()].flatMap(n => swarm(n + 1))), 'squadra', 'reliquia'], i = new Image(); m = new Image(); i.src = 'foto/oggetti.webp'; m.src = 'foto/mete.webp'; await i.decode(); await m.decode();
      swap(); run(2); passo = 9; hud(); apriArsenale(); const senza = [...document.querySelectorAll('.casella, #arsenale .due button, #ways button')].filter(b => !b.querySelector('.foto')).length; return { mancano: serve.filter(k => !FOTO.includes(k)), doppie: FOTO.length - new Set(FOTO).size, mete: [m.naturalWidth, m.naturalHeight, Object.keys(METE).length], misure: [i.naturalWidth, i.naturalHeight], giuste: [COLONNE * 192, Math.ceil(FOTO.length / COLONNE) * 192], senza };
    });
    assert.deepEqual(r.mancano, []); assert.equal(r.doppie, 0); assert.deepEqual(r.misure, r.giuste, 'dopo una modifica all’elenco: npm run foto'); assert.deepEqual(r.mete, [1920, 1620, 6], 'le vedute: due per riga, 960 × 540'); assert.equal(r.senza, 0);
  }),

  prova('colonia: sul telefono le caselle scorrono con il dito e quella in evidenza si porta in vista', async p => {
    await su(p); const cdp = await p.context().newCDPSession(p), sx = () => p.evaluate(() => $('lista').scrollLeft), b = await p.locator('#lista').boundingBox(), y = b.y + 40, dito = (type, ...pt) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt.map(([x, y]) => ({ x, y })) });
    const fino = id => p.evaluate(id => { MI.fatte.clear(); for (const m of MISSIONI) { if (m.id == id) break; MI.fatte.add(m.id); } vista = '?'; hud(); }, id); await fino('infermeria'); const inVista = i => p.evaluate(i => { const a = $(i).getBoundingClientRect(), l = $('lista').getBoundingClientRect(); return a.left >= l.left - 1 && a.right <= l.right + 1; }, i); assert.ok(await inVista('bIn'), 'infermeria'); await fino('mortaio'); assert.ok(await inVista('bMo'), 'mortaio');
    const prima = await sx(), n = await p.evaluate(() => [C.tx, crew.length, sites.length, !!C.plan].join()); await dito('touchStart', [b.x + 60, y]); for (let i = 1; i < 9; i++) { await dito('touchMove', [b.x + 60 + i * 22, y]); await p.waitForTimeout(16); } await dito('touchEnd'); await p.waitForTimeout(200); assert.ok(await sx() < prima - 60, `scorre: da ${prima} a ${await sx()}`); assert.equal(await p.evaluate(() => [C.tx, crew.length, sites.length, !!C.plan].join()), n, 'scorrere non preme niente');
  }, true)
];
