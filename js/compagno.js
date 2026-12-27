// L'altra esploratrice nelle caverne: si vede, si rialza, combatte gli stessi ragni. Un telefono solo muove i mostri (la guida), l'altro li copia e gli manda i propri colpi

const AIUTO = { terra: 20, vicino: 2.6, tempo: 2.2, vita: 2 };                   // secondi a terra prima di ripartire, metri e secondi per rialzare l'altra, celle con cui si rialza
const socia = makeHero(), posaA = { p: AL.p, v: AL.v, ground: true, yaw: 0, pitch: 0, down: false, scatto: false, aim: V(0, 0, 0), muzzle: V(0, 0, 0), vy: 0, floor: pose.floor, onLand() { } };
socia.material.color.setRGB(1, .8, .3); socia.A.q.onStep = () => { }; socia.visible = false; cave.add(socia);
const armiA = {}; for (const k in pezziArma) { const o = armiA[k] = pezziArma[k].clone(); o.visible = false; socia.B.braccio1.add(o); }
const nomeA = () => AL.nome || 'Il tuo compagno';

/* ---------- muoverla ---------- */
const tV2 = V(0, 0, 0);
function seguiAltra(dt) {
  const si = insieme(); if (si && !socia.visible) { AL.p.copy(AL.da); socia.A.y = null; socia.A.q.fresh = true; } socia.visible = si && view == 'cave'; if (!si) { AL.q = null; return; }
  if (AL.eta < .5) AL.da.addScaledVector(AL.v, dt); if (AL.p.distanceTo(AL.da) > 5) { AL.p.copy(AL.da); socia.A.y = null; socia.A.q.fresh = true; } else AL.p.lerp(AL.da, damp(14, dt));
  AL.q = mondo > 1 ? null : stanza(AL.p.x, AL.p.z); AL.down = Math.max(0, AL.down - dt); if (!socia.visible) return;
  const cp = Math.cos(AL.pitch), P = posaA; Object.assign(P, { ground: AL.ground, yaw: AL.yaw, pitch: AL.pitch, down: AL.down > 0, scatto: AL.scatto, vy: AL.v.y }); P.aim.set(AL.p.x - Math.sin(AL.yaw) * cp * 24, AL.p.y + 1.5 + Math.sin(AL.pitch) * 24, AL.p.z - Math.cos(AL.yaw) * cp * 24);
  for (const k in armiA) armiA[k].visible = k == AL.arma; animHero(socia, dt, time, P);
}
/* nome e vita sopra la testa. Se è a terra dice che cosa fare */
function mostraAltra() {
  const e = $('socio'), si = socia.visible && !fermo && pagina < 0 && !trans; if (!si) { e.hidden = true; return; } tV2.set(AL.p.x, AL.p.y + (AL.down > 0 ? 1.1 : 2.3), AL.p.z).project(cam); const via = tV2.z > 1 || Math.abs(tV2.x) > 1.05 || Math.abs(tV2.y) > 1.05; e.hidden = via; if (via) return;
  e.style.transform = `translate(${(tV2.x + 1) / 2 * innerWidth}px,${(1 - tV2.y) / 2 * innerHeight}px) translate(-50%,-100%)`; const giu = AL.down > 0; e.classList.toggle('giu', giu); scrivi($('nomeSocio'), giu ? DU.soccorso > 0 ? 'Resta qui' : `${nomeA()} è a terra: vai a dare una mano` : nomeA()); $('vitaSocio').style.width = `${giu ? DU.soccorso / AIUTO.tempo * 100 : clamp(AL.hp / AL.max, 0, 1) * 100}%`;
}

/* ---------- cadere e rialzarsi ---------- */
function aTerra() { say(`Sei a terra. ${nomeA()} può aiutarti venendoti accanto.`, 7); return AIUTO.terra; }
function aiuta(dt) {
  if (H.down > 1.7 && !inPiedi()) { DU.giu = insieme(); H.down = 1.7; }   // nessuno può arrivare: si riparte
  if (view != 'cave' || !insieme() || !(AL.down > 0) || H.down > 0 || AL.p.distanceTo(H.p) > AIUTO.vicino) { DU.soccorso = 0; return; }
  if ((DU.soccorso += dt) < AIUTO.tempo) return; DU.soccorso = 0; AL.down = 0; grida({ e: 'rialza' }); [523, 659, 880].forEach((f, k) => setTimeout(() => tone(.25, .1, f, f, 'triangle'), k * 90));
}
function rialzata() { if (!(H.down > 0)) return; H.down = 0; H.hp = Math.min(massimo(), AIUTO.vita); H.hurt = 2; veil = 0; tanks(); say(`${nomeA()} ti ha rimesso in piedi.`, 3); [523, 659, 880].forEach((f, k) => setTimeout(() => tone(.25, .1, f, f, 'triangle'), k * 90)); }

