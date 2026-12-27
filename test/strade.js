// Prove delle strade: l'ambra, la scelta per le armi e per le difese, che cosa cambia davvero

const assert = require('node:assert/strict');

/* bersagli nella grotta e nella colonia, tenuti fermi */
const attrezzi = () => {
  window.arsenalePieno = () => { AR.mie = Object.keys(ARMI); AR.punti = 5000; AR.titani = 50; imp.livello = 'normale'; };
  /* un solo sparo contro Colossi immobili: la vita persa da ognuno */
  window.sparo = (k, via, punti, secondi = 1.7, libero) => {
    only(() => false); clearFoes(); for (const o of bolts) o.o.visible = false; cave.pools.forEach(q => q.t = q.life); H.hurt = 1e9; stand(0, 0); H.v.set(0, 0, 0); H.yaw = H.pitch = 0; run(.3); AR.strade[k] = via; impugna(k); H.serie = 0;
    const l = punti.map(([x, z]) => { const b = hatch(libero || 'colosso', x, floorH(x, z), z, 0, 'terra'); b.hp = 1000; return b; }), fermi = () => { if (!libero) l.forEach((b, i) => { b.x = punti[i][0]; b.z = punti[i][1]; b.y = floorH(b.x, b.z); b.vx = b.vz = 0; }); }, punto = () => mira({ x: l[0].x, y: l[0].y + l[0].h, z: l[0].z });
    punto(); __x.step(1 / 60); punto(); H.cd = 0; shoot(); for (let i = 0; i < secondi * 60; i++) { fermi(); __x.step(1 / 60); } window.bersagli = l; return l.map(b => +(1000 - b.hp).toFixed(2));
  };
  /* una difesa al livello 3, da sola, contro ragni immobili */
  window.difesa = (k, via, punti, secondi = 6) => {
    swap(); for (let i = 0; i < 180; i++) __x.step(1 / 60); clearFoes(); while (sites.length > 4) land.remove(sites.pop().g); crew.length = 0; sites[3].k = 0; sites[3].g.visible = false; land.pools.forEach(q => q.t = q.life); for (const b of bombe) b.o.visible = false; const s = place(k, -30, 20, false, 3); if (via) prendiStrada(s, via);
    const l = punti.map(([x, z, tipo]) => { const f = rise(tipo || 'colosso', -30 + x, 20 + z); f.hp = tipo == 'straziatore' ? 5e4 : 1e5; return f; }); for (let i = 0; i < secondi * 60; i++) { sites[3].k = 0; l.forEach((f, i) => { f.x = -30 + punti[i][0]; f.z = 20 + punti[i][1]; f.cd = 9; f.act = ''; f.air = false; }); __x.step(1 / 60); } window.bersagli = l; return l.map(f => Math.round((f.kind == 'straziatore' ? 5e4 : 1e5) - f.hp));
  };
};

