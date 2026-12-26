// Prove dell'introduzione: la storia prima della partita

const assert = require('node:assert/strict');

module.exports = prova => [

  prova('storia: si legge tutta e poi comincia la partita', async p => {
    const stato = () => p.evaluate(() => { run(.5); __x.draw(); return { titolo: $('titolo').textContent, visibile: !$('storia').hidden, hud: !!$('hud').offsetParent || getComputedStyle($('hud')).display != 'none', view, errore: R.getContext().getError() }; });
    const prima = await p.evaluate(() => { const f = () => JSON.stringify([C.ore, C.wave, H.p.toArray(), foes.map(b => [b.x, b.z]), stats.t]); window.foto = f(); return !!foto; }), titoli = []; assert.ok(prima);
    let posto; const pagine = await p.evaluate(() => STORIA.length); assert.ok(pagine >= 3 && pagine <= 5);
    for (let i = 0; i < pagine; i++) { const s = await stato(), q = await p.locator('#avanti').boundingBox(); posto ??= q.x; assert.equal(q.x, posto, 'Avanti si sposta'); assert.ok(s.visibile); assert.ok(!s.hud, 'i comandi si vedono durante la storia'); assert.equal(s.errore, 0); titoli.push(s.titolo);
      const [oraC, primaC] = await p.evaluate(() => [[C.ore, C.wave, H.p.toArray(), foes.map(b => [b.x, b.z]), stats.t], JSON.parse(foto)]), [a, b] = [oraC, primaC].map(x => x.flat(2)); assert.equal(a.length, b.length); assert.ok(a.every((x, i) => Math.abs(x - b[i]) < .5), 'il mondo va avanti mentre si legge'); await p.click('#avanti'); }
    assert.equal(new Set(titoli).size, pagine); 
    const s = await stato(); assert.ok(!s.visibile && s.hud); assert.equal(s.view, 'cave'); assert.ok(await p.evaluate(() => stats.t > .4 && !$('msg').hidden));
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
  }, true, true)
];
