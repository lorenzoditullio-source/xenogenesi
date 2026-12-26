// Prove della costruzione: guida, anteprima, punto consigliato, pulsanti che si spiegano

const assert = require('node:assert/strict');
const su = p => p.evaluate(() => { swap(); run(2); clearFoes(); hud(); });
const punto = (p, x, z) => p.evaluate(([x, z]) => { stepLand(0, time); return scr(x, 0, z); }, [x, z]);

module.exports = prova => [

  prova('costruire: la guida accompagna torretta, soldato e ordine, poi sparisce', async p => {
    await su(p); const guida = () => p.evaluate(() => { hud(); return $('guida').hidden ? '' : $('passo').textContent; }), indica = () => p.evaluate(() => [...document.querySelectorAll('.indica')].map(e => e.id).join());
    assert.match(await guida(), /Torretta/); assert.equal(await indica(), 'bTu'); await p.click('#bTu'); await p.evaluate(() => hud()); await p.click('#qui');
    assert.equal(await p.evaluate(() => { run(2); return sites.filter(s => s.kind == 'turret' && s.k == 1).length; }), 2); assert.match(await guida(), /Soldato/); assert.equal(await indica(), 'bSo'); await p.click('#bSo');
    assert.match(await guida(), /squadra/); const [x, y] = await punto(p, 4, -14); await p.mouse.click(x, y); assert.equal(await guida(), '');
    const d = await p.evaluate(() => { run(8); return Math.max(...crew.map(u => Math.hypot(u.x - 4, u.z + 14))); }); assert.ok(d < 6, `anche il soldato nuovo raggiunge il punto: ${d.toFixed(1)} m`);
  }),

  prova('costruire: l’anteprima compare subito e dice se il punto va bene', async p => {
    await su(p); await p.click('#bTu'); const s = () => p.evaluate(() => { hud(); return [ghost.visible, ghost.ok, $('sel').textContent]; }); let r = await s(); assert.deepEqual(r.slice(0, 2), [true, true]);
    const [x, y] = await punto(p, 0, 0); await p.mouse.move(x, y); r = await s(); assert.equal(r[1], false); assert.match(r[2], /spazio/); const [a, b] = await punto(p, 12, -14); await p.mouse.move(a, b); assert.equal((await s())[1], true);
    await p.evaluate(() => __x.draw()); assert.equal(await p.evaluate(() => R.getContext().getError()), 0); await p.click('#no'); assert.equal((await s())[0], false);
    await p.click('#bEx'); await p.mouse.move(a, b); r = await s(); assert.equal(r[1], false); assert.match(r[2], /cristalli/);
  }),

  prova('costruire: il punto consigliato è sempre valido e si vede sullo schermo', async p => {
    await su(p); const r = await p.evaluate(() => { const o = []; for (const k of ['turret', 'extractor']) for (let i = 0; i < 4; i++) { C.ore = 1000; C.tx = C.tz = 30; $(k == 'turret' ? 'bTu' : 'bEx').click(); stepLand(0, time); const { x, z } = C.plan, [a, b] = scr(x, 0, z), n = sites.length; o.push([k, vieta(k, x, z), a > 0 && a < innerWidth && b > 90 && b < innerHeight - 190]); $('qui').click(); o.push(sites.length - n); } return o; });
    for (const x of r) Array.isArray(x) ? assert.deepEqual(x.slice(1), ['', true], x[0]) : assert.equal(x, 1);
  }, true),

  prova('costruire: senza cristalli il pulsante dice quanti ne mancano', async p => {
    await su(p); const r = await p.evaluate(() => { C.ore = 60; hud(); const t = ['bEx', 'bTu', 'bSo'].map(i => [$(i).classList.contains('manca'), $(i).textContent]); $('bTu').click(); return { t, plan: C.plan, msg: $('msg').textContent }; });
    assert.deepEqual(r.t.map(x => x[0]), [true, true, false]); assert.match(r.t[1][1], /mancano 40/i); assert.equal(r.plan, null); assert.match(r.msg, /40/);
  })
];
