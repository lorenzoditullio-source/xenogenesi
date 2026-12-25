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
