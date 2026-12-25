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
    only(() => false); if (C.wave < 1e8) clearFoes(); H.relic = true; relic.visible = false;
    if (!Q.on) { H.open = 1; run(.1); stand(0, -69); for (let t = 0; !(Q.on && queen.st == 'caccia' && !queen.act) && t < 20; t += 1 / 60) { H.hurt = 1; __x.step(1 / 60); } }
    marks.forEach(m => m.o.visible = false); waves.forEach(w => w.o.visible = false); spits.forEach(s => s.o.visible = false); cave.pools.forEach(q => q.t = q.life);
    Object.assign(queen, { x: 0, z: -88, y: floorH(0, -88), yaw: Math.PI, roll: 0, vx: 0, vz: 0, vy: 0, air: false, st: 'caccia', act: '', phase: fase, hp: queen.s.vita * (4 - fase) / 3 }); replant(queen); Q.list = []; Q.wait = 1e9;
    stand(x, z); H.yaw = 0; H.pitch = 0; Object.assign(H, { hp: 6, hurt: 0, down: 0 }); vai(0, 0); run(.3); H.hp = 6;
  };
  /* si allontana dai segni a terra e salta le onde, con il tempo di reazione di una persona */
  window.evita = (riflessi = .3) => {
    let x = 0, z = 0; H.yaw = 0;
    for (const m of marks) if (m.o.visible && m.t > riflessi) {
      const ux = m.x2 - m.x, uz = m.z2 - m.z, L = ux * ux + uz * uz, k = L ? clamp(((H.p.x - m.x) * ux + (H.p.z - m.z) * uz) / L, 0, 1) : 0, dx = H.p.x - m.x - ux * k, dz = H.p.z - m.z - uz * k, d = Math.hypot(dx, dz);
      if (d < m.r + .9) { if (d > .05) { x += dx / d; z += dz / d; } else { x += L ? -uz : 1; z += L ? ux : 0; } }
    }
    const l = Math.hypot(x, z); vai(l ? x / l : 0, l ? z / l : 0);
    for (const w of waves) if (w.o.visible) { const g = Math.hypot(H.p.x - w.x, H.p.z - w.z) - w.r; if (g > .3 && g < 1.8 && H.ground) jump(); }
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
async function apri(browser, t, telefono = false) {
  const ctx = await browser.newContext(telefono ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 1000, height: 600 } });
  const p = await ctx.newPage(), errori = [];
  p.on('pageerror', e => errori.push(e.message)); p.on('console', m => { if (m.type() == 'error' && !/net::|Failed to load/.test(m.text())) errori.push(m.text()); });
  await p.route('**/three.min.js', r => r.fulfill({ path: path.join(root, 'node_modules/three/build/three.min.js'), contentType: 'text/javascript' }));
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.addInitScript(() => { window.__manual = true; });
  await p.goto(pathToFileURL(path.join(root, 'index.html')).href); await p.waitForFunction(() => window.__x && document.getElementById('load').hidden);
  await p.evaluate(aiuti); t.after(() => ctx.close());
  return { p, fine: () => assert.deepEqual(errori, []) };
}

module.exports = { apri };
