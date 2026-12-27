// Prove della schivata: lo scatto, i colpi evitati, i ragni che si slanciano e restano scoperti, l'avviso di chi sta dietro

const assert = require('node:assert/strict');

/* un ragno solo davanti all'esploratrice, pronto a colpire */
const duello1 = () => { window.unRagno = (kind, z, x = 0) => { only(() => false); clearFoes(); resetSchivata(); GU.passo = LEZIONI.length; stand(0, 0); H.v.set(0, 0, 0); H.yaw = H.pitch = 0; Object.assign(H, { hp: 6, hurt: 0, down: 0 }); const b = hatch(kind, x, floorH(x, z), z, Math.atan2(x, z), 'caccia'); Object.assign(b, { hp: 1000, cd: -1, leap: 1e9, t: 1 }); return b; }; };

module.exports = prova => [

  prova('schivata: scatta dove si corre, indietro da ferma, poi serve un attimo di riposo', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); const da = (k, yaw = 0) => { stand(0, 0); H.v.set(0, 0, 0); H.yaw = yaw; resetSchivata(); if (k) keys[k] = true; const si = scatta(); if (k) keys[k] = false; run(.3); return [si, +H.p.x.toFixed(1), +H.p.z.toFixed(1)]; };
      const o = { ferma: da(''), destra: da('KeyD'), avanti: da('KeyW'), girata: da('KeyW', Math.PI / 2) }; o.subito = scatta(); run(SCATTO.riposo); o.dopo = scatta(); run(1); jump(); run(.1); o.volo = scatta(); return o;
    });
    assert.ok(r.ferma[0] && r.ferma[2] > 2.5, JSON.stringify(r)); assert.ok(r.destra[1] > 2.5 && Math.abs(r.destra[2]) < .5, JSON.stringify(r)); assert.ok(r.avanti[2] < -2.5, JSON.stringify(r)); assert.ok(r.girata[1] < -2.5, JSON.stringify(r));
    assert.deepEqual([r.subito, r.dopo, r.volo], [false, true, false]);
  }),

  prova('schivata: durante lo scatto i morsi passano a vuoto, l’acido e il freddo no', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); stand(0, 0); const o = {}; Object.assign(H, { hp: 6, hurt: 0 }); scatta(); hurt(1, 0, -1); o.morso = H.hp; hurt(1); o.acido = H.hp; run(1); H.hurt = 0; hurt(1, 0, -1); o.senza = H.hp; o.buone = SC.buone; return o;
    });
    assert.deepEqual(r, { morso: 6, acido: 5, senza: 4, buone: 1 });
  }),

  prova('schivata: non butta mai nel lago né nel crepaccio', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); const o = [], q = plats[0]; H.hp = 6; for (const y of [0, 1, 2, 3, 4, 5]) { stand(q.x, q.z); H.v.set(0, 0, 0); H.yaw = y; resetSchivata(); scatta(); run(.6); o.push(Math.hypot(H.p.x - q.x, H.p.z - q.z) < q.r + .1 && H.p.y > q.top - .2); } return [o, H.hp];
    });
    assert.deepEqual(r, [[true, true, true, true, true, true], 6]);
  }),

  prova('schivata: chi sta ferma a distanza di zampe viene presa dallo slancio, chi scatta di lato no e trova il ragno scoperto', async p => {
    await p.evaluate(duello1); const r = await p.evaluate(() => {
      const o = {}, giro = (kind, schiva) => { const b = unRagno(kind, -3.6); let fatto = false; for (let i = 0; i < 90; i++) { if (schiva && !fatto && b.act == 'colpo' && b.at > .3) { keys.KeyD = true; fatto = scatta(); keys.KeyD = false; } __x.step(1 / 60); b.combo = false; if (b.scop > 0) { const h = b.hp; strike(b, 10, 0, 0); return [H.hp, h - b.hp, !!fatto]; } if (H.hp < 6) break; } return [H.hp, 0, !!fatto]; };
      for (const k of ['straziatore', 'corrosivo']) o[k] = [giro(k, false), giro(k, true)]; return o;
    });
    for (const k in r) { assert.ok(r[k][0][0] < 6, `${k} non arriva: ${JSON.stringify(r)}`); assert.deepEqual(r[k][1], [6, 20, true], JSON.stringify(r)); }
  }),

  prova('schivata: un ragno alle spalle che sta per colpire si annuncia dalla sua parte', async p => {
    await p.evaluate(duello1); const r = await p.evaluate(() => {
      const da = (x, z) => { const b = unRagno('straziatore', z, x); act(b, 'colpo'); run(.05); hud(); const m = new DOMMatrix(getComputedStyle($('dietro')).transform); return [$('dietro').hidden, Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI)]; };
      return { davanti: da(0, -3)[0], destra: da(3, 0), sinistra: da(-3, 0), dietro: da(0, 3) };
    });
    assert.equal(r.davanti, true); assert.deepEqual([r.destra[0], r.sinistra[0], r.dietro[0]], [false, false, false]); assert.ok(Math.abs(r.destra[1] - 90) < 25, JSON.stringify(r)); assert.ok(Math.abs(r.sinistra[1] + 90) < 25, JSON.stringify(r)); assert.ok(Math.abs(r.dietro[1]) > 150, JSON.stringify(r));
  }),

  prova('schivata: da tastiera e con il pulsante, che si spegne mentre riposa', async p => {
    await p.evaluate(() => { only(() => false); clearFoes(); stand(0, 0); resetSchivata(); run(.2); }); await p.tap('#schiva'); assert.ok(await p.evaluate(() => { run(.1); hud(); return SC.riposo > 0 && $('schiva').classList.contains('stanca'); }));
    await p.evaluate(() => { run(1.2); hud(); }); assert.ok(!await p.evaluate(() => $('schiva').classList.contains('stanca'))); await p.keyboard.press('KeyC'); assert.ok(await p.evaluate(() => SC.riposo > 0));
  }, true)
];
