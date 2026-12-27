// La schivata: uno scatto breve in cui nessun colpo arriva, e i ragni che la rendono utile

/* dura: secondi dello scatto   vel: metri al secondo   salva: secondi in cui i colpi passano a vuoto   riposo: secondi prima della prossima
   scoperto: secondi in cui un ragno che ha mancato il colpo prende più danno   forte: quante volte il danno   avviso: distanza a cui si segnala chi attacca da dietro */
const SCATTO = { dura: .24, vel: 14, salva: .36, riposo: .85, scoperto: 1.1, forte: 2, avviso: 8 };
/* t, salvo, riposo: secondi che restano   x, z: direzione   preso: questo scatto ha già evitato un colpo   buone: colpi evitati   branco: ragni in caccia adesso */
const SC = { t: 0, salvo: 0, riposo: 0, x: 0, z: 0, preso: false, buone: 0, branco: 0 };
const resetSchivata = () => Object.assign(SC, { t: 0, salvo: 0, riposo: 0, preso: false, buone: 0, branco: 0 });

/* scatta dove stai andando; da ferma, all'indietro */
function scatta() {
  if (view != 'cave' || fermo || pagina >= 0 || H.down > 0 || H.tiro || !H.ground || SC.riposo > 0) return false;
  let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x, z = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + stick.y, l = Math.hypot(x, z); if (l < .2) { x = 0; z = l = 1; }
  const c = Math.cos(H.yaw), s = Math.sin(H.yaw); Object.assign(SC, { t: SCATTO.dura, salvo: SCATTO.salva, riposo: SCATTO.riposo, preso: false, x: (x * c + z * s) / l, z: (z * c - x * s) / l });
  noise(.22, .3, 500, 2600, 1.2); for (let i = 0; i < 4; i++) puffAt(cave, H.p.x - SC.x * i * .15, H.p.y + .15, H.p.z - SC.z * i * .15, { c: cave.dustC, size: .7, grow: 2.6, life: .5, o: .3, vx: -SC.x * 2, vz: -SC.z * 2, vy: .4 }); return true;
}
/* dentro il passo dell'esploratrice, dopo la velocità della corsa e prima dello spostamento */
function stepSchivata(dt) {
  SC.salvo = Math.max(0, SC.salvo - dt); SC.riposo = Math.max(0, SC.riposo - dt); SC.branco = 0; for (const b of bugs) if (b.st == 'caccia' && b.q == H.q) SC.branco++;
  if (SC.t <= 0) return; SC.t -= dt; if (!H.ground || H.down > 0) { SC.t = 0; return; }
  /* sul bordo dell'acido o del crepaccio lo scatto si ferma: una schivata non deve mai buttare di sotto */
  if (standH(H.p.x + SC.x * .5, H.p.z + SC.z * .5, H.p.y) < H.p.y - 1) { SC.t = 0; H.v.x = H.v.z = 0; return; }
  const v = SC.t > 0 ? SCATTO.vel : RUN; H.v.x = SC.x * v; H.v.z = SC.z * v;
  if (SC.t > 0) puffAt(cave, H.p.x, H.p.y + 1, H.p.z, { c: COL.ice, size: 1.1, grow: 1.5, life: .2, o: .28, vy: 0, add: true });
}
/* un colpo sarebbe arrivato durante lo scatto */
function evitato() {
  if (SC.preso) return; SC.preso = true; SC.buone++; SC.riposo = Math.min(SC.riposo, .25); tone(.18, .14, 900, 1500, 'sine'); noise(.12, .2, 3000, 5200, 2); if (!calm && !Q.won && !DU.on) Q.slow = Math.max(Q.slow, .09);
  tell('schivato', 'Schivato! Un ragno che manca il colpo resta scoperto per un secondo: sparagli adesso, fa il doppio.', 6);
}
/* un ragno ha mancato il colpo: per un attimo non sa difendersi */
const scopri = b => { if (!b.combo && !b.s.corazza) b.scop = SCATTO.scoperto; };

/* ---------- chi attacca fuori dallo schermo ---------- */
const caricando = b => b.act == 'colpo' && !b.done || b.act == 'carica' || b.st == 'balzo' && !b.done;
function mostraPericolo() {
  let vicino = false, m = null, r = SCATTO.avviso; if (view == 'cave' && !H.down) for (const b of bugs) if (b.m.visible && caricando(b)) {
    const dx = b.x - H.p.x, dz = b.z - H.p.z, d = Math.hypot(dx, dz); if (d < 5.5) vicino = true; if (d < r && Math.abs(wrap(Math.atan2(-dx, -dz) - H.yaw)) > .85) { r = d; m = b; }
  }
  $('dietro').hidden = !m; if (m) $('dietro').style.transform = `rotate(${wrap(H.yaw - Math.atan2(H.p.x - m.x, H.p.z - m.z)).toFixed(2)}rad)`;
  const c = $('schiva').classList; c.toggle('stanca', SC.riposo > 0); c.toggle('indica', vicino && SC.riposo <= 0 && SC.buone < 3);
  if (vicino && SC.buone < 1 && sayT <= 0) tell('schiva', coarse ? 'Il ragno alza le zampe: sta per colpire. Tocca Schiva!' : 'Il ragno alza le zampe: sta per colpire. Schiva con C o Maiusc!', 4);
}
