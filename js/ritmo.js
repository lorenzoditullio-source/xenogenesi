// Il ritmo delle caverne: meno strada a vuoto. Passo più lungo dove non c'è pericolo, agguati a chi cammina troppo in pace, ritorno rapido dal fondo delle grandi caverne

/* dopo: secondi di corsa tranquilla prima di allungare   piu: quanto si va più svelti   lontano: metri entro cui un ragno sveglio la spegne */
const ANDATURA = { dopo: 1.6, piu: .42, lontano: 15 };
/* attesa: secondi di cammino senza combattere prima di un agguato, poi fra uno e l'altro   davanti: metri   quanti: al massimo in una partita, così non si accumulano punti all'infinito */
const AGGUATO = { attesa: 9, poi: 15, davanti: 13, quanti: 12 };
const BRANCHI = [['straziatore', 'straziatore'], ['corrosivo', 'straziatore'], ['straziatore', 'corrosivo', 'straziatore']];
/* pace: secondi di corsa senza pericoli   lungo: da 0 a 1   vuoto: secondi di cammino dall'ultimo combattimento   agguati: quanti ne sono scattati */
const RT = { pace: 0, lungo: 0, vuoto: 0, agguati: 0 };
const andatura = () => 1 + ANDATURA.piu * RT.lungo;

/* ---------- il cerchio di ritorno ----------
   accanto al piedistallo delle due grandi caverne, si accende quando si prende ciò che custodivano */
const CERCHI = STANZE.filter(q => q.grande).map(q => {
  const [x, z] = posto(q, q.L - 11, 3.4), [ex, ez] = posto(q, -2.6), g = new T.Group(), y = q.floor(q.L - 11, 3.4); g.position.set(x, y + .12, z); cave.add(g);
  add(g, G.tor(1.1, .07, 6, 32), M.ice, 0, 0, 0, Math.PI / 2).castShadow = false; const su = add(g, G.tor(.8, .035, 6, 28), M.ice, 0, .7, 0, Math.PI / 2); su.castShadow = false; g.visible = false; return { q, x, y, z, ex, ez, g, su };
});
const cerchioAcceso = c => mondo == 1 && preso(c.q.n);
function stepCerchi(t) {
  for (const c of CERCHI) {
    c.g.visible = cerchioAcceso(c) && H.q == c.q; if (!c.g.visible) continue; c.su.position.y = .35 + (t * .7 % 1) * 1.7; c.su.scale.setScalar(1.25 - (t * .7 % 1) * .6);
    const d = Math.hypot(H.p.x - c.x, H.p.z - c.z); if (d < 12 && sayT <= 0) tell('cerchio', 'Il cerchio azzurro riporta subito all’ingresso della caverna.', 5);
    if (d < 1 && H.ground && !H.down) torna(c);
  }
}
function torna(c) {
  burst(cave, H.p, { n: 24, c: COL.ice, k: 3, sp: 4, up: 6, size: .07, life: .8 }); H.p.set(c.ex, floorH(c.ex, c.ez), c.ez); H.v.set(0, 0, 0); H.yaw = 0; H.q = null; SC.t = 0; hero.A.y = null; hero.A.q.fresh = true; veil = 1; [523, 784, 1175].forEach((f, i) => tone(.5 + i * .1, .1, f, f * 1.5, 'sine'));
}

/* ---------- passo lungo e agguati ---------- */
function stepRitmo(dt, t) {
  stepCerchi(t); let pericolo = Q.on || !!PN.capo, vicino = pericolo; const v = Math.hypot(H.v.x, H.v.z);
  for (const b of bugs) { if (b.mother || !b.m.visible) continue; const d = Math.hypot(b.x - H.p.x, b.z - H.p.z); if ((b.st == 'caccia' || b.st == 'caduta' || b.st == 'balzo') && d < 26) pericolo = vicino = true; else if (d < ANDATURA.lontano && (b.q || null) == (H.q || null) && b.st != 'soffitto') vicino = true; }
  if (vicino || firing || H.hurt > 0 || H.down > 0 || H.lento > 0 || H.tiro || v < RUN * .75) RT.pace = 0; else if (H.ground) RT.pace += dt;
  RT.lungo += ((RT.pace > ANDATURA.dopo ? 1 : 0) - RT.lungo) * damp(RT.pace > ANDATURA.dopo ? 2.2 : 7, dt);
  if (pericolo) RT.vuoto = 0; else if (v > 2) RT.vuoto += dt;
  if (RT.vuoto > (RT.agguati ? AGGUATO.poi : AGGUATO.attesa) && RT.agguati < AGGUATO.quanti) agguato(v);
}
/* i ragni si calano dal soffitto davanti a chi corre. Mai mentre si impara, a corto di energia, vicino all'acido o su Nivalis, che ha i suoi */
function agguato(v) {
  if (!grottaMia() || impara() || mondo > 1 || Q.won || !H.ground || H.hp < 2.5 || v < RUN * .75 || bugs.length > 20) return;
  const dx = H.v.x / v, dz = H.v.z / v, x = H.p.x + dx * AGGUATO.davanti, z = H.p.z + dz * AGGUATO.davanti; if (z < DOOR + 6 && !H.q || pool(z) > 0 && !H.q || H.q && !H.q.grande) return;
  for (const s of [-2.2, 0, 2.2]) { const a = x - dz * s, b = z + dx * s; if ((stanza(a, b) || null) != (H.q || null) || !vuoto(a, floorH(a, b) + 1.6, b)) return; }
  const l = BRANCHI[H.caldo ? Math.min(2, 1 + RT.agguati % 2) : 0]; l.forEach((k, i) => { const s = (i - (l.length - 1) / 2) * 2.2, b = hatch(k, x - dz * s, 0, z + dx * s, Math.atan2(dx, dz), 'terra'); b.scorta = true; hang(b); drop(b); b.t = 0; puffAt(cave, b.x, b.y, b.z, { c: cave.dustC, size: 1.6, grow: 2, life: .9, o: .5, vy: -1 }); });
  shriek(.6); RT.vuoto = 0; RT.agguati++; tell('agguato', 'Agguato! Si sono calati dal soffitto.', 3.5);
}
const resetRitmo = () => Object.assign(RT, { pace: 0, lungo: 0, vuoto: 0, agguati: 0 });
