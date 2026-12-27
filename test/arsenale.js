// Prove dell'arsenale: punti, armi dell'esploratrice e dei soldati, potenziamenti

const assert = require('node:assert/strict');

module.exports = prova => [

  prova('arsenale: i ragni danno punti, il doppio nelle caverne, e i piccoli di una Covatrice nessuno', async p => {
    const r = await p.evaluate(() => {
      clearFoes(); only(() => false); const da = f => { const a = AR.punti; f(); return AR.punti - a; }, giu = k => damage(rise(k, 20, -10), 1e4), sotto = k => strike(hatch(k, 0, 0, -10, 0, 'terra'), 1e4, 0, 1);
      return { s: da(() => giu('straziatore')), c: da(() => giu('colosso')), sotto: da(() => sotto('straziatore')), figlio: da(() => { const f = rise('piccolo', 20, -10); f.mother = {}; damage(f, 1e4); }), hud: $('punti').textContent == AR.punti };
    });
    assert.ok(r.s > 0 && r.c > r.s, JSON.stringify(r)); assert.equal(r.sotto, r.s * 2); assert.equal(r.figlio, 0); assert.ok(r.hud);
  }),

  prova('arsenale: si compra solo con i punti che bastano, il mondo aspetta e l’arma è subito in mano', async p => {
    await p.evaluate(() => { AR.punti = 30; }); await p.keyboard.press('KeyR'); assert.ok(await p.locator('#arsenale').isVisible());
    const t = await p.evaluate(() => { const a = stats.t; run(1); return stats.t - a; }); assert.equal(t, 0, 'il mondo va avanti');
    await p.click('[data-arma=granate]'); assert.deepEqual(await p.evaluate(() => [AR.punti, AR.arma]), [30, 'raggio']); await p.click('[data-arma=ventaglio]'); assert.deepEqual(await p.evaluate(() => [AR.punti, AR.arma]), [5, 'ventaglio']);
    assert.match(await p.locator('[data-arma=ventaglio]').innerText(), /In uso/); await p.keyboard.press('Escape'); assert.ok(!await p.locator('#arsenale').isVisible());
    assert.deepEqual(await p.evaluate(() => { run(.5); return [fermo, stats.t > 0]; }), ['', true]); await p.keyboard.press('KeyQ'); assert.equal(await p.evaluate(() => AR.arma), 'raggio'); await p.keyboard.press('Digit2'); assert.equal(await p.evaluate(() => AR.arma), 'ventaglio'); await p.keyboard.press('Digit4'); assert.equal(await p.evaluate(() => AR.arma), 'ventaglio');
  }),

  prova('arsenale: ogni arma ha il suo mestiere', async p => {
    const r = await p.evaluate(() => {
      AR.mie = Object.keys(ARMI); clearFoes(); H.hurt = 1e9; imp.livello = 'normale';
      /* bersagli immobili: quanta vita perdono con un solo sparo */
      const spara = (k, punti) => { only(() => false); for (const o of bolts) o.o.visible = false; stand(0, 0); H.v.set(0, 0, 0); H.yaw = H.pitch = 0; run(.3); const l = punti.map(([x, z]) => { const b = hatch('colosso', x, floorH(x, z), z, 0, 'terra'); b.hp = 1000; return b; }), a = AR.arma; impugna(k); H.cd = 0;
        const fermi = () => l.forEach((b, i) => { b.x = punti[i][0]; b.z = punti[i][1]; b.y = floorH(b.x, b.z); b.vx = b.vz = 0; }); mira({ x: punti[0][0], y: floorH(...punti[0]) + l[0].h, z: punti[0][1] }); __x.step(1 / 60); mira({ x: punti[0][0], y: floorH(...punti[0]) + l[0].h, z: punti[0][1] }); shoot(); for (let i = 0; i < 100; i++) { fermi(); __x.step(1 / 60); } return l.map(b => +(1000 - b.hp).toFixed(2)); };
      const fila = [[0, -7], [0, -13]], gruppo = [[0, -9], [4, -9.5]];
      return { raggio: spara('raggio', fila), lancia: spara('lancia', fila), granate: spara('granate', gruppo), singolo: spara('raggio', gruppo), vicino: spara('ventaglio', [[0, -5.5]]), lontano: spara('ventaglio', [[0, -16]]) };
    });
    assert.deepEqual(r.raggio, [1, 0]); assert.deepEqual(r.lancia, [5, 5], 'la lancia non attraversa'); assert.ok(r.granate[0] >= 3 && r.granate[1] > 1, JSON.stringify(r)); assert.equal(r.singolo[1], 0); assert.ok(r.vicino[0] > 3.5 && r.lontano[0] == 0, JSON.stringify(r));
  }),

  prova('arsenale: i potenziamenti cambiano davvero la partita e si fermano al terzo livello', async p => {
    const r = await p.evaluate(() => {
      AR.punti = 1000; const u = crew[0], g = crew.find(q => q.big), prima = { celle: massimo(), hp: u.hp, ghp: g.hp, n: $('tanks').children.length }; for (const k in MIGLIORIE) for (let i = 0; i < 5; i++) migliora(k);
      const nuovo = recruit(0, 9); return { prima, celle: massimo(), n: $('tanks').children.length, hp: u.hp, ghp: g.hp, nuovo: nuovo.hp, liv: Object.values(AR.liv), speso: 1000 - AR.punti, forza: forza('potenza'), ritmo: ritmo() };
    });
    assert.ok(r.liv.every(l => l == 3)); assert.equal(r.speso, 6 * 95); assert.equal(r.celle, r.prima.celle + 3); assert.equal(r.n, r.prima.n + 3); assert.ok(Math.abs(r.hp - r.prima.hp * 1.75) < 1e-6 && Math.abs(r.ghp - r.prima.ghp * 1.75) < 1e-6 && Math.abs(r.nuovo - r.hp) < 1e-6); assert.ok(r.forza == 1.75 && r.ritmo < .7);
  }),

  prova('arsenale: le armi dei soldati vanno a chi è scelto e ai prossimi, e ognuna combatte a modo suo', async p => {
    const r = await p.evaluate(() => {
      swap(); run(3); clearFoes(); AR.punti = 500; const f = crew.filter(u => !u.big); crew.forEach(u => u.sel = false); f[0].sel = true; scegliArma('loro', 'razzi'); const uno = f.map(u => u.arma); f[0].sel = false; scegliArma('loro', 'precisione'); const tutti = f.map(u => u.arma); const nuovo = recruit(0, 9).arma;
      /* un solo fante contro due ragni vicini, tenuti fermi; sta lontano dalla base, dove nessuno corre da solo verso i ragni */
      const duello = (k, d) => { clearFoes(); while (crew.length > 1) { const u = crew.pop(); land.remove(u.g); } const u = crew[0]; if (u.big) throw new Error('serve un fante'); arma(u, k); sites.forEach(s => s.cd = 1e9); Object.assign(u, { x: -30, z: 5, tx: -30, tz: 5, hp: 1e6 }); const l = [[-30 + d, 5], [-30 + d, 7]].map(([x, z]) => { const q = rise('straziatore', x, z); q.hp = 1000; return q; }); for (let i = 0; i < 360; i++) { l.forEach((q, i) => { q.x = -30 + d; q.z = 5 + 2 * i; q.cd = 9; q.act = ''; q.air = false; }); __x.step(1 / 60); } return l.map(q => Math.round(1000 - q.hp)); };
      return { uno, tutti, nuovo, fucile: duello('fucile', 5), fiamme: duello('fiamme', 5), lontano: duello('fucile', 14), precisione: duello('precisione', 14), razzi: duello('razzi', 8), errore: R.getContext().getError() };
    });
    assert.deepEqual(r.uno, ['razzi', 'fucile', 'fucile', 'fucile', 'fucile']); assert.ok(r.tutti.every(a => a == 'precisione')); assert.equal(r.nuovo, 'precisione');
    assert.ok(r.fucile[0] > 5 && r.lontano[0] == 0 && r.precisione[0] > 7, JSON.stringify(r)); assert.ok(r.fiamme[0] > 5 && r.fiamme[1] > 5, JSON.stringify(r)); assert.ok(r.razzi[0] > 5 && r.razzi[1] > 5, JSON.stringify(r)); assert.equal(r.errore, 0);
  }),

  prova('arsenale: si ritrova nel salvataggio, regge quelli vecchi e si azzera con una nuova partita', async p => {
    const r = await p.evaluate(() => {
      AR.punti = 400; scegliArma('mie', 'lancia'); scegliArma('loro', 'fiamme'); migliora('armatura'); migliora('corazza'); H.hp = massimo(); const s = JSON.parse(JSON.stringify(fotografa())), dico = () => ({ ...JSON.parse(JSON.stringify(AR)), celle: massimo(), hp: H.hp, crew: crew.map(u => u.arma + Math.round(u.hp)).join() }), a = dico(); newGame(); const nuova = dico(); ripristina(s); const b = dico();
      delete s.arsenale; s.crew = s.crew.map(u => u.slice(0, 4)); ripristina(s); const vecchio = dico(); s.arsenale = { punti: 'x', mie: ['boh', 'constructor'], arma: 'boh', liv: { potenza: 99 } }; ripristina(s); return { a, b, nuova, vecchio, rotto: dico() };
    });
    assert.deepEqual(r.b, r.a); assert.deepEqual([r.nuova.punti, r.nuova.mie, r.nuova.loro, r.nuova.celle], [0, ['raggio'], ['fucile'], 6]); assert.deepEqual([r.vecchio.arma, r.vecchio.dota], ['raggio', 'fucile']); assert.deepEqual([r.rotto.punti, r.rotto.mie, r.rotto.liv.potenza], [0, ['raggio'], 3]);
  }),

  prova('arsenale: sul telefono si apre, si legge e si cambia arma con un dito', async p => {
    await p.evaluate(() => { AR.punti = 500; mostraPunti(); }); assert.ok(!await p.locator('#arma').isVisible(), 'con una sola arma il pulsante non serve');
    for (const [width, height] of [[390, 780], [320, 568], [852, 393], [667, 375]]) {
      await p.setViewportSize({ width, height }); await p.tap('#apriArs'); const m = await p.evaluate(() => ({ largo: $('arsenale').scrollWidth <= innerWidth, piccoli: [...document.querySelectorAll('#arsenale button')].filter(b => b.getBoundingClientRect().height < 43).length, tagliati: [...document.querySelectorAll('#arsenale button')].filter(b => b.scrollWidth > b.clientWidth + 1).length })); assert.deepEqual(m, { largo: true, piccoli: 0, tagliati: 0 }, `${width}x${height}`); await p.locator('#loro button').last().scrollIntoViewIfNeeded(); await p.tap('#chiudiArs');
    }
    await p.tap('#apriArs'); await p.tap('[data-arma=ventaglio]'); await p.tap('#chiudiArs');
    for (const [width, height] of [[390, 780], [320, 568], [852, 393], [667, 375]]) { await p.setViewportSize({ width, height }); const f = await p.evaluate(() => { H.rampino = true; hud(); const q = ['arma', 'schiva', 'hook', 'jump', 'fire', 'swap', 'apriArs', 'pausa', 'map', 'stick'].map(i => [i, $(i).getBoundingClientRect()]), l = []; for (let i = 0; i < q.length; i++) { const a = q[i][1]; if (a.left < 0 || a.right > innerWidth || a.top < 0 || a.bottom > innerHeight) l.push(q[i][0]); for (let j = i + 1; j < q.length; j++) { const b = q[j][1]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) l.push(q[i][0] + '/' + q[j][0]); } } return l; }); assert.deepEqual(f, [], `${width}x${height}`); }
    const a = await p.evaluate(() => AR.arma); await p.tap('#arma'); assert.notEqual(await p.evaluate(() => AR.arma), a); assert.ok(!await p.evaluate(() => firing));
  }, true)
];
