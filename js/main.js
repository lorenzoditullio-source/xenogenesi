// Ciclo principale: tempo, passaggio fra le visuali, disegno

const NITIDO = Math.min(devicePixelRatio, coarse ? 2 : 1.75);   // risoluzione massima: punti disegnati per ogni punto dello schermo
let scale = Math.min(NITIDO, coarse ? 1.35 : 1.75), slow = 0, lenti = 0, last = performance.now(), time = 0, ticks = 0, veil = 0;
function resize() {
  const c = view == 'cave'; R.setPixelRatio(scale); R.setSize(innerWidth, innerHeight, false); post.size(Math.round(innerWidth * scale), Math.round(innerHeight * scale));
  post.fin.ex.value = c ? mondo > 1 ? 1.12 : 1.5 : 1; post.fin.vg.value = c ? 1.35 : .9; post.fin.bl.value = c ? .4 : .3; U.uVein.value = c ? 1 : 0; cam.aspect = innerWidth / innerHeight; cam.fov = c ? (cam.aspect < 1 ? 74 : 62) : 40; cam.updateProjectionMatrix();
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 350));   // girando il telefono l'iPhone dà le misure nuove in ritardo

/* un passo del mondo */
function step(dt) {
  time += dt; U.uT.value = time; if (DU.on || DU.invito) stepDue(dt); if (AG.pronta) stepAggiorna(dt); if (!fermo && (sayT -= dt) < 0) $('msg').hidden = true;
  if (fermo && !(DU.on && fermo != 'titoli')) { $('iris').style.opacity = fermo == 'titoli' ? stepTitoli(dt) : 0; post.fin.hurt.value = 0; return; }
  if (pagina >= 0) { $('iris').style.opacity = stepStoria(dt); post.fin.hurt.value = 0; return; }
  if (!C.over && (DU.on || $('epoch').hidden && $('win').hidden)) { stepVoce(dt); stepMusica(dt); if (!Q.won || mondo > 1 && !PN.finita) stats.t += dt; if (view == 'cave') stepCave(dt, time); stepGuida(dt); stepLand(dt, time); stepCorpses(dt, time); stepPools(cave, dt); stepPools(land, dt); stepFx(cave, dt); stepFx(land, dt); }
  shake = Math.max(0, shake - dt * 1.4); if (shake && !calm) { const k = Math.min(shake, 1) * (view == 'cave' ? .16 : .3); cam.position.x += (Math.random() - .5) * k; cam.position.y += (Math.random() - .5) * k; }
  post.fin.hurt.value = view == 'cave' ? clamp(H.hurt, 0, 1) * .9 + (H.hp < 2 ? .25 : 0) : 0; veil += ((H.down > 0 && H.down < .7 ? 1 : 0) - veil) * damp(H.down > 0 ? 9 : 4, dt); let dark = view == 'cave' && veil > .01 ? veil : 0;
  if (trans > 0) {   // sipario fra caverna e superficie
    trans += dt / (calm ? .3 : 1.3); dark = Math.max(dark, smooth(1 - Math.abs(trans * 2 - 1), .45, .95)); if (trans >= .5 && !swapped) { swapped = true; setView(view == 'cave' ? 'colony' : 'cave'); view == 'cave' ? stepCave(0, time) : stepLand(0, time); }
    if (!calm) cam.position.y += (1 - smooth(Math.abs(trans * 2 - 1), 0, 1)) * (view == 'cave' ? 4 : -14); if (trans >= 1) { trans = 0; dark = 0; }
  }
  $('iris').style.opacity = dark; if ((salvaT -= dt) < 0) salva();
}
function draw() {
  if (DU.on) mostraAltra();
  post.render(view == 'cave' ? cave : land, cam); segnala();
  if (view == 'colony') tags.forEach((p, i) => { const [x, y] = scr(...p); const e = $('tags').children[i], via = p[3]?.() || y < 100 || y > innerHeight || x < -80 || x > innerWidth + 80 || p[2] > C.tz + C.d * .7; e.hidden = via; if (!via) e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; });
  if (ticks++ % 6 == 0) { mini(); hud(); }
}
const X = window.__x = { H, C, crew, foes, sites, bugs, corpses, hero, orbs, manual: !!window.__manual, step, draw, get scale() { return scale; } };   // per le prove automatiche
/* ---------- nitidezza: scende se il dispositivo fatica, risale quando torna fluido ----------
   tetto: oltre questa risoluzione si è già visto che rallenta    bene: secondi fluidi di fila    calo: com'era prima di scendere    basta: per quanto non si scende più */
const nit = { tetto: NITIDO, bene: 0, calo: null, dopo: 0, basta: 0, salita: 0 };
const azzeraNitido = (tetto = NITIDO) => Object.assign(nit, { tetto, bene: 0, calo: null, dopo: 0, basta: 0, salita: 0 });
const nitidezza = v => { scale = v; slow = 24; nit.bene = nit.dopo = 0; resize(); };
function regola(raw) {
  /* un fotogramma lunghissimo da solo è una pausa, tre di fila un computer lento; sotto le 11 immagini al secondo può scendere di più */
  lenti = raw > 90 ? lenti + 1 : 0; if (time < 2 || raw > 400 && lenti < 3) return;
  const min = lenti > 6 ? .45 : .7, s = raw / 1000; slow = lerp(slow, raw, .04); nit.dopo += s; nit.basta -= s; nit.salita -= s; nit.bene = slow < 20 ? nit.bene + s : 0;
  if (slow > 30 && nit.basta <= 0) {
    if (scale > min + .05) { if (nit.salita > 0) nit.tetto = scale / 1.12; nit.calo ??= { scale, slow }; nitidezza(Math.max(min, scale * .82)); }
    else if (nit.calo && nit.dopo > 2.5) { if (raw < 90 && slow > nit.calo.slow * .85) { nitidezza(nit.calo.scale); nit.basta = 60; } nit.calo = null; }   // sceso al minimo e lento uguale: il limite è un altro, per esempio il risparmio energetico
  } else if (nit.bene > 3) { nit.calo = null; if (scale < nit.tetto - .01) { nitidezza(Math.min(nit.tetto, scale * 1.12)); nit.salita = 6; } }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = now - last; last = now; if (X.manual) return;
  const n = clamp(Math.ceil(raw / 34), 1, 3), dt = Math.min(raw, 100) / n / 1000; for (let i = 0; i < n; i++) step(dt); draw();
  regola(raw);
}
function start(s = {}) {
  const vecchia = !s.view && leggi(); if (vecchia) try { proponi(vecchia); $('load').hidden = true; requestAnimationFrame(frame); return; } catch { cancella(); fermo = ''; $('ripresa').hidden = true; document.body.classList.remove('racconto'); newGame(); foes.forEach(releaseSpider); foes.length = 0; }
  if (s.relic) { H.relic = true; relic.visible = false; } if (s.way) { H.caldo = true; C.era = 2; C.way = s.way; place(s.way, 2, -13, false); } if (s.open) H.open = 1; if (s.won) Q.won = true;
  wave(FIRST, 21, -15); resetTempesta(); tanks(); evo(); setView(s.view || 'cave'); if (!s.view) apriStoria(); $('load').hidden = true; requestAnimationFrame(frame);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ view: pagina < 0 ? view : '', relic: H.relic, way: C.way, open: H.open >= 1, won: Q.won })); hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
