// Attrezzi comuni alle prove: aprono il gioco vero in un browser e lo fanno avanzare a mano

const assert = require('node:assert/strict'), path = require('node:path'), { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');

/* funzioni disponibili dentro la pagina, dopo l'apertura */
const aiuti = () => {
  __x.draw = () => { hud(); post.render(view == 'cave' ? cave : land, cam); };
  window.run = (s, dt = 1 / 60) => { for (let i = 0; i < s / dt; i++) __x.step(dt); };
  window.stand = (x, z) => { H.p.set(x, standH(x, z, 9), z); H.v.set(0, 0, 0); hero.A.y = null; hero.A.q.fresh = true; };
  window.only = k => { for (const b of [...bugs]) if (!k(b)) { b.m.visible = false; releaseSpider(b); bugs.splice(bugs.indexOf(b), 1); } };
  window.clearFoes = () => { for (const f of [...foes]) { f.m.visible = false; releaseSpider(f); } foes.length = 0; C.wave = 1e9; };
  /* corre da un punto all'altro e salta sul bordo delle colonne */
  window.go = (pts, max = 40) => {
    let i = 0, t = 0;
    while (i < pts.length && t < max) {
      const [x, z, jumpy] = pts[i]; H.yaw = Math.atan2(H.p.x - x, H.p.z - z); keys.KeyW = true;
      if (Math.hypot(x - H.p.x, z - H.p.z) < .6 && H.ground) { i++; continue; }
      const az = H.p.z + H.v.z * .06; if (jumpy && H.ground && pool(az) > 0 && standH(H.p.x + H.v.x * .06, az, H.p.y) < H.p.y - .12) jump();
      __x.step(1 / 60); t += 1 / 60;
    }
    keys.KeyW = false; return i == pts.length;
  };

  /* ---------- scontro con la Matriarca ---------- */
  window.vai = (x, z) => { const m = .35; keys.KeyD = x > m; keys.KeyA = x < -m; keys.KeyS = z > m; keys.KeyW = z < -m; };   // con H.yaw = 0: x verso destra, z verso chi guarda
  window.mira = v => { const dx = v.x - cam.position.x, dy = v.y - cam.position.y, dz = v.z - cam.position.z; H.yaw = Math.atan2(-dx, -dz); H.pitch = Math.atan2(dy, Math.hypot(dx, dz)); };
  /* esploratrice nella sala, ingresso già concluso, Matriarca ferma in fondo che non attacca finché non glielo si chiede */
  window.sala = (x, z, fase = 1) => {
    only(() => false); if (C.wave < 1e8) clearFoes(); H.relic = H.caldo = true; relic.visible = false;
    if (!Q.on) { H.open = 1; run(.1); stand(0, -69); for (let t = 0; !(Q.on && queen.st == 'caccia' && !queen.act) && t < 20; t += 1 / 60) { H.hurt = 1; __x.step(1 / 60); } }
    marks.forEach(m => m.o.visible = false); waves.forEach(w => w.o.visible = false); spits.forEach(s => s.o.visible = false); cave.pools.forEach(q => q.t = q.life);
    Object.assign(queen, { x: 0, z: -88, y: floorH(0, -88), yaw: Math.PI, roll: 0, vx: 0, vz: 0, vy: 0, air: false, st: 'caccia', act: '', phase: fase, hp: queen.s.vita * (4 - fase) / 3 }); replant(queen); Q.list = []; Q.wait = 1e9;
    stand(x, z); H.yaw = 0; H.pitch = 0; Object.assign(H, { hp: 6, hurt: 0, down: 0 }); vai(0, 0); run(.3); H.hp = 6;
  };
  /* direzione per uscire dai segni a terra; salta le onde. Reagisce con il ritardo di una persona */
  const via = { x: 0, z: 0 }; window.fuga = riflessi => {
    let x = 0, z = 0;
    for (const m of marks) if (m.o.visible && m.t > riflessi) {
      const ux = m.x2 - m.x, uz = m.z2 - m.z, L = ux * ux + uz * uz, k = L ? clamp(((H.p.x - m.x) * ux + (H.p.z - m.z) * uz) / L, 0, 1) : 0, dx = H.p.x - m.x - ux * k, dz = H.p.z - m.z - uz * k, d = Math.hypot(dx, dz);
      if (d < m.r + .9) { if (d > .05) { x += dx / d; z += dz / d; } else { x += L ? -uz : 1; z += L ? ux : 0; } }
    }
    for (const w of waves) if (w.o.visible) { const g = Math.hypot(H.p.x - w.x, H.p.z - w.z) - w.r; if (g > .3 && g < 1.8 && H.ground) jump(); }
    const l = Math.hypot(x, z) || 1; via.x = x / l; via.z = z / l; return via;
  };
  window.evita = (riflessi = .3) => { H.yaw = 0; const f = fuga(riflessi); vai(f.x, f.z); };
  /* cammina verso x, z nel mondo qualunque sia la direzione dello sguardo */
  window.verso = (x, z) => { const l = Math.max(1, Math.hypot(x, z)), c = Math.cos(H.yaw), s = Math.sin(H.yaw); stick.x = (x * c - z * s) / l; stick.y = (x * s + z * c) / l; };
  const vicino = r => { let m = null; for (const b of bugs) { const d = Math.hypot(b.x - H.p.x, b.z - H.p.z); if (d < r && b.st != 'agguato' && b.m.visible) { r = d; m = b; } } return m; }, colpisci = b => { mira({ x: b.x, y: b.y + b.h, z: b.z }); firing = true; };
  /* esplora la grotta: va da un punto all'altro e si ferma a sparare a chi si avvicina */
  window.esplora = (punti, max = 90) => {
    let t = 0, i = 0; while (i < punti.length && t < max) {
      const b = pool(H.p.z) > 0 || !H.ground ? null : vicino(9); if (b) { colpisci(b); const d = Math.hypot(H.p.x - b.x, H.p.z - b.z) || 1; verso((H.p.x - b.x) / d * (d < 5 ? 1 : 0), 0); __x.step(1 / 60); t += 1 / 60; continue; }
      firing = false; verso(0, 0); if (go([punti[i]], 1 / 60)) i++; t += 1 / 60;
    }
    firing = false; return i == punti.length;
  };
  /* una persona qualunque contro la Matriarca: esce dai segni, spara ai piccoli e all'occhio quando si apre */
  window.combatti = (max = 300) => {
    let t = 0; for (; t < max && !Q.won; t += 1 / 60) {
      const q = queen; firing = false; if (!Q.on || q.st == 'attesa') { H.yaw = H.pitch = 0; verso(-H.p.x, -1); __x.step(1 / 60); continue; }
      const b = q.lid > .5 ? null : vicino(9), f = fuga(.35), dx = H.p.x - q.x, dz = H.p.z - q.z, d = Math.hypot(dx, dz) || 1, k = clamp((12 - d) / 3, -1, 1), giro = Math.sin(t * .7) > 0 ? .7 : -.7; b ? colpisci(b) : mira(q.lid > .5 ? q.eyeP : q.headP); if (q.lid > .5) firing = true;
      f.x || f.z ? verso(f.x, f.z) : verso(dx / d * k - dz / d * giro - H.p.x * .06, dz / d * k + dx / d * giro - (H.p.z - HALL) * .06); __x.step(1 / 60);
    }
    firing = false; verso(0, 0); return t;
  };
  /* chiede una mossa alla Matriarca e aspetta che finisca, onde e sputi compresi */
  window.duello = (mossa, ogni = () => {}, max = 12) => {
    Q.list = [mossa]; Q.wait = 0; let partita = false, t = 0; const viste = new Set();
    while (t < max) {
      ogni(t); __x.step(1 / 60); t += 1 / 60; if (queen.act) viste.add(queen.act); viste.add(queen.st); const calma = queen.st == 'caccia' && !queen.act && Q.wait > 0;
      if (!calma) partita = true; else { if (partita) Q.wait = 1e9; if (partita && ![...waves, ...spits, ...marks].some(o => o.o.visible)) break; }
    }
    vai(0, 0); return { hp: H.hp, t, viste: [...viste] };
  };
};
async function apri(browser, t, telefono = false, storia = false) {
  const ctx = await browser.newContext(telefono ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 1000, height: 600 } });
  t.after(() => ctx.close());   // subito: una pagina che non si apre in tempo, lasciata lì, rallenta tutte le altre
  ctx.setDefaultNavigationTimeout(60000); const p = await ctx.newPage(), errori = [];
  p.on('pageerror', e => errori.push(e.message)); p.on('console', m => { if (m.type() == 'error' && !/net::|Failed to load/.test(m.text())) errori.push(m.text()); });
  await p.route('**/three.min.js', r => r.fulfill({ path: path.join(root, 'node_modules/three/build/three.min.js'), contentType: 'text/javascript' }));
  await p.route(/fonts\.(googleapis|gstatic)\.com|\.workers\.dev/, r => r.abort());   // le prove non toccano mai la classifica vera
  await p.addInitScript(() => { window.__manual = true; });
  await p.goto(pathToFileURL(path.join(root, 'index.html')).href); await p.waitForFunction(() => window.__x && document.getElementById('load').hidden);
  if (!storia) await p.evaluate(() => { chiudiStoria(); finisciGuida(); });   // le altre prove cominciano dalla partita, senza lezioni
  await p.evaluate(aiuti);
  return { p, fine: () => assert.deepEqual(errori, []) };
}

/* più dita insieme: ogni dito ha un numero e una posizione */
const dita = async p => {
  const cdp = await p.context().newCDPSession(p), su = new Map(), punti = () => [...su].map(([id, [x, y]]) => ({ x, y, id })), manda = (type, touchPoints = punti()) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  return { giu: (id, x, y) => { su.set(id, [x, y]); return manda('touchStart'); }, sposta: (id, x, y) => { su.set(id, [x, y]); return manda('touchMove'); }, alza: id => { const [x, y] = su.get(id); su.delete(id); return manda('touchEnd', su.size ? [{ x, y, id }] : []); } };   // con altre dita giù si indica quello che si alza
};
const centro = async (p, s) => { const q = await p.locator(s).boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };

module.exports = { apri, dita, centro };
