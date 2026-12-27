// Prove dello scontro con la Matriarca e del finale

const assert = require('node:assert/strict'), DENTRO = -66.39;   // DENTRO: limite della sala verso la membrana

module.exports = prova => [

  prova('la parete della membrana si attraversa solo dal foro', async p => {
    const r = await p.evaluate(() => {
      only(() => false); H.open = 1; const o = {}; stand(5, -58); H.yaw = 0; keys.KeyW = true; run(2.5); o.fianco = [H.p.x, H.p.z]; stand(0, -58); run(1.1); o.foro = H.p.z; keys.KeyW = false; return o;
    });
    assert.ok(Math.abs(r.fianco[0] - 5) < .3 && r.fianco[1] > -63, `accanto al foro finisce in ${r.fianco}`); assert.ok(r.foro < -64.5, `dal foro arriva a ${r.foro}`);
  }),

  prova('entrando nella sala la membrana si chiude e la Matriarca cade dal soffitto urlando', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); H.relic = true; H.open = 1; stand(0, -60); H.yaw = 0; run(.5); const o = { prima: Q.on, appesa: queen.roll > 3 && queen.y > 6 };
      keys.KeyW = true; run(1.6); keys.KeyW = false; o.on = Q.on; const st = new Set(); H.hurt = 1e9; for (let i = 0; i < 420; i++) { __x.step(1 / 60); st.add(queen.st); if (queen.act) st.add(queen.act); } hud();
      o.cade = st.has('caduta'); o.urla = st.has('grido'); o.aTerra = queen.roll == 0; o.chiusa = gate; o.barra = !$('boss').hidden; Q.wait = 1e9; stand(0, -70); H.yaw = Math.PI; keys.KeyW = true; run(2); keys.KeyW = false; o.fuori = H.p.z > -65; return o;
    });
    assert.deepEqual(r, { prima: false, appesa: true, on: true, cade: true, urla: true, aTerra: true, chiusa: 0, barra: true, fuori: false });
  }),

  prova('la telecamera non resta mai dietro la parete', async p => {
    const r = await p.evaluate(() => {
      sala(0, -80); const male = []; for (const [x, z] of [[0, -67], [9, -67], [-10, -70], [5, -72], [0, -101], [11, -90]]) for (let a = 0; a < 8; a++) { stand(x, z); H.yaw = a * Math.PI / 4; queen.x = 0; queen.z = -88; run(.6); const c = cam.position, g = floorH(c.x, c.z); if (c.z > -64.2 || Math.abs(c.x) > cR(c.z) || c.y < g || c.y > roof(c.x, c.z)) male.push([x, z, a, +c.x.toFixed(1), +c.y.toFixed(1), +c.z.toFixed(1)]); H.hp = 6; H.hurt = 1; } return male;
    });
    assert.deepEqual(r, []);
  }),

  prova('la corazza della Matriarca assorbe i colpi, l’occhio aperto no', async p => {
    const r = await p.evaluate(() => {
      sala(0, -77); H.hurt = 1e9; const v = V(0, 0, 0); const spara = () => { const a = queen.hp; for (let i = 0; i < 60; i++) { mira(eyeAt(v)); shoot(); __x.step(1 / 60); } run(.25); return a - queen.hp; };
      const chiuso = spara(); Q.list = ['urlo']; Q.wait = 0; run(.7); const o = { aperto: queen.lid > .8, chiuso, occhio: spara() }; return o;
    });
    assert.ok(r.aperto, 'durante l’urlo l’occhio si apre'); assert.ok(r.chiuso > 0 && r.occhio > r.chiuso * 4, `chiuso ${r.chiuso}, aperto ${r.occhio}`);
  }),

  /* ogni mossa: chi resta fermo viene colpito, chi esce in tempo dal segno a terra non perde energia */
  ...Object.entries({ falci: [[0, -80], [3, -82], [-4, -81]], sputo: [[5, -73], [-8, -78], [0, -72]], carica: [[-3, -72], [9, -78], [4, -99]], salto: [[4, -78], [-9, -90], [0, -72]] }).map(([mossa, posti]) =>
    prova(`Matriarca, ${mossa}: fermi si viene colpiti, uscendo dal segno no`, async p => {
      const r = await p.evaluate(([mossa, posti]) => posti.map(([x, z]) => { sala(x, z, 3); const fermo = duello(mossa); sala(x, z, 3); const schiva = duello(mossa, () => evita()); return { x, z, fermo: fermo.hp, schiva: schiva.hp, viste: fermo.viste.join(' ') }; }), [mossa, posti]);
      for (const c of r) { assert.ok(c.fermo < 6, `da ${c.x}, ${c.z} chi sta fermo non viene colpito (${c.viste})`); assert.equal(c.schiva, 6, `da ${c.x}, ${c.z} chi schiva perde energia`); }
    })),

  prova('la carica finita contro la parete la stordisce con l’occhio aperto', async p => {
    const r = await p.evaluate(() => { sala(-3, -72, 2); let max = 0, st = false; duello('carica', () => { evita(); if (queen.act == 'stordita') { st = true; max = Math.max(max, queen.lid); } }); return { st, max }; });
    assert.ok(r.st); assert.ok(r.max > .8, `occhio aperto a ${r.max}`);
  }),

  prova('la Matriarca non si muove mai a scatti', async p => {
    const r = await p.evaluate(() => {
      /* quanto cambia la velocità di ogni punto da un fotogramma all'altro, in metri per fotogramma */
      const punti = { corpo: [0, 0, 0], testa: [0, 0, -.8], addome: [0, .3, 1.5], lama0: [0, 1.4, 0], lama1: [0, 1.4, 0] }, limite = { corpo: .45, testa: .7, addome: .8, lama: 1.9, tibia: 1.2 }, v = V(0, 0, 0), prima = {}, guai = {}; let nuovo = true, fermo = true; for (let i = 0; i < 8; i++) punti['tibia' + i] = [0, 1.5, 0];
      const passo = __x.step; __x.step = dt => {
        passo(dt); if (!queen || fermo) return; const q = queen; q.m.updateMatrixWorld(true);
        for (const k in punti) { v.set(...punti[k]).applyMatrix4(q.m.B[k].matrixWorld); const o = prima[k] ??= { p: V(0, 0, 0), d: V(0, 0, 0), n: 0 }; if (nuovo) o.n = 0; const d = v.clone().sub(o.p); if (o.n > 1) { const s = d.distanceTo(o.d), t = k.replace(/\d/, ''); if (s > limite[t] && s > (guai[t]?.s || 0)) guai[t] = { s: +s.toFixed(2), quando: `${q.st} ${q.act} ${q.at.toFixed(2)}` }; } o.p.copy(v); o.d.copy(d); o.n++; }
        nuovo = false;
      };
      const prepara = (x, z, fase) => { fermo = true; sala(x, z, fase); fermo = false; nuovo = true; }, salvo = () => { H.hurt = 1; };
      prepara(5, -76, 3); for (const m of ['falci', 'sputo', 'carica', 'salto', 'urlo', 'carica', 'falci']) { const a = Math.random() * 6; stand(Math.cos(a) * 9, -86 + Math.sin(a) * 9); duello(m, salvo); }
      prepara(3, -76, 1); Q.list = ['urlo']; Q.wait = 0; for (let i = 0; i < 60; i++) { salvo(); __x.step(1 / 60); } woundQueen(1e4, 'occhio', 0, -1); for (let i = 0; i < 300; i++) { salvo(); __x.step(1 / 60); } return guai;
    });
    assert.deepEqual(r, {});
  }),

  prova('la Matriarca non spinge l’esploratrice attraverso le pareti', async p => {
    const r = await p.evaluate(() => {
      sala(5, -70, 1); const o = { z: -99, x: 0 }; for (const [x, z, qx, qz, yaw] of [[5, -66.4, 5, -72, 0], [-5, -66.4, -4, -72, .3], [14.2, -87, 8, -87, Math.PI / 2]]) { stand(x, z); for (let i = 0; i < 40; i++) { Object.assign(queen, { x: qx, z: qz, yaw, vx: 0, vz: 0 }); __x.step(1 / 60); o.z = Math.max(o.z, H.p.z); o.x = Math.max(o.x, Math.abs(H.p.x) - cR(H.p.z) * .76); } } return o;
    });
    assert.ok(r.z <= DENTRO, `spinta fino a z ${r.z}`); assert.ok(r.x < .01, `fuori dalla parete di ${r.x} m`);
  }),

  prova('tre fasi: a ogni terzo di vita una mossa nuova, energia per chi combatte e meno ragni in superficie', async p => {
    const r = await p.evaluate(() => {
      const o = {}; sala(6, -74); H.hurt = 1e9; const mosse = s => { const l = new Set(); for (let i = 0; i < s * 60; i++) { H.hurt = 9; if (i % 240 == 0) stand([-7, 8, 0][i / 240 % 3], -74 - i / 240 % 4 * 6); __x.step(1 / 60); if (queen.act) l.add(queen.act); if (queen.st == 'soffitto') l.add('soffitto'); } return l; };
      Q.wait = 0; o.uno = [...mosse(32)]; const sfere = () => orbs.filter(q => q.g.visible).length, a = sfere(); queen.st = 'caccia'; woundQueen(1e4, 'occhio', 0, -1); o.due = queen.phase; o.vita2 = queen.hp / queen.s.vita; run(1); o.energia = sfere() > a; o.mosse2 = [...mosse(45)];
      woundQueen(1e4, 'occhio', 0, -1); o.tre = queen.phase; o.mosse3 = [...mosse(50)]; o.figli = bugs.every(b => b.kind == 'piccolo') && bugs.length <= 6; return o;
    });
    assert.deepEqual([r.due, r.tre], [2, 3]); assert.ok(Math.abs(r.vita2 - 2 / 3) < .01, 'un colpo solo non salta una fase'); assert.ok(r.energia, 'lascia energia a chi combatte'); assert.ok(r.figli);
    for (const m of ['falciata', 'sputo', 'grido']) assert.ok(r.uno.includes(m), `nella prima fase manca ${m}: ${r.uno}`);
    assert.ok(!r.uno.includes('rincorsa') && r.mosse2.includes('rincorsa'), 'la carica arriva nella seconda fase'); assert.ok(r.mosse2.includes('parto'), 'e con lei la covata'); assert.ok(!r.mosse2.includes('soffitto') && r.mosse3.includes('soffitto'), 'il soffitto arriva nella terza');
  }),

  prova('mentre la Matriarca combatte in superficie esce metà dello sciame', async p => {
    const r = await p.evaluate(() => { const esce = () => { foes.forEach(releaseSpider); foes.length = 0; C.n = 5; C.wave = 0; __x.step(1 / 60); const n = foes.length; C.wave = 1e9; return n; }; only(() => false); const prima = esce(); foes.forEach(releaseSpider); foes.length = 0; sala(0, -76); return { prima, durante: esce() }; });
    assert.equal(r.durante, Math.ceil(r.prima / 2));
  }),

  prova('chi cade riparte dalla membrana, la Matriarca dall’inizio della fase', async p => {
    const r = await p.evaluate(() => {
      sala(0, -78, 2); queen.hp -= 60; H.hp = 1; hurt(1); run(2.4); const o = { z: H.p.z, hp: H.hp, on: Q.on, aperta: gate > .9, vita: queen.hp / queen.s.vita, fase: queen.phase, cadute: stats.falls };
      keys.KeyW = true; H.yaw = 0; run(2.2); keys.KeyW = false; o.riparte = Q.on; return o;
    });
    assert.ok(r.z > -62 && r.z < -54, `riparte da ${r.z}`); assert.deepEqual([r.hp, r.on, r.aperta, r.fase, r.cadute, r.riparte], [6, false, true, 2, 1, true]); assert.ok(Math.abs(r.vita - 2 / 3) < .01);
  }),

  prova('morta la Matriarca lo sciame si spegne e compare la vittoria con il riepilogo', async p => {
    const r = await p.evaluate(() => {
      sala(0, -78, 3); rise('straziatore', 24, -14); rise('covatrice', 20, -16); C.way = 'simbiosi'; stats.waves = 7; Q.wait = 1e9; for (let i = 0; i < 9 && !Q.won; i++) { woundQueen(60, 'occhio', 0, -1); run(.2); } const o = { morta: Q.won }; run(12); hud();
      return { ...o, nemici: foes.length, ragni: bugs.length, corpo: !!queen, vittoria: !$('win').hidden, barra: $('boss').hidden, testo: $('win').innerText };
    });
    assert.deepEqual([r.morta, r.nemici, r.ragni, r.corpo, r.vittoria, r.barra], [true, 0, 0, false, true, true]); assert.match(r.testo, /simbiosi/i); assert.match(r.testo, /\d+:\d\d/); assert.match(r.testo, /Ondate respinte\s*7/);
    await p.click('#stay'); const dopo = await p.evaluate(() => { const z = H.p.z; run(1); swap(); run(90, 1 / 30); return { chiusa: $('win').hidden, foes: foes.length, view, hp: C.hp }; }); assert.deepEqual(dopo, { chiusa: true, foes: 0, view: 'colony', hp: 100 });
  }),

  prova('morta la Matriarca niente ferisce più e non si dice di ripartire', async p => {
    const r = await p.evaluate(() => {
      const o = {}, finita = () => { for (let i = 0; i < 9 && !Q.won; i++) woundQueen(1e4, 'occhio', 0, -1); };
      sala(0, -72, 3); Q.wait = 1e9; openPool(cave, 0, -72, 2, 30); H.hurt = 3; run(2); H.hurt = 0; finita(); run(4); o.pozza = H.hp;
      newGame(); sala(0, -72, 3); Q.wait = 1e9; H.hp = 1; hurt(1); finita(); run(2.2); o.testo = $('msg').textContent; o.hp = H.hp; run(9); o.vittoria = !$('win').hidden; return o;
    });
    assert.equal(r.pozza, 6); assert.ok(!/resta ferita/.test(r.testo), r.testo); assert.equal(r.hp, 6); assert.ok(r.vittoria);
  }),

  prova('chi cade prima di sfidarla ritrova la Matriarca appesa al soffitto', async p => {
    const r = await p.evaluate(() => { only(() => false); clearFoes(); H.relic = true; H.open = 1; stand(0, -60); run(.5); const prima = queen.roll > 3; hurt(9); run(2.4); return { prima, dopo: queen.roll > 3 && queen.y > 6, st: queen.st, on: Q.on }; });
    assert.deepEqual(r, { prima: true, dopo: true, st: 'attesa', on: false });
  }),

  prova('nuova partita: tutto torna come all’inizio', async p => {
    const r = await p.evaluate(() => {
      const foto = () => JSON.stringify({ H: [H.p.toArray(), H.hp, H.relic, H.open, H.down, H.seen.size], C: [Math.round(C.ore), C.hp, C.era, C.way, Math.round(C.wave), C.n, C.over], bugs: bugs.map(b => [b.kind, +b.hx.toFixed(1), +b.hz.toFixed(1), b.st]), foes: foes.length, crew: crew.map(u => [u.big, u.hp]), sites: sites.map(s => [s.kind, s.x, s.z]), relic: relic.visible, membrana: membrane.visible, gate, Q: [Q.on, Q.won], queen: !!queen, corpi: corpses.length, stats, evo: $('evo').textContent, view, vinto: $('win').hidden });
      const a = foto(); sala(0, -78, 3); H.p.x = 3; C.ore = 900; evolve('militare'); C.ore = 5; place('turret', 14, 0); crew[0].hp = 1; wound(crew[0], 9); recruit(3, 9); recruit(5, 9, true); woundQueen(1e4, 'occhio', 0, -1); woundQueen(1e4, 'occhio', 0, -1); woundQueen(1e4, 'occhio', 0, -1); run(12); $('again2').click(); return { a, b: foto() };
    });
    assert.equal(r.b, r.a); const g = await p.evaluate(() => { run(3); __x.draw(); swap(); run(2); __x.draw(); return [R.getContext().getError(), view]; }); assert.deepEqual(g, [0, 'colony']);
  }),

  prova('telefono: l’inquadratura segue la Matriarca, ma un dito sulla vista comanda sempre', async p => {
    const r = await p.evaluate(() => {
      const fuori = v => { const d = cam.getWorldDirection(V(0, 0, 0)); return d.angleTo(V(v.x, v.y, v.z).sub(cam.position)); }, o = {}; sala(6, -76); H.yaw = Math.PI; H.pitch = -.5; run(2.5); o.segue = fuori(queen.headP) < .3;
      H.yaw = 2; ptr.set(9, [0, 0]); run(1); o.dito = Math.abs(H.yaw - 2) < .001; ptr.clear(); Q.list = ['urlo']; Q.wait = 0; run(1.6); o.occhio = fuori(queen.eyeP) < .12;
      sala(6, -76, 3); Q.list = ['salto']; Q.wait = 0; for (let t = 0; queen.st != 'soffitto' && t < 6; t += 1 / 60) __x.step(1 / 60); H.hurt = 9; run(1.2); o.terra = H.pitch < .2; return o;
    });
    assert.deepEqual(r, { segue: true, dito: true, occhio: true, terra: true });
  }, true),

  prova('una partita intera si vince con i comandi veri', async p => {
    const passi = {}, v = async () => { await p.keyboard.press('v'); await p.evaluate(() => run(1.6)); };
    passi.reliquia = await p.evaluate(() => { run(.5); const ok = esplora([[0, -12], [-2, -18], [-2, -22.6, 1], [1.6, -26.4, 1], [-1.4, -30.2, 1], [1, -33.8, 1], [0, -38, 1]]); for (let t = 0; !H.relic && t < 40; t += 1 / 60) { esplora([[0, -46]], 1 / 60); if (H.ground && H.p.z < -44.3 && H.p.y < .9) jump(); } return ok && H.relic; });
    /* in superficie: via, torretta e un soldato */
    await v(); await p.click('#evo'); await p.click('#ways button:nth-child(1)'); await p.evaluate(() => run(1)); await p.click('#bTu'); const [x, y] = await p.evaluate(() => { stepLand(0, time); return scr(13, 0, -11); }); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up(); await p.click('#bSo'); await p.evaluate(() => run(2));
    passi.colonia = await p.evaluate(() => [C.way, sites.some(s => s.kind == 'turret' && Math.abs(s.x - 13) < 1), crew.length > 0]);
    /* con la lega della cripta, che ha la sua prova, il Nucleo sale di livello e il raggio orbitale scende nel pozzo */
    await p.evaluate(() => { H.rampino = true; C.ore = 1e3; C.tx = C.tz = 0; run(.1); hud(); }); const tocca = async (x, y, z) => p.mouse.click(...await p.evaluate(q => { stepLand(0, time); return scr(...q); }, [x, y, z])); await tocca(0, 3, 0); await p.click('#bMigliora'); await p.click('#bVia');
    await p.evaluate(() => { C.tz = 12; run(.1); hud(); }); await p.click('#porbita'); await tocca(-4, .5, 13); await p.evaluate(() => run(2));
    /* di nuovo sotto, a combattere */
    await v(); passi.membrana = await p.evaluate(() => { esplora([[0, -52], [0, -56]], 60); return H.open; });
    passi.scontro = await p.evaluate(() => { const t = combatti(280); run(11); return { vinta: Q.won, sotto: t < 280, colonia: C.hp > 0, schermo: !$('win').hidden, via: /militare/.test($('win').innerText) }; });
    assert.deepEqual(passi, { reliquia: true, colonia: ['militare', true, true], membrana: 1, scontro: { vinta: true, sotto: true, colonia: true, schermo: true, via: true } });
    await p.click('#again2'); assert.deepEqual(await p.evaluate(() => [view, H.p.z, Q.won, H.relic, C.way]), ['cave', 0, false, false, '']);
  }),

  prova('telefono: barra della Matriarca e vittoria entrano nello schermo', async p => {
    const r = await p.evaluate(() => {
      sala(0, -76, 2); say('Prova di un messaggio abbastanza lungo da andare su più righe, come quelli dello scontro.', 9); C.alarm = 4; hud(); const box = s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, tocca = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], barra = box('#boss');
      const sopra = ['#msg', '#map', '#top .plate', '#swap', '#pausa', '#alarm', '#stick', '#jump', '#fire'].filter(s => tocca(barra, box(s))); Q.wait = 1e9; for (let i = 0; i < 9 && !Q.won; i++) { woundQueen(1e4, 'occhio', 0, -1); run(.2); } run(12); hud();
      const w = [...document.querySelectorAll('#win button')].map(b => b.getBoundingClientRect()); return { dentro: barra[0] >= 0 && barra[2] <= innerWidth, sopra, bottoni: w.length, visibili: w.every(b => b.height >= 44 && b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight) };
    });
    assert.deepEqual(r, { dentro: true, sopra: [], bottoni: 2, visibili: true });
  }, true)
];