module.exports = prova => [

  prova('strade: l’ambra si trova con gli oggetti dei Primi, nelle casse e sui Titani, e una difesa smontata la restituisce', async p => {
    const r = await p.evaluate(() => {
      clearFoes(); const o = {}; o.inizio = ambra(); H.rampino = true; o.oggetto = ambra(); PA.casse.add(0); PA.casse.add(1); o.casse = ambra(); damage(rise('titano', 30, -10), 1e6); o.titano = ambra(); AR.punti = 100; prendiVia('raggio', 'rimbalzo'); o.arma = ambra(); swap(); run(3); clearFoes(); C.ore = 1e4;
      const s = place('mortaio', 20, 12, false, 3), ore = C.ore; scegli(s); prendiStrada(s, 'grappolo'); o.difesa = ambra(); o.ore = ore - C.ore; prendiStrada(s, 'incendiario'); o.cambio = ambra(); o.via = s.via; smonta(s); o.smontata = ambra(); return o;
    });
    assert.deepEqual(r, { inizio: 0, oggetto: 1, casse: 3, titano: 4, arma: 3, difesa: 2, ore: 120, cambio: 2, via: 'incendiario', smontata: 3 });
  }),

  prova('strade: nell’Arsenale si sceglie fra due strade per l’arma in mano, e senza ambra è scritto dove trovarla', async p => {
    await p.evaluate(() => { AR.punti = 100; }); await p.keyboard.press('KeyR'); assert.equal(await p.locator('[data-via]').count(), 2); assert.match(await p.locator('#mie').innerText(), /ambra.*cripta/is);
    await p.click('[data-via=rimbalzo]'); assert.deepEqual(await p.evaluate(() => [AR.strade.raggio, AR.punti]), ['', 100]);
    await p.keyboard.press('Escape'); await p.evaluate(() => { H.rampino = true; PA.casse.add(0); }); await p.keyboard.press('KeyR'); assert.match(await p.locator('#spendi').innerText(), /100 punti.*2 ambre/s);
    await p.click('[data-via=rimbalzo]'); assert.deepEqual(await p.evaluate(() => [AR.strade.raggio, AR.punti, ambra()]), ['rimbalzo', 60, 1]); assert.match(await p.locator('[data-via=rimbalzo]').innerText(), /In uso/);
    await p.click('[data-via=sovraccarico]'); assert.deepEqual(await p.evaluate(() => [AR.strade.raggio, AR.punti, ambra()]), ['sovraccarico', 20, 0]);
    await p.click('[data-via=rimbalzo]'); assert.deepEqual(await p.evaluate(() => [AR.strade.raggio, AR.punti, ambra()]), ['rimbalzo', 20, 0], 'una strada già aperta si riprende gratis');
    assert.equal(await p.evaluate(() => prendiVia('lancia', 'catena')), false, 'solo per le armi che si hanno');
  }),

  prova('strade: il Raggio rimbalza su un altro ragno oppure ogni cinque colpi ne spara uno che scoppia', async p => {
    await p.evaluate(attrezzi); const r = await p.evaluate(() => {
      arsenalePieno(); const due = [[0, -9], [4, -10]], base = sparo('raggio', '', due), salta = sparo('raggio', 'rimbalzo', due); sparo('raggio', 'sovraccarico', due, 1); const l = [], da = () => bersagli.map(b => b.hp); H.serie = 0;
      for (let i = 0; i < 5; i++) { const a = da(); bersagli.forEach((b, i) => { b.x = due[i][0]; b.z = due[i][1]; b.y = floorH(b.x, b.z); b.vx = b.vz = 0; }); mira({ x: bersagli[0].x, y: bersagli[0].y + bersagli[0].h, z: bersagli[0].z }); H.cd = 0; shoot(); for (let k = 0; k < 50; k++) { bersagli.forEach((b, i) => { b.x = due[i][0]; b.z = due[i][1]; b.y = floorH(b.x, b.z); }); __x.step(1 / 60); } l.push(+(a[0] - bersagli[0].hp).toFixed(2)); }
      return { base, salta, l };
    });
    assert.deepEqual(r.base, [1, 0]); assert.equal(r.salta[0], 1); assert.ok(r.salta[1] > .5, JSON.stringify(r)); assert.deepEqual(r.l.slice(0, 4), [1, 1, 1, 1]); assert.ok(r.l[4] >= 3, JSON.stringify(r));
  }),

  prova('strade: chi tiene premuto Spara non resta mai senza colpi, con nessuna strada', async p => {
    await p.evaluate(attrezzi); const r = await p.evaluate(() => {   // la pausa più lunga fra due spari, rispetto a quella dell'arma di base
      arsenalePieno(); const o = {}; for (const k in ARMI) for (const v of ['', ...Object.keys(STRADE[k])]) { AR.arma = k; AR.strade[k] = v; H.cd = 0; H.serie = 0; let max = 0; for (let i = 0; i < 12; i++) { H.cd = 0; bolts.forEach(b => b.o.visible = false); shoot(); max = Math.max(max, H.cd); } o[k + ' ' + v] = +(max / (ARMI[k].ogni * ritmo())).toFixed(2); } return o;
    });
    for (const k in r) assert.ok(r[k] > 0 && r[k] < 1.6, `${k}: pausa ${r[k]} volte quella di base`);
  }),

  prova('strade: la scossa della Lancia può uccidere i vicini mentre il colpo passa', async p => {
    await p.evaluate(attrezzi); const r = await p.evaluate(() => {
      arsenalePieno(); const dove = [[1.5, -10], [-1.5, -10], [0, -9]]; sparo('lancia', 'catena', dove); bersagli.forEach(b => b.hp = .1); mira({ x: 0, y: bersagli[2].y + bersagli[2].h, z: -9 }); H.cd = 0; shoot();   // il colpo prende l'ultimo dell'elenco, la scossa gli altri due
      for (let i = 0; i < 40; i++) { bersagli.forEach((b, i) => { b.x = dove[i][0]; b.z = dove[i][1]; }); __x.step(1 / 60); } return bersagli.filter(b => bugs.includes(b)).length;
    });
    assert.equal(r, 0);
  }),

  prova('strade: il Ventaglio scaglia via i ragni oppure arriva lontano', async p => {
    await p.evaluate(attrezzi); const r = await p.evaluate(() => {
      arsenalePieno(); const dove = via => { sparo('ventaglio', via, [[0, -5]], .55, 'straziatore'); return -bersagli[0].z; }; return { base: dove(''), spinta: dove('spinta'), corto: sparo('ventaglio', '', [[0, -15]])[0], lungo: sparo('ventaglio', 'canna', [[0, -15]])[0] };
    });
    assert.ok(r.spinta > r.base + 1.5, JSON.stringify(r)); assert.equal(r.corto, 0); assert.ok(r.lungo > 2, JSON.stringify(r));
  }),

  prova('strade: la Lancia passa la scossa ai vicini oppure inchioda chi colpisce', async p => {
    await p.evaluate(attrezzi); const r = await p.evaluate(() => {
      arsenalePieno(); const tre = [[0, -9], [4.5, -9], [-4.5, -9]], base = sparo('lancia', '', tre), catena = sparo('lancia', 'catena', tre), passo = via => { sparo('lancia', via, [[0, -11]], .2, 'straziatore'); const b = bersagli[0]; for (let i = 0; i < 40; i++) __x.step(1 / 60); const a = [b.x, b.z]; for (let i = 0; i < 70; i++) __x.step(1 / 60); return Math.hypot(b.x - a[0], b.z - a[1]); };
      return { base, catena, libero: passo(''), fermo: passo('arpione') };
    });
    assert.deepEqual(r.base, [5, 0, 0]); assert.equal(r.catena[0], 5); assert.ok(r.catena[1] >= 1.5 && r.catena[2] >= 1.5, JSON.stringify(r)); assert.ok(r.fermo < .4 && r.libero > 1, JSON.stringify(r));
  }),

  prova('strade: le Granate lasciano un fuoco che non brucia te, oppure rallentano tutto il gruppo', async p => {
    await p.evaluate(attrezzi); const r = await p.evaluate(() => {
      arsenalePieno(); const uno = [[0, -9]], base = sparo('granate', '', uno, 5)[0], fuoco = sparo('granate', 'fuoco', uno, 5)[0]; sparo('granate', 'fuoco', uno, 1.6); const q = cave.pools.find(q => q.m.visible); only(() => false); stand(q.x, q.z); H.hurt = 0; H.hp = 3; run(1); const hp = H.hp;
      sparo('granate', 'gelata', [[0, -10], [2, -11]], 1.2); return { base, fuoco, hp, lenti: bersagli.map(b => b.rt > 0) };
    });
    assert.ok(r.fuoco > r.base + 3, JSON.stringify(r)); assert.equal(r.hp, 3); assert.deepEqual(r.lenti, [true, true]);
  }),

  prova('strade: ogni difesa al livello 3 cambia modo di combattere', async p => {
    await p.evaluate(attrezzi); const r = await p.evaluate(() => {
      arsenalePieno(); C.ore = 1e6; const o = {}; o.torre = difesa('turret', '', [[8, 0]]); o.raffica = difesa('turret', 'raffica', [[8, 0]]); o.lontano = [difesa('turret', '', [[24, 0]]), difesa('turret', 'cecchino', [[24, 0]])]; o.grosso = difesa('turret', 'cecchino', [[7, 0, 'straziatore'], [12, 0, 'colosso']]);
      o.mortaio = difesa('mortaio', '', [[14, 0]], 9); o.fuoco = difesa('mortaio', 'incendiario', [[14, 0]], 9); const largo = [[14, 0], [14, 5.8], [18.1, 4.1]]; o.uno = difesa('mortaio', '', largo, 5); o.grappolo = difesa('mortaio', 'grappolo', largo, 5);
      o.pilone = difesa('gelo', '', [[5, 0]], 4); o.gelato = gelato(bersagli[0]); o.scariche = difesa('gelo', 'scariche', [[5, 0], [0, 6]], 4); difesa('gelo', 'profondo', [[5, 0]], 1); o.profondo = gelato(bersagli[0]); return o;
    });
    const d = JSON.stringify(r); assert.ok(r.raffica[0] > r.torre[0] * 1.2, d); assert.ok(r.lontano[0][0] == 0 && r.lontano[1][0] > 0, d); assert.ok(r.grosso[1] > 0 && r.grosso[0] == 0, d); assert.ok(r.fuoco[0] > r.mortaio[0], d); assert.ok(r.uno[1] + r.uno[2] == 0 && r.grappolo[1] + r.grappolo[2] > 0, d); assert.ok(r.pilone[0] == 0 && r.scariche.every(n => n > 0), d); assert.ok(r.profondo < r.gelato, d);
  }),

  prova('strade: la scheda di una difesa al massimo offre le due strade, e dice che cosa manca', async p => {
    await p.evaluate(() => { swap(); run(3); clearFoes(); passo = 9; C.ore = 50; window.s = place('gelo', 6, 14, false, 2); scegli(s); hud(); }); assert.ok(!await p.locator('#strA').isVisible(), 'prima si arriva al livello 3');
    await p.evaluate(() => { livella(s, 3); scegli(s); hud(); }); assert.ok(await p.locator('#strA').isVisible() && await p.locator('#strB').isVisible()); assert.match(await p.locator('#scheda').innerText(), /ambra/); await p.click('#strA'); assert.match(await p.locator('#msg').innerText(), /ambra.*cripta/i);
    await p.evaluate(() => { H.rampino = true; C.ore = 500; hud(); }); await p.click('#strB'); assert.deepEqual(await p.evaluate(() => [s.via, Math.round(C.ore / 10) * 10]), ['scariche', 380]); assert.match(await p.locator('#strB').innerText(), /in uso/i);
  }),

  prova('strade: si ritrovano nel salvataggio e dopo una caduta, e i salvataggi vecchi hanno l’ambra che spetta loro', async p => {
    const r = await p.evaluate(() => {
      swap(); run(3); clearFoes(); H.rampino = H.tuta = true; PA.casse.add(0); PA.casse.add(1); PA.casse.add(2); AR.punti = 100; C.ore = 1e4; prendiVia('raggio', 'sovraccarico'); livella(sites[3], 3); prendiStrada(sites[3], 'cecchino'); const m = place('mortaio', 20, 12, false, 3); prendiStrada(m, 'grappolo');
      const dico = () => [AR.strade.raggio, ambra(), sites[3].via, sites.find(s => s.kind == 'mortaio')?.via], a = dico(); ricorda(); const s = copia(fotografa()); newGame(); const nuova = [AR.strade.raggio, ambra(), sites[3].via || '']; ripristina(s); const b = dico(); RI.foto = s; RI.volte = 1; ripristina(soccorsa()); const c = dico();
      delete s.strade; delete s.arsenale.strade; delete s.arsenale.aperte; delete s.arsenale.titani; s.sites = s.sites.map(q => q.slice(0, 4)); ripristina(s); const vecchio = dico(); s.arsenale.strade = { raggio: 'boh', lancia: 'constructor' }; s.arsenale.aperte = 7; s.sites[0][4] = 'raffica'; ripristina(s); return { a, b, c, nuova, vecchio, rotto: dico() };
    });
    assert.deepEqual(r.a, ['sovraccarico', 2, 'cecchino', 'grappolo']); assert.deepEqual(r.b, r.a); assert.deepEqual(r.c, r.a); assert.deepEqual(r.nuova, ['', 0, '']); assert.deepEqual(r.vecchio, ['', 5, '', '']); assert.deepEqual(r.rotto, ['', 5, '', '']);
  }),

  prova('strade: sul telefono la scheda con le due strade ci sta, con tasti grandi abbastanza', async p => {
    await p.evaluate(() => { swap(); run(3); clearFoes(); passo = 9; H.rampino = true; C.ore = 900; window.s = place('mortaio', 6, 14, false, 3); scegli(s); });
    for (const [width, height] of [[390, 780], [320, 568], [852, 393], [667, 375]]) for (const via of ['', 'grappolo']) {
      await p.setViewportSize({ width, height }); const m = await p.evaluate(v => { s.via = v; scheda(); run(.05); hud(); const l = [...$('scheda').querySelectorAll('button')].filter(b => !b.hidden).map(b => [b.id, b.getBoundingClientRect(), b.scrollWidth > b.clientWidth + 1]), c = $('scheda').getBoundingClientRect(); return { alta: c.height / innerHeight, male: l.filter(([, r, t]) => t || r.height < 43 || r.left < 0 || r.right > innerWidth || r.bottom > innerHeight).map(q => q[0]), testo: $('scheda').scrollWidth > $('scheda').clientWidth + 1 }; }, via);
      assert.deepEqual([m.male, m.testo], [[], false], `${width}x${height}`); assert.ok(m.alta < .56, `${width}x${height}: ${m.alta}`);
    }
  }, true)
];