/* ---------- i suoi colpi: si vedono, ma il danno arriva per messaggio ---------- */
const colpiA = Array.from({ length: 14 }, () => { const o = add(cave, boltG, M.bolt); o.castShadow = o.visible = false; return { o, v: V(0, 0, 0), t: 0, peso: 0 }; });
function sparoAltra({ a, c, p, v }) {
  const w = Object.hasOwn(ARMI, a) && ARMI[a]; if (view != 'cave' || !w || !numeri3(p) || !numeri3(v)) return; socia.A.hold = 1.3; socia.A.rec = 1;
  for (let i = 0; i < Math.min(w.colpi, 5); i++) {
    const b = colpiA.find(q => !q.o.visible); if (!b) break; b.o.geometry = w.peso ? granG : boltG; b.o.material = c ? M.hot : tinte[a]; b.o.scale.set(1, 1, w.colpi > 1 ? .5 : 1); b.o.position.set(...p); b.v.set(...v).multiplyScalar(w.vel); if (i) { b.v.x += (Math.random() - .5) * w.largo * w.vel * 2; b.v.y += (Math.random() - .5) * w.largo * w.vel; b.v.z += (Math.random() - .5) * w.largo * w.vel * 2; }
    b.t = w.vita; b.peso = w.peso || 0; b.o.lookAt(tV2.copy(b.o.position).add(b.v)); b.o.visible = true;
  }
  const f = clamp(1 - AL.p.distanceTo(H.p) / 40, .05, 1) * .5; tone(.14, .14 * f, c ? 520 : 1200, 90, 'square'); noise(.12, .3 * f, 2400, 300); puffAt(cave, p[0], p[1], p[2], { c: c ? COL.coral : w.tinta, size: .7, grow: 1.5, life: .09, o: .9, vy: 0, add: true });
}
function stepColpiA(dt) {
  for (const b of colpiA) if (b.o.visible) {
    const p = b.o.position; b.t -= dt; b.v.y -= b.peso * dt; p.addScaledVector(b.v, dt); const q = stanza(p.x, p.z); let fine = b.t < 0 || p.y < standH(p.x, p.z, p.y + .5) || !(q?.aria(p.x, p.y, p.z) || p.y < roof(p.x, p.z) && Math.abs(p.x) < cR(p.z));
    if (!fine) for (const r of bugs) if (r.m.visible && r.st != 'agguato' && mid(r, tV2).distanceTo(p) < girth(r) + .2) { fine = true; break; }
    if (fine) { b.o.visible = false; burst(cave, p, { n: 5, c: 0xffd45e, k: 2, sp: 3, up: 2, size: .04, life: .3 }); }
  }
}

