// Prove dell'introduzione: la storia prima della partita

const assert = require('node:assert/strict');

/* accanto a Varga, davanti alla scelta che chiude il gioco */
const finale = p => p.evaluate(() => { finisciGuida(); clearFoes(); H.open = gate = 1; Q.won = PN.visto = true; cambiaMondo(2); entra(); only(() => false); PN.fari = [1, 1, 1]; PN.aperto = PN.vinto = true; stand(VARGA.x, VARGA.z + 2); run(.2); });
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
  }, true, true),

  prova('titoli di coda: dopo la scelta finale passano i nomi di chi ha fatto il gioco, poi arriva il riepilogo', async p => {
    await finale(p); await p.click('#casa'); await p.click('#avanti'); await p.click('#avanti'); assert.ok(await p.isVisible('#titoli')); assert.ok(!await p.isVisible('#win'), 'il riepilogo copre i titoli');
    /* si lasciano scorrere: ogni riga passa tutta intera sullo schermo, nell'ordine, per il tempo di leggerla */
    const r = await p.evaluate(() => {
      const righe = [...document.querySelectorAll('#rullo :is(h2, dt, dd, p)')], per = righe.map(() => 0), da = righe.map(() => 1e9); let t = 0;
      for (; t < 120 && !$('titoli').hidden; t += .1) { run(.1); righe.forEach((e, i) => { const b = e.getBoundingClientRect(); if (b.height && b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth) { per[i] += .1; da[i] = Math.min(da[i], t); } }); }
      return { t, testi: righe.map(e => e.textContent), brevi: righe.filter((e, i) => per[i] < 3).map(e => e.textContent), ordine: da.every((x, i) => !i || x >= da[i - 1]), vinto: $('vinto').textContent, win: !$('win').hidden, fermo };
    });
    assert.deepEqual(r.testi, ['Xenogenesi', 'Pensato in Abruzzo da', 'Damiano', 'Eleonora', 'e il papà', 'Creato nel cloud da', 'Claude', 'Grazie per aver giocato']);
    assert.deepEqual(r.brevi, []); assert.ok(r.ordine); assert.ok(r.t > 15 && r.t < 45, `durano ${r.t} secondi`); assert.deepEqual([r.win, r.vinto, r.fermo], [true, 'La rotta di casa', '']);
  }),

  prova('titoli di coda: si saltano con il pulsante o con Esc, non con un tocco qualunque', async p => {
    await finale(p); await p.click('#primi'); await p.click('#avanti'); await p.click('#avanti'); const aperti = () => p.evaluate(() => { run(.3); return !$('titoli').hidden; }); await p.mouse.click(300, 300); await p.keyboard.press('Enter'); await p.keyboard.press('Space'); await p.keyboard.press('v'); assert.ok(await aperti(), 'un tocco li chiude');
    assert.deepEqual(await p.evaluate(() => [trans, Object.values(keys).some(Boolean)]), [0, false], 'la tastiera comanda il gioco'); await p.click('#saltaTitoli'); assert.ok(!await aperti()); assert.equal(await p.innerText('#vinto'), 'Xenogenesi'); await p.click('#stay'); await p.keyboard.press('p'); await p.click('#vediTitoli'); assert.ok(await aperti()); await p.keyboard.press('Escape'); assert.ok(!await aperti());
  }),

  prova('titoli di coda: dal menu di pausa si rivedono senza toccare la partita', async p => {
    for (const caso of ['cave', 'colony', 'nivalis']) {
      const prima = await p.evaluate(c => { newGame(); finisciGuida(); clearFoes(); only(() => false); if (c == 'nivalis') { Q.won = PN.visto = true; cambiaMondo(2); entra(); } stand(2, -12); if (c == 'colony') setView('colony'); run(.3); window.foto = () => JSON.stringify([view, mondo, H.p.x.toFixed(2), H.p.z.toFixed(2), H.yaw, H.hp, C.tx, C.tz, stats.t.toFixed(1), C.ore.toFixed(1), relic.visible]); return foto(); }, caso);
      await p.click('#pausa'); await p.click('#vediTitoli'); assert.ok(await p.isVisible('#titoli'), caso); assert.ok(!await p.isVisible('#menu')); assert.ok(!await p.isVisible('#hud')); await p.evaluate(() => { for (let t = 0; t < 120 && !$('titoli').hidden; t += .1) run(.1); }); assert.ok(await p.isVisible('#menu'), 'si torna alla pausa'); assert.ok(!await p.isVisible('#win')); assert.equal(await p.evaluate(() => foto()), prima, caso); await p.click('#continua');
    }
  }),

  prova('titoli di coda e riepilogo: sul telefono sta tutto nello schermo, senza scorrere', async p => {
    for (const [width, height] of [[852, 393], [932, 430], [667, 375], [568, 320], [390, 780], [320, 568]]) {
      await p.setViewportSize({ width, height }); const r = await p.evaluate(() => {
        resize(); newGame(); finisciGuida(); clearFoes(); only(() => false); const no = [], righe = [...document.querySelectorAll('#rullo :is(h2, dt, dd, p)')]; apriTitoli(() => {}); if (getComputedStyle($('gira')).display != 'none') no.push('gira'); const salta = $('saltaTitoli').getBoundingClientRect(); if (salta.height < 43.5 || salta.right > innerWidth || salta.top < 0) no.push('salta'); for (let t = 0; t < 120 && !$('titoli').hidden; t += .5) { run(.5); for (const e of righe) { const b = e.getBoundingClientRect(); if (b.height && (b.left < 0 || b.right > innerWidth)) no.push(e.textContent); if (e.tagName == 'DD' && parseFloat(getComputedStyle(e).fontSize) < 28) no.push('piccolo'); } }
        for (const f of [undefined, FINI.casa, FINI.primi]) { victory(f); for (const e of document.querySelectorAll('#win :is(h2, p, dl, button)')) { const b = e.getBoundingClientRect(); if (b.left < 0 || b.top < 0 || b.right > innerWidth + .5 || b.bottom > innerHeight + .5 || e.tagName == 'BUTTON' && b.height < 43.5) no.push(`riepilogo ${f?.titolo || 'Matriarca'}: ${e.id || e.tagName} ${Math.round(b.top)}-${Math.round(b.bottom)}`); } $('win').hidden = true; } return [...new Set(no)];
      }); assert.deepEqual(r, [], `${width}×${height}`);
    }
  }, true)
];
