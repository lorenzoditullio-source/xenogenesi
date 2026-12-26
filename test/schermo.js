// Prove sullo schermo del telefono: niente ingrandimenti involontari, comandi raggiungibili in orizzontale

const assert = require('node:assert/strict');

/* due dita che si allontanano, partendo dai due punti dati */
const allarga = async (cdp, a, b) => {
  const dita = k => [{ x: a[0] - 25 * k, y: a[1] - 25 * k, id: 0 }, { x: b[0] + 25 * k, y: b[1] - 25 * k, id: 1 }].map(q => ({ ...q, x: Math.max(1, q.x), y: Math.max(1, q.y) }));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: dita(0) }); for (let k = 1; k < 7; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: dita(k) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const centro = async (p, s) => { const q = await p.locator(s).boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
/* elementi visibili fra quelli dati: fuori dall'area sicura, o sovrapposti */
const disposti = (p, elenco, m) => p.evaluate(([elenco, m]) => {
  const v = elenco.map(s => [s, document.querySelector(s)]).filter(([, e]) => e && e.getClientRects().length).map(([s, e]) => [s, e.getBoundingClientRect()]), no = [];
  for (const [s, r] of v) if (r.left < m.sx || r.right > innerWidth - m.dx || r.top < 0 || r.bottom > innerHeight - m.giu) no.push(`${s} fuori: ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
  v.forEach(([s, a], i) => v.slice(i + 1).forEach(([z, b]) => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) no.push(`${s} copre ${z}`); }));
  return no;
}, [elenco, m]);

module.exports = prova => [
  prova('schermo: due dita sui comandi non ingrandiscono la pagina', async p => {
    await p.evaluate(() => { document.querySelector('meta[name=viewport]').content = 'width=device-width,initial-scale=1'; });   // l'iPhone può ignorare il divieto scritto lì
    const cdp = await p.context().newCDPSession(p), scala = () => p.evaluate(() => visualViewport.scale);
    await allarga(cdp, await centro(p, '#stick'), await centro(p, '#fire')); assert.equal(await scala(), 1, 'leva e Spara');
    await allarga(cdp, await centro(p, '#top .plate'), await centro(p, '#jump')); assert.equal(await scala(), 1, 'pannello e Salta');
    await p.evaluate(() => { swap(); run(3); }); await allarga(cdp, await centro(p, '#sel'), await centro(p, '#bSo')); assert.equal(await scala(), 1, 'pannello della colonia');
  }, true),

  prova('schermo: in orizzontale i comandi stanno dentro e non si coprono', async p => {
    const cdp = await p.context().newCDPSession(p), nella = ['#top .plate', '#btns', '#map', '#msg', '#boss', '#stick', '#acts'], sopra = ['#top .plate', '#btns', '#map', '#msg', '#cmd'];
    for (const [width, height, lato] of [[852, 393, 59], [667, 375, 0], [740, 360, 0]]) {
      const m = { sx: lato, dx: lato, giu: lato ? 21 : 0 }; await p.setViewportSize({ width, height }); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: lato, right: lato, bottom: m.giu, top: 0 } });
      const ok = async (dove, elenco) => { await p.evaluate(() => { run(.2); hud(); }); assert.deepEqual(await disposti(p, elenco, m), [], `${width}x${height}, ${dove}`); };
      await p.evaluate(() => { if (view != 'cave') { swap(); run(3); } say('Supera l’acido e raggiungi la reliquia. Guarda anche il soffitto.'); }); await ok('grotta', nella);
      await p.evaluate(() => { swap(); run(3); say('Lo sciame attacca: metti una torretta vicino al nucleo.'); }); await ok('colonia', sopra); assert.ok(await p.evaluate(() => document.querySelector('#cmd').getBoundingClientRect().height) <= height * .5, 'il pannello lascia vedere metà scena');
      await p.evaluate(() => { C.ore = 500; }); await p.tap('#bTu'); await ok('posa della torretta', sopra); await p.tap('#no');
    }
    await p.evaluate(() => { swap(); run(3); sala(0, -75); say('La Matriarca carica.'); }); await p.evaluate(() => { run(.2); hud(); }); assert.deepEqual(await disposti(p, nella, { sx: 0, dx: 0, giu: 0 }), [], 'sala');
  }, true),

  prova('schermo: l’invito a girare il telefono sparisce in orizzontale e non copre i comandi', async p => {
    const c = p.locator('#gira'), tutti = ['#gira', '#top .plate', '#btns', '#map', '#msg', '#stick', '#acts', '#cmd'];
    for (const [width, height] of [[390, 780], [320, 568]]) {
      await p.setViewportSize({ width, height }); await p.evaluate(() => { if (view != 'cave') { swap(); run(3); } say('Supera l’acido e raggiungi la reliquia. Guarda anche il soffitto.'); hud(); }); assert.ok(await c.isVisible()); assert.deepEqual((await disposti(p, tutti, { sx: 0, dx: 0, giu: 0 })).filter(s => s.includes('#gira')), [], `grotta ${width}`);
      await p.evaluate(() => { swap(); run(3); hud(); }); assert.ok(await c.isVisible()); assert.deepEqual((await disposti(p, tutti, { sx: 0, dx: 0, giu: 0 })).filter(s => s.includes('#gira')), [], `colonia ${width}`);
    }
    await p.setViewportSize({ width: 852, height: 393 }); assert.ok(!await c.isVisible(), 'resta anche in orizzontale'); await p.setViewportSize({ width: 390, height: 780 }); assert.ok(await c.isVisible());
    await p.tap('#pausa'); assert.ok(!await c.isVisible(), 'copre il menu'); await p.tap('#continua'); await p.evaluate(() => apriStoria()); assert.ok(await c.isVisible(), 'manca durante la storia'); assert.deepEqual(await disposti(p, ['#gira', '#salta', '#titolo', '#testo'], { sx: 0, dx: 0, giu: 0 }), []);
  }, true),

  prova('schermo: anche in verticale i comandi non si coprono', async p => {
    const tutti = ['#top .plate', '#btns', '#map', '#msg', '#stick', '#acts', '#cmd'];
    for (const [width, height] of [[390, 780], [320, 568]]) for (const v of ['cave', 'colony']) {
      await p.setViewportSize({ width, height }); await p.evaluate(v => { AR.punti = 128; mostraPunti(); C.ore = 1234; if (view != v) { swap(); run(3); } say('Lo sciame esce dal nido.'); hud(); }, v); assert.deepEqual(await disposti(p, tutti, { sx: 0, dx: 0, giu: 0 }), [], `${v} ${width}x${height}`); assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#btns button')].filter(b => b.scrollWidth > b.clientWidth).map(b => b.id)), [], `scritte tagliate ${width}`);
    }
  }, true),

  prova('schermo: sul computer non si chiede di girare lo schermo', async p => { await p.setViewportSize({ width: 600, height: 900 }); assert.ok(!await p.locator('#gira').isVisible()); })
];