/* ---------- i ragni ---------- */
const nuovoId = () => DU.conta += 2, lato = b => b.q ? q => q == b.q : (q, z) => !q && bank(z) == bank(b.z);
function muoviRagno(b, dt, t) {
  if (!DU.on) return stepBug(b, dt, t); if (!DU.guida) return copiaRagno(b, dt, t);
  DU.chi = b; scambia(altraPreda(b, lato(b))); stepBug(b, dt, t); scambia(false);
}
/* sul telefono che copia: va dove dice la guida, con il corpo e le zampe mossi qui */
function copiaRagno(b, dt, t) {
  const r = b.r; if (!r) { animSpider(b, dt, t); return; } r.x += r.vx * dt; r.z += r.vz * dt; const k = damp(11, dt), lontano = Math.hypot(r.x - b.x, r.z - b.z) > 5; if (lontano) { b.x = r.x; b.y = r.y; b.z = r.z; replant(b); }
  b.x += (r.x - b.x) * k; b.z += (r.z - b.z) * k; b.yaw = wrap(b.yaw + wrap(r.yaw - b.yaw) * k); b.roll += (r.roll - b.roll) * k; b.vx = r.vx; b.vz = r.vz; b.surf = b.st == 'soffitto' ? roofH : walkS; b.y = b.air || b.st == 'soffitto' ? b.y + (r.y - b.y) * k : floorH(b.x, b.z);
  if (b.q?.grande) b.m.visible = b.q == H.q; else b.m.visible = b.st != 'agguato'; const lei = inPiedi() && Math.hypot(AL.p.x - b.x, AL.p.z - b.z) < Math.hypot(H.p.x - b.x, H.p.z - b.z) ? AL.p : H.p; b.look = b.st == 'terra' || b.st == 'agguato' ? null : b.eye.set(lei.x, lei.y + 1.3, lei.z);
  if (b.s.corazza) { b.sciolto = Math.max(0, (b.sciolto || 0) - dt); b.u.uPulse.value = b.sciolto > 0 ? 2.2 + Math.sin(t * 9) * .6 : 1; b.u.uCrack.value.set(b.sciolto > 0 ? 0xff5a20 : b.s.colori.crepe); b.rage = 1; }
  if (!b.air && b.st != 'soffitto' && !H.down) push(H.p, b.x, b.z, b.S * .6 + .3, .3); animSpider(b, dt, t);
}
/* un colpo dato qui a un ragno mosso dall'altro telefono */
function colpoLontano(b, n, dx, dz) { flinch(b, dx, dz, b.s.leggero ? 2 : 1); if (b.id) DU.colpi.push([b.id, tondo(Math.min(n, 9999)), tondo(dx), tondo(dz)]); }

