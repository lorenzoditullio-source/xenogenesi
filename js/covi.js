// I covi: tre nidi minori nascosti nella tempesta. Mandano una parte di ogni ondata da un'altra direzione, finché la squadra non li distrugge

/* hanno i campi dei ragni che servono a chi spara: posizione, altezza, grandezza */
const COVO = { vita: 300, guardie: ['colosso', 'straziatore', 'straziatore', 'corrosivo', 'straziatore', 'covatrice', 'straziatore'], sveglia: 14, ogni: 3.5, massimo: 9, sputo: 4.5, gittata: 13, quota: .07, da: 6, ore: 140, punti: 20, spazio: 9, pochi: 12 };
/* guardie: escono quando la squadra arriva a sveglia metri   ogni: secondi fra un difensore e l'altro, fino a massimo   quota: parte dell'ondata che parte da ogni covo, dall'ondata "da" in poi
   sputo: secondi fra uno sputo di acido e l'altro, contro chi è entro gittata metri   spazio: metri in cui non si costruisce   pochi: con meno soldati di così conviene ritirarsi */
const COVI = TANE.map(([x, z]) => ({ x, z, y: 0, h: 1.8, S: 2.6, r: 3, s: {}, covo: true, vita: COVO.vita, hp: COVO.vita, vivo: true, crollo: 1, svegli: false, t: 0, quiete: 9, cd: 2, palla: null, volo: -1, bx: 0, bz: 0 }));
{
  const l = []; for (let i = 0; i < 11; i++) { const a = i * .571, c = Math.cos(a), s = Math.sin(a), h = 1.9 + (i * 5 % 4) * .75; l.push([loft([[c * 4.4, -.4, s * 4.4, .1], [c * 2.9, .5, s * 2.9, .34], [c * 1.9, h * .7, s * 1.9, .38], [c * .9 - s * .7, h, s * .9 + c * .7, .2], [c * 1.7 - s * 1.4, h + .9, s * 1.7 + c * 1.4, .02]], 16, 7), i % 2 ? 0x2a1420 : 0x4a1a22]); }
  const f = fuse(l), uova = fuse(Array.from({ length: 8 }, (_, i) => { const a = i * .785 + .3, k = 3.3 + i % 3 * .7, g = G.ball(.34 + i % 3 * .14, 2).clone(); g.scale(1, 1.4, 1); return [g, 0xffffff, Math.cos(a) * k, .3, Math.sin(a) * k]; })), pelle = mat(0x5a1a20, { kind: 'flesh', rim: 0xff3a20 });
  for (const c of COVI) { const g = c.g = new T.Group(); g.position.set(c.x, floorL(c.x, c.z) + .1, c.z); g.rotation.y = c.x; add(g, f, M.flesh); add(g, uova, pelle); c.fauci = add(g, G.ball(1.3), glow(0xff2a10, 1.6), 0, .7, 0); c.fauci.castShadow = false; land.add(g); c.palla = add(land, G.ball(.34, 2), M.acid); c.palla.castShadow = c.palla.visible = false; }
}
/* il covo vivo a tiro: r metri misurati dal suo bordo */
const covoVicino = (a, r, min = 0) => { for (const c of COVI) { if (!c.vivo) continue; const d = Math.hypot(c.x - a.x, c.z - a.z); if (d < r + c.r - .6 && d > min) return c; } return null; };
const crolla = c => { const k = c.crollo; c.g.scale.set(1 + (1 - k) * .12, .16 + k * .84, 1 + (1 - k) * .12); c.fauci.visible = k > .3; };
function ferisciCovo(c, n) {
  if (!c.vivo || !terraMia()) return; c.quiete = 0; c.hp -= n / liv().resistenza; if (!c.svegli) svegliaCovo(c); if (c.hp > 0) return;
  c.vivo = false; c.hp = 0; C.ore += COVO.ore; premia(COVO.punti); const resta = COVI.filter(q => q.vivo).length;
  if (!land.hidden) { shake = Math.max(shake, .7); noise(1.2, .4, 500, 40, 1, 'lowpass'); shriek(.9, .6); burst(land, { x: c.x, y: 1.5, z: c.z }, { n: 60, c: 0x8a1018, k: 1.5, sp: 9, up: 9, size: .16, life: 1.1 }); for (let i = 0; i < 9; i++) { const a = i * .7; puffAt(land, c.x + Math.cos(a) * 2, 1, c.z + Math.sin(a) * 2, { c: i % 2 ? land.dustC : 0x5a1a20, size: 3.4, grow: 2.2, life: 1.3, o: .6, vx: Math.cos(a) * 2, vz: Math.sin(a) * 2, vy: 1 }); } }
  if (view == 'colony') { say(`Covo distrutto: ${COVO.ore} cristalli e ${COVO.punti} punti. ${resta ? `Le ondate saranno più piccole. Nella tempesta ne ${resta > 1 ? `restano ${resta}` : 'resta uno'}.` : 'Era l’ultimo: ora lo sciame esce solo dal nido.'}`, 8); [523, 659, 784].forEach((f, k) => setTimeout(() => tone(.4, .1, f, f, 'triangle'), k * 120)); } salva();
}
function svegliaCovo(c) {
  c.svegli = true; c.t = COVO.ogni; COVO.guardie.forEach((k, i) => { if (foes.length >= CROWD) return; const a = i * 1.26 + c.x; rise(k, c.x + Math.cos(a) * 5.5, c.z + Math.sin(a) * 5.5); });
  if (view == 'colony') { say(crew.filter(u => Math.hypot(u.x - c.x, u.z - c.z) < 26).length < COVO.pochi ? `Un covo dello sciame! Siete in pochi: ritiratevi e tornate con almeno ${COVO.pochi} soldati.` : 'Un covo dello sciame! Restate qui: la squadra gli spara da sola finché non crolla.', 7); shriek(.8, .8); }
}
/* lo sputo: una palla di acido ad arco verso un soldato; dove cade resta una pozza. Chi si sposta in tempo la evita */
const ARCO = 1.15;
function sputa(c) {
  let u = null, n = 0; for (const q of crew) if (Math.hypot(q.x - c.x, q.z - c.z) < COVO.gittata && Math.random() < 1 / ++n) u = q; if (!u) return; c.bx = u.x; c.bz = u.z; lanciaSputo(c);
}
function lanciaSputo(c) {
  c.volo = 0; c.palla.visible = true; if (terraMia()) grida({ e: 'bava', i: COVI.indexOf(c), x: c.bx, z: c.bz });
  if (!land.hidden) { noise(.35, .16, 300, 900, 1, 'lowpass'); burst(land, { x: c.x, y: 2.4, z: c.z }, { n: 12, c: COL.acid, k: 1.4, sp: 4, up: 6, size: .08, life: .6 }); }
}
function stepSputo(c, dt) {
  if (c.volo < 0) return; c.volo += dt / ARCO; const k = c.volo; if (k < 1) { c.palla.position.set(lerp(c.x, c.bx, k), lerp(2.4, .2, k) + Math.sin(k * Math.PI) * 5, lerp(c.z, c.bz, k)); return; }
  c.volo = -1; c.palla.visible = false; openPool(land, c.bx, c.bz, 2, 5); for (const u of [...crew]) if (Math.hypot(u.x - c.bx, u.z - c.bz) < 1.7) wound(u, 2.5); if (!land.hidden) { noise(.4, .2, 1800, 300, 1, 'lowpass'); burst(land, { x: c.bx, y: .4, z: c.bz }, { n: 26, c: COL.acid, k: 1.2, sp: 5, up: 5, size: .08, life: .8 }); }
}
function stepCovi(dt, t) {
  for (const c of COVI) {
    stepSputo(c, dt); if (!c.vivo) { if (c.crollo > 0 && !land.hidden) { c.crollo = Math.max(0, c.crollo - dt / 1.6); crolla(c); } continue; } if (Q.won) { c.vivo = false; continue; }
    if (!terraMia()) continue; c.quiete += dt; if (c.quiete > 7) c.hp = Math.min(c.vita, c.hp + 6 * dt); if (!land.hidden) c.fauci.scale.setScalar(1 + Math.sin(t * 2.4 + c.x) * .07);
    let d = 1e9; for (const u of crew) d = Math.min(d, Math.hypot(u.x - c.x, u.z - c.z)); if (d > COVO.sveglia) { if (d > COVO.sveglia * 2.5) c.svegli = false; continue; } if (!c.svegli) svegliaCovo(c); if ((c.cd -= dt) < 0) { c.cd = COVO.sputo * (.8 + Math.random() * .4); sputa(c); }
    if ((c.t -= dt) > 0) continue; c.t = COVO.ogni; let n = 0; for (const f of foes) if (Math.hypot(f.x - c.x, f.z - c.z) < 18) n++; if (n < COVO.massimo && foes.length < CROWD) { const a = Math.random() * 6.28; rise(Math.random() < .25 ? 'corrosivo' : 'straziatore', c.x + Math.cos(a) * 4, c.z + Math.sin(a) * 4); }
  }
}
/* una parte dell'ondata parte dai covi; quella dei covi distrutti non parte più. Restituisce ciò che esce dal nido */
function dirotta(l, n) {
  if (n < COVO.da) return l; const q = Math.max(1, Math.round(l.length * COVO.quota)); for (const c of COVI) { const via = l.splice(Math.max(1, l.length - q), q); if (c.vivo) wave(via, c.x, c.z); }
  if (view == 'colony' && COVI.some(c => c.vivo)) tell('covi', 'Una parte dello sciame arriva da un’altra direzione: nella tempesta ci sono dei covi. Cerca i bagliori rossi e distruggili.', 8); return l;
}
const fotoCovi = () => COVI.map(c => [Math.round(c.hp), c.vivo]);
function resetCovi(s) { COVI.forEach((c, i) => { const [hp, vivo] = Array.isArray(s?.[i]) ? s[i] : [c.vita, true]; Object.assign(c, { vivo: !!vivo, hp: vivo ? clamp(+hp || c.vita, 1, c.vita) : 0, svegli: false, t: 0, quiete: 9, crollo: vivo ? 1 : 0, cd: 2, volo: -1 }); c.palla.visible = false; crolla(c); }); }
