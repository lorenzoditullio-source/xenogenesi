// Prove della mira: indipendente dal movimento, anche con due sole dita sul telefono

const assert = require('node:assert/strict');

/* più dita insieme: ogni dito ha un numero e una posizione */
const dita = async p => {
  const cdp = await p.context().newCDPSession(p), su = new Map(), punti = () => [...su].map(([id, [x, y]]) => ({ x, y, id })), manda = (type, touchPoints = punti()) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  return { giu: (id, x, y) => { su.set(id, [x, y]); return manda('touchStart'); }, sposta: (id, x, y) => { su.set(id, [x, y]); return manda('touchMove'); }, alza: id => { const [x, y] = su.get(id); su.delete(id); return manda('touchEnd', su.size ? [{ x, y, id }] : []); } };   // con altre dita giù si indica quello che si alza
};
const centro = async (p, s) => { const q = await p.locator(s).boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
/* il browser consegna i movimenti delle dita al fotogramma dopo: prima di guardare se ne aspettano due */
const stato = p => p.evaluate(async () => { for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame); run(.1); return { spara: firing, yaw: H.yaw, pitch: H.pitch, vz: H.v.z, vx: H.v.x, leva: Math.hypot(stick.x, stick.y) }; });

module.exports = prova => [

  prova('mira: tenendo premuto Spara si mira trascinando, mentre l’altro pollice corre', async p => {
    await p.evaluate(() => { only(() => false); stand(0, 0); H.yaw = H.pitch = 0; }); const d = await dita(p), [lx, ly] = await centro(p, '#stick'), [fx, fy] = await centro(p, '#fire');
    await d.giu(0, lx, ly); await d.sposta(0, lx, ly - 45); await d.giu(1, fx, fy); const a = await stato(p); assert.ok(a.spara && a.leva > .8); assert.equal(a.yaw, 0);
    await d.sposta(1, fx - 40, fy - 20); await d.sposta(1, fx - 90, fy - 40); const b = await stato(p); assert.ok(b.spara, 'smette di sparare'); assert.ok(b.yaw > .3 && b.pitch > .1, `non mira: ${JSON.stringify(b)}`); assert.equal(b.leva, a.leva, 'la mira tocca il movimento');
    await d.sposta(0, lx + 45, ly); const c = await stato(p); assert.equal(c.yaw, b.yaw, 'il movimento tocca la mira'); assert.ok(c.spara);
  }, true),

  prova('mira: lasciare la leva o lo schermo non interrompe lo sparo, lasciare Spara sì', async p => {
    await p.evaluate(() => { only(() => false); stand(0, 0); }); const d = await dita(p), [lx, ly] = await centro(p, '#stick'), [fx, fy] = await centro(p, '#fire');
    await d.giu(0, lx, ly - 40); await d.giu(1, fx, fy); await d.alza(0); const a = await stato(p); assert.ok(a.spara, 'lasciando la leva smette di sparare'); assert.equal(a.leva, 0); await d.giu(2, 200, 300); await d.alza(2); assert.ok((await stato(p)).spara, 'lasciando lo schermo smette di sparare'); await d.alza(1); assert.ok(!(await stato(p)).spara, 'continua a sparare');
  }, true),

  prova('mira: un dito che trema su Spara non sposta il mirino, e Salta mira come Spara', async p => {
    await p.evaluate(() => { only(() => false); stand(0, 0); H.yaw = H.pitch = 0; }); const d = await dita(p), [fx, fy] = await centro(p, '#fire'), [jx, jy] = await centro(p, '#jump');
    await d.giu(1, fx, fy); await d.sposta(1, fx + 3, fy - 3); assert.equal((await stato(p)).yaw, 0); await d.alza(1);
    await d.giu(1, jx, jy); await d.sposta(1, jx - 30, jy); await d.sposta(1, jx - 60, jy); assert.ok((await stato(p)).yaw > .15); assert.ok(await p.evaluate(() => H.p.y > .1 || H.v.y != 0), 'non salta'); await d.alza(1);
  }, true),

  prova('mira: il corpo corre di lato mentre il busto resta sul bersaglio', async p => {
    const r = await p.evaluate(() => { only(() => false); stand(-5, 0); H.yaw = H.pitch = 0; firing = true; keys.KeyD = true; run(.8); firing = keys.KeyD = false; return { vx: H.v.x, yaw: H.yaw, bacino: hero.A.hip, busto: hero.A.twist }; }); assert.ok(r.vx > 5); assert.equal(r.yaw, 0); assert.ok(Math.abs(r.bacino) > .6 && Math.abs(r.bacino + r.busto) < .5, JSON.stringify(r));
  })
];