/* ---------- la fotografia delle caverne che la guida manda ---------- */
const dorme = b => (b.st == 'terra' || b.st == 'agguato' || b.st == 'soffitto') && !b.air;
const riga = b => [b.id ??= nuovoId(), b.kind, tondo(b.x), tondo(b.y), tondo(b.z), tondo(b.yaw), tondo(b.roll), tondo(b.vx), tondo(b.vz), b.st, b.act, tondo(b.at), tondo(b.hp), +b.air, tondo(b.hx), tondo(b.hz), b.mother ? b.mother == queen ? -1 : b.mother.id || 0 : 0, +!!b.scorta, tondo(b.sciolto || 0)];
function fotoGrotta(tutto) {
  const l = [], r = []; for (const b of bugs) { b.id ??= nuovoId(); l.push(b.id); if (tutto || !dorme(b) || b.detto != b.st) { r.push(riga(b)); b.detto = b.st; } }   // chi dorme si manda solo quando cambia
  const q = queen && !Q.won && queen.st != 'morte' ? queen : null;
  return { m: mondo, l, r, s: marks.filter(m => m.o.visible).map(m => [tondo(m.x), tondo(m.z), tondo(m.r), tondo(m.life), tondo(m.t), m.o.material.uniforms.c.value.getHex(), tondo(m.x2), tondo(m.z2)]), q: q && [q.st, q.act, tondo(q.at), Math.min(q.dur, 99), Math.min(q.lead, 99), tondo(q.x), tondo(q.y), tondo(q.z), tondo(q.yaw), tondo(q.roll), tondo(q.vx), tondo(q.vz), q.phase, tondo(q.hp), +q.air, +(q.lid > .5), tondo(q.tz), tondo(q.reach), +Q.on, tondo(q.brood)] };
}
const STATI = new Set(['terra', 'agguato', 'soffitto', 'caduta', 'caccia', 'balzo', 'nascita', 'arrivo', 'mira', 'volo', 'stordito']);
function leggiGrotta(g) {
  if (!g || g.m != mondo || !Array.isArray(g.l) || !Array.isArray(g.r)) return; const vivi = new Set(g.l);
  for (const r of g.r) {
    if (!Array.isArray(r) || r.length < 19 || !Object.hasOwn(SPECIE, r[1]) || r[1] == 'matriarca' || !STATI.has(r[9]) || ![0, 2, 3, 4, 5, 6, 7, 8, 11, 12, 14, 15].every(i => Number.isFinite(r[i]))) continue; const [id, kind, x, y, z, yaw, roll, vx, vz, st, a, at, hp, aria, hx, hz, madre, scorta, sciolto] = r;
    let b = bugs.find(q => q.id == id); if (!b) { if (bugs.length > 60) continue; b = hatch(kind, x, y, z, yaw, st); Object.assign(b, { id, roll, filo: 0 }); if (st == 'agguato') b.m.visible = false; if (b.s.corazza) { PN.capo = b; b.salto = 3; b.onda = Math.ceil(hp / b.s.vita * 3); } replant(b); }
    if (b.st != st && st == 'caccia' && b.st == 'terra' && b.s.avviso && !met.has(kind)) { met.add(kind); say(b.s.avviso, 6); }
    Object.assign(b, { st, air: !!aria, hp, hx, hz, scorta: !!scorta, sciolto, mother: madre == -1 ? queen : madre ? bugs.find(q => q.id == madre) || b.mother : undefined, rage: st == 'terra' ? 0 : 1 }); b.r = { x, y, z, yaw, roll, vx, vz };
    if (b.act != a) { if (a in ACTS || a == 'carica' || a == '') { act(b, a, 0, a in ACTS ? undefined : 9); b.at = at; if (a == 'urlo') shriek(.6 * near01(b), 1 / Math.sqrt(b.S)); else if (a == 'colpo') noise(.35, .22 * near01(b), 900, 2600, 4); } } else if (a && Math.abs(b.at - at) > .25) b.at = at;
  }
  for (let i = bugs.length; i--;) if (!vivi.has(bugs[i].id)) { const b = bugs[i]; if (b == PN.capo) PN.capo = null; releaseSpider(b); bugs.splice(i, 1); }
  /* i segni a terra */
  const s = Array.isArray(g.s) ? g.s.filter(m => Array.isArray(m) && m.length == 8 && m.every(Number.isFinite)) : []; marks.forEach((m, i) => { const r = s[i]; if (!r) { m.o.visible = false; return; } const [x, z, raggio, life, t, c, x2, z2] = r, nuovo = !m.o.visible || m.x != x || m.z != z || m.x2 != x2 || m.z2 != z2 || m.r != raggio; Object.assign(m, { x, z, r: raggio, life, t, x2, z2 }); m.o.material.uniforms.c.value.setHex(c); m.o.visible = true; if (nuovo) layMark(m); });
  const q = g.q; if (!queen || !Array.isArray(q) || q.length < 20 || queen.st == 'morte' || ![2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 19].every(i => Number.isFinite(q[i]))) return; const [st, a, at, dur, lead, x, y, z, yaw, roll, vx, vz, fase, hp, aria, lid, tz, reach, on, brood] = q;
  if (on && !Q.on) startFight(); Q.on = !!on; while (queen.phase < clamp(fase, 1, 3)) { queen.phase++; cracks(); } if (queen.act != a) { act(queen, a, lead, dur); queen.at = at; if (a == 'grido') shriek(1.2, .42); } else if (Math.abs(queen.at - at) > .25) queen.at = at;
  Object.assign(queen, { st, hp, air: !!aria, tz, reach, brood, r: { x, y, z, yaw, roll, vx, vz, lid } });
}
/* la Matriarca su chi copia: restituisce quanto è aperto l'occhio */
function seguiRegina(q, dt) {
  const r = q.r; q.t += dt; if (!r) return 0; r.x += r.vx * dt; r.z += r.vz * dt; if (Math.hypot(r.x - q.x, r.z - q.z) > 9) { q.x = r.x; q.y = r.y; q.z = r.z; replant(q); } const k = damp(11, dt); q.x += (r.x - q.x) * k; q.z += (r.z - q.z) * k; q.y += (r.y - q.y) * k; q.yaw = wrap(q.yaw + wrap(r.yaw - q.yaw) * k); q.roll += (r.roll - q.roll) * k; if (Math.abs(q.roll) < .02) q.roll = 0; q.vx = r.vx; q.vz = r.vz; q.surf = q.roll > 1.5 ? roofH : floorH;
  q.eye.set(H.p.x, H.p.y + 1.3, H.p.z); q.look = q.act == 'stordita' ? null : q.eye; return r.lid;
}

/* ---------- chi fa da guida ----------
   Le caverne le muove chi c'è. Se chi le muoveva è salito, o la sua rete è caduta, le prende chi è rimasto, dal punto in cui le vedeva */
function turni() { if (view == 'cave' && !DU.guida && !(AL.qui && AL.sotto)) { DU.guida = true; DU.giro++; for (const b of bugs) { b.r = null; b.t = 0; if (b.st == 'nascita' && !b.air) b.st = 'caccia'; } if (queen) { queen.r = null; if (Q.on) { Q.busy = false; Q.wait = .8; if (!queen.air && queen.st != 'soffitto' && queen.st != 'attesa') { queen.st = 'caccia'; queen.act = ''; } else if (queen.st == 'volo' || queen.st == 'soffitto') precipita(queen, false); } } } }

