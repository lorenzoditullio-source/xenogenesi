// Prove della pausa e delle impostazioni

const assert = require('node:assert/strict');

const mondo = p => p.evaluate(() => { const f = () => [C.ore, stats.t, C.wave]; const a = f(); run(1); const b = f(); return a.some((v, i) => v != b[i]); });   // il mondo va avanti?
const regola = (p, id, v) => p.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);

module.exports = prova => [

  prova('pausa: il mondo si ferma e riparte, con pulsante e tastiera', async p => {
    assert.ok(await mondo(p)); await p.click('#pausa'); assert.ok(await p.locator('#menu').isVisible()); assert.ok(!await mondo(p));
    await p.click('#continua'); assert.ok(!await p.locator('#menu').isVisible()); assert.ok(await mondo(p));
    await p.keyboard.down('w'); await p.keyboard.press('p'); assert.ok(!await mondo(p)); await p.keyboard.up('w'); await p.keyboard.press('Escape'); assert.ok(await mondo(p)); assert.ok(await p.evaluate(() => !Object.values(keys).some(Boolean)), 'un tasto resta premuto');
    await p.keyboard.press('Escape'); assert.ok(!await mondo(p)); await p.keyboard.press('v'); await p.keyboard.press('Space'); assert.deepEqual(await p.evaluate(() => [trans, H.v.y]), [0, 0], 'in pausa i tasti non giocano');
  }),

  prova('pausa: arriva da sola quando il gioco passa in secondo piano', async p => {
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); delete document.hidden; }); assert.ok(await p.locator('#menu').isVisible()); assert.ok(!await mondo(p));
  }),

  prova('impostazioni: volume, visuale e grandezza dei pulsanti cambiano davvero e si ricordano', async p => {
    const lato = s => p.locator(s).boundingBox().then(b => b.width), gira = async () => { await p.evaluate(() => { H.yaw = 0; const f = (t, x) => cv.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: x, clientY: 300 })); f('pointerdown', 150); f('pointermove', 250); f('pointerup', 250); }); return p.evaluate(() => Math.abs(H.yaw)); };
    const a = [await lato('#fire'), await lato('#stick'), await gira()]; await p.tap('#pausa'); await regola(p, 'volume', 50); assert.ok(Math.abs(await p.evaluate(() => master.gain.value / VOLUME) - .5) < .01); await regola(p, 'volume', 0); assert.equal(await p.evaluate(() => master.gain.value), 0);
    await regola(p, 'vista', 200); await p.tap('#tasti [data-v="1.2"]'); await p.tap('#continua'); const b = [await lato('#fire'), await lato('#stick'), await gira()]; assert.ok(b[0] > a[0] * 1.15 && b[1] > a[1] * 1.15); assert.ok(Math.abs(b[2] / a[2] - 2) < .05, `${a[2]} ${b[2]}`);
    /* la leva più grande arriva ancora a fondo corsa, non oltre */
    assert.deepEqual(await p.evaluate(() => { const r = $('stick').getBoundingClientRect(), f = (t, x) => $('stick').dispatchEvent(new PointerEvent(t, { pointerId: 9, clientX: x, clientY: r.top + r.height / 2 })); $('stick').setPointerCapture = () => {}; f('pointerdown', r.left + r.width / 2); const o = [Math.round(stick.x * 100)]; f('pointermove', r.right + 20); o.push(Math.round(stick.x * 100)); f('pointerup', r.right); return o; }), [0, 100]);
    await p.reload(); await p.waitForFunction(() => window.__x && document.getElementById('load').hidden); assert.deepEqual(await p.evaluate(() => [imp.volume, imp.vista, imp.tasti]), [0, 200, 1.2]);
  }, true),

  prova('impostazioni: la difficoltà cambia danni, ondate e resistenza dei ragni', async p => {
    const prova = d => p.evaluate(d => { newGame(); $('livello').querySelector(`[data-v="${d}"]`).click(); H.hurt = 0; hurt(1); const danno = TANKS - H.hp; C.n = 5; C.wave = -1; foes.forEach(releaseSpider); foes.length = 0; run(.05); const quanti = foes.length, pausa = C.wave, f = foes[0], prima = f.hp; damage(f, .5); return { danno, quanti, pausa, colpo: prima - f.hp }; }, d);
    const [f, n, d] = [await prova('facile'), await prova('normale'), await prova('difficile')]; for (const [a, b] of [[f, n], [n, d]]) { assert.ok(a.danno < b.danno && a.quanti < b.quanti && a.pausa > b.pausa && a.colpo > b.colpo, JSON.stringify([a, b])); } assert.equal(n.danno, 1); assert.equal(n.colpo, .5);
  }),

  prova('pausa: ricominciare chiede conferma', async p => {
    await p.evaluate(() => { C.n = 7; }); await p.click('#pausa'); await p.click('#ricomincia'); assert.equal(await p.evaluate(() => C.n), 7); await p.click('#lascia'); await p.click('#ricomincia'); await p.click('#davvero'); assert.ok(await p.locator('#storia').isVisible()); await p.click('#salta'); assert.equal(await p.evaluate(() => C.n), 0); assert.ok(await mondo(p));
  }),

  prova('pausa: il menu sta nello schermo, o si scorre, e i pulsanti si toccano bene', async p => {
    for (const [width, height] of [[390, 780], [320, 568], [852, 393], [667, 375]]) {
      await p.setViewportSize({ width, height }); await p.tap('#pausa'); assert.ok(await p.evaluate(() => $('fermo').getBoundingClientRect().top >= 0), 'il titolo resta fuori'); const no = await p.evaluate(() => [...document.querySelectorAll('#menu button, #menu input')].filter(e => e.offsetParent).flatMap(e => { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.top < -1 || r.bottom > innerHeight + 1 || r.height < 43.5 ? [`${e.id || e.textContent} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`] : []; }));
      assert.deepEqual(no, [], `${width}x${height}`); await p.locator('#continua').scrollIntoViewIfNeeded(); await p.tap('#continua');
    }
  }, true)
];
