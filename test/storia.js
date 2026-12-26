// Prove dell'introduzione: la storia prima della partita

const assert = require('node:assert/strict');

const acceso = p => p.waitForFunction(() => ac?.state == 'running', null, { timeout: 5000 });

module.exports = prova => [

  prova('storia: si legge tutta e poi comincia la partita', async p => {
    const stato = () => p.evaluate(() => { run(.5); __x.draw(); return { titolo: $('titolo').textContent, visibile: !$('storia').hidden, hud: !!$('hud').offsetParent || getComputedStyle($('hud')).display != 'none', view, errore: R.getContext().getError() }; });
    const prima = await p.evaluate(() => { const f = () => JSON.stringify([C.ore, C.wave, H.p.toArray(), foes.map(b => [b.x, b.z]), stats.t]); window.scattata = f(); return !!scattata; }), titoli = []; assert.ok(prima);
    let posto; const pagine = await p.evaluate(() => STORIA.length); assert.ok(pagine >= 3 && pagine <= 5);
    for (let i = 0; i < pagine; i++) { const s = await stato(), q = await p.locator('#avanti').boundingBox(); posto ??= q.x + q.width; assert.equal(q.x + q.width, posto, 'Avanti si sposta'); assert.ok(s.visibile); assert.ok(!s.hud, 'i comandi si vedono durante la storia'); assert.equal(s.errore, 0); titoli.push(s.titolo);
      const [oraC, primaC] = await p.evaluate(() => [[C.ore, C.wave, H.p.toArray(), foes.map(b => [b.x, b.z]), stats.t], JSON.parse(scattata)]), [a, b] = [oraC, primaC].map(x => x.flat(2)); assert.equal(a.length, b.length); assert.ok(a.every((x, i) => Math.abs(x - b[i]) < .5), 'il mondo va avanti mentre si legge'); await p.click('#avanti'); }
    assert.equal(new Set(titoli).size, pagine); 
    const s = await stato(); assert.ok(!s.visibile && s.hud); assert.equal(s.view, 'cave'); assert.ok(await p.evaluate(() => stats.t > .4 && !$('lezione').hidden && $('msg').hidden), 'dopo la storia manca la guida');
  }, false, true),

  prova('storia: tastiera avanti, indietro e salta, senza comandare il gioco', async p => {
    const t = () => p.evaluate(() => $('titolo').textContent), uno = await t(); await p.keyboard.press('Enter'); const due = await t(); assert.notEqual(due, uno); await p.keyboard.press('ArrowLeft'); assert.equal(await t(), uno);
    await p.keyboard.press('Space'); assert.equal(await t(), due); await p.keyboard.press('v'); await p.keyboard.press('w'); assert.deepEqual(await p.evaluate(() => { run(.1); return [trans, H.v.y, Object.values(keys).some(Boolean)]; }), [0, 0, false]);
    await p.keyboard.down('Enter'); const tre = await t(); await p.keyboard.down('Enter'); assert.equal(await t(), tre, 'tasto tenuto premuto: scorre da sola'); await p.keyboard.up('Enter');
    await p.keyboard.press('Escape'); assert.ok(await p.evaluate(() => { run(.5); return $('storia').hidden && view == 'cave'; })); await p.keyboard.down('Space'); assert.ok(await p.evaluate(() => { run(.2); return H.p.y > .5; }), 'dopo la storia lo spazio salta'); await p.keyboard.up('Space');
  }, false, true),

  prova('storia: sul telefono ogni pagina sta nello schermo', async p => {
    for (const [width, height] of [[390, 780], [320, 568], [740, 340]]) {
      await p.setViewportSize({ width, height }); await p.evaluate(() => apriStoria());
      for (let i = 0; i < await p.evaluate(() => STORIA.length); i++) {
        const fuori = await p.evaluate(() => [...document.querySelectorAll('#storia h2, #storia p, #storia button')].filter(e => e.offsetParent).filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.top < 0 || b.right > innerWidth + .5 || b.bottom > innerHeight + .5 || e.tagName == 'BUTTON' && b.height < 43.5; }).map(e => e.id || e.textContent)); assert.deepEqual(fuori, [], `${width}×${height}, pagina ${i + 1}`); await p.tap('#avanti');
      }
      assert.ok(await p.evaluate(() => $('storia').hidden));
    }
  }, true, true),

  prova('storia: Indietro a sinistra, Avanti a destra, lontani dal bordo in basso', async p => {
    await p.tap('#avanti'); const a = await p.locator('#avanti').boundingBox(), i = await p.locator('#indietro').boundingBox(); assert.ok(i.x + i.width < a.x); assert.ok(780 - a.y - a.height >= 40, `a ${780 - a.y - a.height} px dal bordo`);
  }, true, true),

  prova('storia: il pulsante risponde anche se il dito scivola, e un tocco sulla scena va avanti', async p => {
    const cdp = await p.context().newCDPSession(p), dito = (type, ...q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q.map(([x, y]) => ({ x, y })) }), n = () => p.evaluate(() => pagina);
    const tocca = async (s, dx, dy) => { const b = await p.locator(s).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await dito('touchStart', [x, y]); await dito('touchMove', [x + dx / 2, y + dy / 2]); await dito('touchMove', [x + dx, y + dy]); await dito('touchEnd'); await p.waitForTimeout(350); };
    await tocca('#avanti', 22, -10); assert.equal(await n(), 1); await tocca('#indietro', 20, 8); assert.equal(await n(), 0); await tocca('#avanti', 0, -250); assert.equal(await n(), 0, 'dito portato via dal pulsante: annullato');
    await p.touchscreen.tap(200, 250); await p.waitForTimeout(350); assert.equal(await n(), 1); for (let k = 0; k < 3; k++) await tocca('#avanti', 0, 0); assert.equal(await n(), -1);
    assert.deepEqual(await p.evaluate(() => { run(.3); return [view, trans]; }), ['cave', 0], 'il tocco finale non preme altri pulsanti'); await acceso(p);
  }, true, true)
];