/* ---------- quello che succede di là ---------- */
const FATTI = {
  sparo: sparoAltra, rialza: rialzata,
  colpo({ n, x, z, i }) { if (view != 'cave' || !Number.isFinite(n)) return; if (i) { const b = bugs.find(q => q.id == i); if (b && Math.hypot(b.x - H.p.x, b.z - H.p.z) > b.S * 2.4 + 3) { DU.colto = false; return; } } DU.colto = hurt(n, Number.isFinite(x) ? x : undefined, Number.isFinite(z) ? z : undefined); },   // se qui si è già lontani, il colpo è andato a vuoto
  gelo({ n }) { if (DU.colto && view == 'cave' && mondo > 1 && Number.isFinite(n)) gela(n); },
  morto({ i }) { const b = bugs.find(q => q.id == i); if (b && view == 'cave') soccombe(b); },
  preda({ k }) { if (Object.hasOwn(SPECIE, k)) { stats.kills++; premiale({ s: SPECIE[k] }, 2); } },
  lento({ i, k, s }) { const b = bugs.find(q => q.id == i); if (b && k > 0 && k < 1 && s > 0) rallenta(b, k, Math.min(s, 9)); },
  regina({ n, p, x, z }) { if (DU.guida && n > 0 && Object.hasOwn(PASSA, p)) woundQueen(Math.min(n, 999), p, x, z); },
  fase() { if (queen && view == 'cave' && queen.phase < 3) nuovaFase(queen); },
  fine() { if (Q.won) return; if (queen && view == 'cave' && mondo == 1) dieQueen(); else mortaLontano(); },
  onda2({ x, z }) { if (view == 'cave') ripple(x, z); },
  sputo({ p, v, x, z }) { const b = spits.find(q => !q.o.visible); if (view != 'cave' || !b || !numeri3(p) || !numeri3(v)) return; b.o.position.set(...p); b.v.set(...v); b.x = x; b.z = z; b.t = MOSSE.sputo.volo; b.o.visible = true; noise(.22, .4, 420, 1300, 3); },
  rete({ p, v, l }) { const r = reti.find(q => !q.o.visible); if (view != 'cave' || !r || !numeri3(p) || !numeri3(v)) return; r.o.position.set(...p); r.v.set(...v); r.t = 2.2; r.lento = l; r.o.visible = true; },
  spento({ i }) { const f = FUOCHI[i]; if (!f) return; PN.fuochi[i] = false; f.pausa = COLPI.spento; if (view == 'cave') say('Il ghiaccio si è sciolto: spara adesso!', 4); },
  fuoco({ i }) { if (FUOCHI[i] && !PN.fuochi[i]) accendi(i, true); }, faro({ i }) { if (FARI[i] && !(PN.fari[i] >= 1)) { PN.fari[i] = 1; faro(i); } },
  mondo({ m }) { if (m == mondo || m != 1 && m != 2 || m == 2 && !Q.won && !DU.on) return; if (H.down > 0) { H.down = 0; H.hp = Math.max(1, H.hp); } attraversa(true); if (view == 'cave') say(`${nomeA()} ha attraversato il portale: ci siete tutti e due.`, 5); },
  finale({ k }) { if (Object.hasOwn(FINI, k) && PN.finita != k) { PN.vinto = true; decidi(k, true); } },
  punti({ n }) { if (n > 0 && n < 500) guadagna(n, true); }, energia() { if (H.down > 0) return rialzata(); heal(2); say(`Dalla colonia ${nomeA()} ti manda energia.`, 4); tone(.5, .12, 520, 1040, 'sine'); burst(cave, H.p, { n: 16, c: COL.ice, k: 3, sp: 2, up: 5, size: .06, life: .8 }); },
};
/* la Matriarca è morta mentre qui si guardava la colonia */
function mortaLontano() { Q.won = true; Q.on = false; if (queen) { releaseSpider(queen); queen = null; } sweep(); H.open = Math.max(H.open, .01); say(`${nomeA()} ha battuto la Matriarca. Lo sciame si spegne.`, 8); trillo(); }
