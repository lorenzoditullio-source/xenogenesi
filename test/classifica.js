// Prove del nome e della classifica: che cosa vale punti, chi resta in lista, che cosa si salva, come si scrive il nome

const assert = require('node:assert/strict');

module.exports = prova => [

  prova('classifica: chi va avanti nella storia supera chi resta a sparare, cadere costa, la difficoltà conta', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); const o = {}; o.zero = punteggio(); stats.kills = 9999; stats.waves = 999; o.fermo = punteggio(); H.rampino = H.tuta = H.spore = H.stivali = true; H.celle = 3; Q.won = PN.vinto = true; PN.finita = 'casa'; stats.kills = 120; stats.waves = 6; stats.t = 900; o.finita = punteggio(); stats.falls = 2; o.cadute = punteggio(); GARA.liv = 'difficile'; o.dura = punteggio(); imposta('livello', 'facile'); piuFacile(); o.barata = punteggio(); imposta('livello', 'difficile'); piuFacile(); o.resta = GARA.liv; return o;
    });
    assert.equal(r.zero, 0); assert.ok(r.finita > r.fermo, JSON.stringify(r)); assert.equal(r.finita - r.cadute, 300); assert.equal(r.dura, Math.round(r.cadute * 1.5)); assert.equal(r.barata, Math.round(r.cadute * .7)); assert.equal(r.resta, 'facile');
  }),

  prova('classifica: una riga per partita, dal più alto al più basso, al massimo dieci, e resta alla riapertura', async p => {
    const r = await p.evaluate(() => {
      only(() => false); chiamati('  Damiano   <b> '); const posti = []; for (let i = 1; i <= 12; i++) { newGame(); stats.kills = i * 10 % 70 + i; salva(); stats.kills += 5; posti.push(registra()); salva(); } const l = albo.righe.map(q => q.punti);
      return { nome: albo.nome, n: l.length, ordine: l.every((v, i) => !i || l[i - 1] >= v), diversi: new Set(albo.righe.map(q => q.id)).size, nomi: albo.righe.every(q => q.nome == albo.nome), scritto: JSON.parse(localStorage.getItem(ALBO)).righe.length, id: GARA.id, foto: fotografa().gara.id };
    });
    assert.deepEqual({ ...r, id: 0, foto: 0 }, { nome: 'Damiano b', n: 10, ordine: true, diversi: 10, nomi: true, scritto: 10, id: 0, foto: 0 }); assert.equal(r.id, r.foto);
    const d = await p.evaluate(() => { const s = JSON.parse(JSON.stringify(fotografa())), id = GARA.id; newGame(); const altra = GARA.id; ripristina(s); const torna = GARA.id == id; delete s.gara; ripristina(s); return [altra != id, torna, GARA.id.length > 5, PER_LIVELLO[GARA.liv] > 0]; }); assert.deepEqual(d, [true, true, true, true]);
  }),

  prova('classifica: il nome si scrive nella prima pagina della storia e le lettere non comandano il gioco', async p => {
    await p.evaluate(() => apriStoria()); await p.click('#chiSei .nome'); await p.keyboard.type('Wanda vm'); assert.equal(await p.evaluate(() => pagina), 0); assert.equal(await p.evaluate(() => albo.nome), 'Wanda vm'); await p.keyboard.press('Enter');
    assert.deepEqual(await p.evaluate(() => [pagina, document.activeElement.tagName]), [0, 'BODY']); await p.click('#avanti'); assert.ok(!await p.locator('#chiSei').isVisible()); await p.click('#salta'); assert.equal(await p.evaluate(() => albo.nome), 'Wanda vm');
    assert.deepEqual(await p.evaluate(() => [!!keys.KeyW, !!keys.KeyA, view, fermo]), [false, false, 'cave', '']);
  }),

  prova('classifica: sul telefono si apre dalla pausa e dalla vittoria, si legge tutta e il nome cambia subito', async p => {
    await p.evaluate(() => { only(() => false); clearFoes(); chiamati('Un nome lungo!'); for (let i = 1; i < 11; i++) { newGame(); stats.kills = i * 30; registra(); } newGame(); stats.kills = 130; H.rampino = true; });
    for (const [width, height] of [[390, 780], [320, 568], [852, 393], [667, 375]]) {
      await p.setViewportSize({ width, height }); await p.tap('#pausa'); await p.locator('#apriClass').scrollIntoViewIfNeeded(); await p.tap('#apriClass'); const m = await p.evaluate(() => ({ righe: $('posti').children.length, largo: $('classifica').scrollWidth <= innerWidth, mie: document.querySelectorAll('.mia').length, campo: document.querySelector('#classifica .nome').getBoundingClientRect().height >= 44, lettere: parseFloat(getComputedStyle(document.querySelector('#classifica .nome')).fontSize) >= 16 })); assert.deepEqual(m, { righe: 10, largo: true, mie: 1, campo: true, lettere: true }, `${width}x${height}`);
      await p.locator('#chiudiClass').scrollIntoViewIfNeeded(); await p.tap('#chiudiClass'); assert.ok(await p.locator('#menu').isVisible()); await p.evaluate(() => continua());
    }
    await p.evaluate(() => { Q.won = true; victory(); }); assert.match(await p.locator('#conti').innerText(), /Punteggio\s+3\.000, 2° posto/); await p.tap('#classVinta'); await p.tap('#classifica .nome'); await p.fill('#classifica .nome', 'Eva'); assert.equal(await p.locator('.mia b').innerText(), 'Eva'); await p.evaluate(() => chiudiClassifica()); assert.ok(await p.locator('#win').isVisible());
  }, true)
];
