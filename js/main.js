// Ciclo principale: tempo, passaggio fra le visuali, disegno

let scale = Math.min(devicePixelRatio, coarse ? 1.35 : 1.75), slow = 0, lenti = 0, last = performance.now(), time = 0, ticks = 0, veil = 0;
function resize() {
  const c = view == 'cave'; R.setPixelRatio(scale); R.setSize(innerWidth, innerHeight, false); post.size(Math.round(innerWidth * scale), Math.round(innerHeight * scale));
  post.fin.ex.value = c ? 1.5 : 1; post.fin.vg.value = c ? 1.35 : .9; post.fin.bl.value = c ? .4 : .3; U.uVein.value = c ? 1 : 0; cam.aspect = innerWidth / innerHeight; cam.fov = c ? (cam.aspect < 1 ? 74 : 62) : 40; cam.updateProjectionMatrix();
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 350));   // girando il telefono l'iPhone dà le misure nuove in ritardo

/* un passo del mondo */
function step(dt) {
  time += dt; U.uT.value = time; if ((sayT -= dt) < 0) $('msg').hidden = true;
  if (pagina >= 0) { $('iris').style.opacity = stepStoria(dt); post.fin.hurt.value = 0; return; }
  if ($('epoch').hidden && !C.over && $('win').hidden) { if (!Q.won) stats.t += dt; if (view == 'cave') stepCave(dt, time); stepLand(dt, time); stepCorpses(dt, time); stepPools(cave, dt); stepPools(land, dt); stepFx(cave, dt); stepFx(land, dt); }
  shake = Math.max(0, shake - dt * 1.4); if (shake && !calm) { const k = Math.min(shake, 1) * (view == 'cave' ? .16 : .3); cam.position.x += (Math.random() - .5) * k; cam.position.y += (Math.random() - .5) * k; }
  post.fin.hurt.value = view == 'cave' ? clamp(H.hurt, 0, 1) * .9 + (H.hp < 2 ? .25 : 0) : 0; veil += ((H.down > 0 && H.down < .7 ? 1 : 0) - veil) * damp(H.down > 0 ? 9 : 4, dt); let dark = view == 'cave' && veil > .01 ? veil : 0;
  if (trans > 0) {   // sipario fra caverna e superficie
    trans += dt / (calm ? .3 : 1.3); dark = Math.max(dark, smooth(1 - Math.abs(trans * 2 - 1), .45, .95)); if (trans >= .5 && !swapped) { swapped = true; setView(view == 'cave' ? 'colony' : 'cave'); view == 'cave' ? stepCave(0, time) : stepLand(0, time); }
    if (!calm) cam.position.y += (1 - smooth(Math.abs(trans * 2 - 1), 0, 1)) * (view == 'cave' ? 4 : -14); if (trans >= 1) { trans = 0; dark = 0; }
  }
  $('iris').style.opacity = dark;
}
function draw() {
  post.render(view == 'cave' ? cave : land, cam);
  if (view == 'colony') tags.forEach((p, i) => { const [x, y] = scr(...p); $('tags').children[i].style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; });
  if (ticks++ % 6 == 0) { mini(); hud(); }
}
const X = window.__x = { H, C, crew, foes, sites, bugs, corpses, hero, orbs, manual: !!window.__manual, step, draw, get scale() { return scale; } };   // per le prove automatiche
function frame(now) {
  requestAnimationFrame(frame); const raw = now - last; last = now; if (X.manual) return;
  const n = clamp(Math.ceil(raw / 34), 1, 3), dt = Math.min(raw, 100) / n / 1000; for (let i = 0; i < n; i++) step(dt); draw();
  /* se il dispositivo fatica, abbassa la risoluzione. Un fotogramma lunghissimo da solo è una pausa, tre di fila un computer lento; sotto le 11 immagini al secondo può scendere di più */
  lenti = raw > 90 ? lenti + 1 : 0;
  if (time > 2 && (raw < 400 || lenti > 2)) { const min = lenti > 6 ? .45 : .7; slow = lerp(slow, raw, .04); if (slow > 30 && scale > min + .05) { scale = Math.max(min, scale * .82); slow = 16; resize(); } }
}
function start(s = {}) {
  if (s.relic) { H.relic = true; relic.visible = false; } if (s.way) { C.era = 2; C.way = s.way; place(s.way, 2, -13, false); } if (s.open) H.open = 1; if (s.won) Q.won = true;
  wave(FIRST, 21, -15); tanks(); evo(); setView(s.view || 'cave'); if (!s.view) apriStoria(); $('load').hidden = true; requestAnimationFrame(frame);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ view: pagina < 0 ? view : '', relic: H.relic, way: C.way, open: H.open >= 1, won: Q.won })); hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
