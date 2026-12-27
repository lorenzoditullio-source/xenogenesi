// Le stanze laterali della grotta: imbocchi, oggetti da trovare, rampino. Misure e contenuto sono in cima a cave.js, in STANZE

const posto = (q, u, d = 0) => [q.s * (q.x0 + u), q.z0 + d];
{
  const pietra = mat(0xffffff, { vertexColors: true, side: 2, kind: 'rock' }), pale = mat(0x3f7a76, { kind: 'rock' }), carne = mat(0x5a3a3a, { kind: 'flesh', rim: 0xff4020 }), gelo = mat(0x4fb8d8, { emissive: 0x2a90c0, emissiveIntensity: .9, roughness: .15, flatShading: true }), veleno = mat(0x9ad01c, { emissive: COL.acid, emissiveIntensity: .7, roughness: .4 });
  const TINTE = [[0x4a3038, 0x6a2e34], [0x2c4a60, 0x4a6a80], [0x35502a, 0x2f5450], [0x2a5048, 0x4a3a5c], [0x33415a, 0x54506a]], punta = loft([[0, -.5, 0, 1], [.05, -.3, .02, .62], [-.03, 0, .04, .34], [.03, .3, -.02, .14], [0, .5, 0, .01]], 14, 9);
  const puntaL = loft([[0, -.5, 0, 1], [-.03, 0, .04, .4], [0, .5, 0, .01]], 5, 6);
  let seme = 11; const r = () => (seme = seme * 16807 % 2147483647) / 2147483647; r();
  STANZE.forEach((q, n) => {
    const primo = cave.children.length;
    /* guscio: anelli lungo la galleria, l'ultimo la chiude */
    const A = q.grande ? coarse ? 56 : 90 : coarse ? 40 : 60, N = Math.round(q.L / (coarse ? .8 : .5)), P = [], C = [], I = [], a1 = new T.Color(TINTE[n][0]), a2 = new T.Color(TINTE[n][1]), t = new T.Color();
    for (let j = 0; j <= N + 1; j++) for (let i = 0; i <= A; i++) {
      const u = Math.min(j / N, 1) * q.L, a = (i % A) / A * TAU, d = j > N ? 0 : Math.cos(a) * q.w(u), y = j > N ? q.base + q.sale + 1.5 : Math.sin(a) > 0 ? q.roof(u, d) : q.floor(u, d); P.push(q.s * (q.x0 + u), y, q.z0 + d);
      t.copy(a1).lerp(a2, smooth(nz(u * .05, y * .05, d * .05 + n * .2), .4, .62)); C.push(t.r, t.g, t.b); if (i < A && j <= N) { const k = j * (A + 1) + i; I.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); add(cave, g, pietra).castShadow = false;
    /* bordo dell'imbocco e massi che coprono il taglio nella parete */
    const orlo = [], massi = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, d = Math.cos(a) * 2.7; orlo.push([q.s * (q.x0 + .15 + Math.sin(a * 3) * .12), Math.sin(a) > 0 ? q.roof(0, d * .96) + .1 : q.base + Math.abs(Math.cos(a)) ** 4 * 1.1 - .15, q.z0 + d, .42 + .12 * Math.sin(a * 5 + n)]); } add(cave, loft(orlo, 64, 9), n ? pale : carne);
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, d = Math.cos(a) * 4, y = q.base + 1.8 + Math.sin(a) * 3.3, c = cR(q.z0 + d), k = clamp((y - 3) / (c * .72), 0, .95), x = c * Math.sqrt(1 - k * k); massi.push([q.s * (x + .1), y, q.z0 + d, .75 + r() * .4, .8 + r() * .4, r() * 3, r() * 6]); } q.massi = scatter(cave, G.ball(1, 2), pale, massi);
    /* arredo: ogni stanza ha il suo */
    const denti = [], luci = [], uova = []; for (let i = 0; i < (q.grande ? 120 : 34); i++) { const u = 3.5 + r() * (q.L - 7), d = (r() * 2 - 1) * q.w(u) * .8, h = .5 + r() * r() * 2.2, [x, z] = posto(q, u, d); denti.push([x, q.roof(u, d) - h * .3, z, .2 + h * .13, h, Math.PI, r() * 6]); }
    if (!q.grande) for (let i = 0; i < 30; i++) { const u = (n == 2 ? 1 : 3) + r() * (q.L - 5), v = r() < .5 ? -1 : 1, d = v * q.w(u) * (.84 + r() * .1), h = .35 + r() * r() * 1.6, [x, z] = posto(q, u, d); (n ? luci : uova).push([x, q.floor(u, d) + h * .3, z, n == 1 ? .12 + h * .14 : .3 + h * .25, h, v * (.2 + r() * .4), 0]); }
    scatter(cave, q.grande ? puntaL : punta, pale, denti).castShadow = !q.grande; if (q.grande); else if (n == 1) scatter(cave, G.cone(1, 1, 5), gelo, luci); else if (n == 2) scatter(cave, G.ball(1, 2), veleno, luci); else scatter(cave, G.ball(1), mat(0x5c1c1e, { kind: 'flesh', rim: 0xff4020, emissive: 0xff3a14, emissiveIntensity: .12 }), uova);
    if (n == 2) { const [x, z] = posto(q, 9.5); add(cave, new T.PlaneGeometry(17, 13, 30, 20), acid.material, x, -1.02, z, -Math.PI / 2).castShadow = false; }
    /* piedistallo e oggetto */
    const u = q.L - 6, [x, z] = posto(q, u), y0 = q.floor(u, 0), top = q.grande ? y0 + 1.1 : q.base + q.sale + [.9, 3.3, .9][n], h = top - y0 + .4; plats.push({ x, z, top, r: 1.35 }); add(cave, loft([[0, -h, 0, 1.7], [0, -h * .5, 0, 1.15], [0, -.25, 0, 1.3], [0, -.02, 0, 1.3], [0, 0, 0, .01]], 20, 12), n ? pale : M.flesh, x, top, z); add(cave, G.tor(1.15, .07, 5, 24), M.cobalt, x, top, z, Math.PI / 2);
    const o = new T.Group(); o.position.set(x, top + 1.3, z); cave.add(o); add(o, G.tor(.8, .04, 5, 28), n == 2 ? M.acid : M.ice);
    if (n == 0) { add(o, G.cone(.2, .55, 6), M.bone, 0, .2, 0); add(o, G.cyl(.09, .09, .5, 8), M.cobalt, 0, -.25, 0); for (let i = 0; i < 3; i++) add(o, G.tor(.24, .045, 6, 10, 2), M.ice, 0, .1, 0, 0, i * 2.1, 0); }
    else if (n == 1) { add(o, G.cap(.27, .34), M.cobalt); add(o, G.ball(.2, 2), M.acid, 0, .12, .17); }
    else if (n == 3) for (let i = 0; i < 7; i++) add(o, G.ball(.16 + i % 3 * .05, 2), i % 2 ? M.acid : M.ice, Math.sin(i * 2.4) * .3, Math.cos(i * 1.7) * .26, Math.cos(i * 2.4) * .3);
    else if (n == 4) for (const s of [-1, 1]) { add(o, G.box(.2, .5, .24), M.cobalt, s * .2, .08, 0); add(o, G.box(.2, .14, .44), M.bone, s * .2, -.24, -.08); add(o, G.box(.22, .05, .3), M.ice, s * .2, -.34, -.05); }
    else for (let i = 0; i < 3; i++) add(o, G.box(.2, .42, .2), M.ice, Math.sin(i * 2.1) * .28, 0, Math.cos(i * 2.1) * .28);
    q.dono = { x, y: top, z, g: o };
    if (q.membrana) { q.pelle = add(cave, new T.SphereGeometry(1, 24, 9, 0, 7, 0, 1.57), mat(0x8a1f18, { side: 2, kind: 'flesh', rim: 0xff4020, emissive: COL.coral, emissiveIntensity: .3 }), q.s * (q.x0 + .6), q.base + 1.6, q.z0, 0, 0, q.s * Math.PI / 2); }
    q.pezzi = cave.children.slice(primo).filter(o => o != q.dono.g && o != q.pelle);
  });
}

/* ---------- anelli per il rampino ----------
   q: la stanza in cui stanno, null nella grotta    fuori: si raggiunge anche dalla grotta    ax, ay, az: dove si arriva, oppure niente e si prosegue di slancio */
const ANELLI = [{ x: 0, y: 5.6, z: -24.5, q: null }, { x: 0, y: 5.6, z: -31.5, q: null }];
{
  const g = STANZE[1], [x1, z1] = posto(g, 2.4), [ax, az] = posto(g, 3.2), d = g.dono; ANELLI.push({ x: x1, y: g.base + 2.75, z: z1, q: g, fuori: true, ax, ay: g.base + .3, az }, { x: d.x, y: d.y + 3, z: d.z, q: g, ax: d.x - g.s * .5, ay: d.y + .3, az: d.z });
  for (const a of ANELLI) { a.g = new T.Group(); a.g.position.set(a.x, a.y, a.z); cave.add(a.g); a.o = add(a.g, G.tor(.42, .08, 8, 26), M.ice); a.o.castShadow = false; const h = Math.max(.3, roofH(a.x, a.z) - a.y); add(a.g, loft([[0, .42, 0, .07], [.1, h * .5 + .2, .05, .05], [0, h + .5, 0, .16]], 12, 6), mat(0x3a2a30, { kind: 'rock' })); }
}
const RAGGIO = 19, VOLO = 19, fune = add(cave, G.cyl(.04, .04, 1, 5).rotateX(Math.PI / 2), M.bolt); fune.visible = fune.castShadow = false;
const tiro = { a: null, k: 0, T: 0, x: 0, y: 0, z: 0, ex: 0, ey: 0, ez: 0 }, sA = V(0, 0, 0), sB = V(0, 0, 0); let riposo = 0;
/* l'anello più vicino al centro dello sguardo, se è a tiro */
function cercaGancio() {
  H.gancio = null; if (!H.rampino || H.tiro || H.down > 0 || riposo > 0) return; let best = coarse ? .75 : .5; cam.getWorldDirection(sA);
  for (const a of ANELLI) { if ((a.mondo || 1) != mondo || !a.mondo && !H.corrente || a.q != H.q && !(a.fuori && !H.q)) continue; const d = Math.hypot(a.x - H.p.x, a.y - H.p.y - 1.2, a.z - H.p.z); if (d < 2.6 || d > RAGGIO) continue; const g = sB.set(a.x, a.y, a.z).sub(cam.position).normalize().angleTo(sA); if (g < best) { best = g; H.gancio = a; } }
}
function lancia() {
  if (!H.rampino || H.tiro || H.down > 0) return; const a = H.gancio; if (!a) { if (view != 'cave') return; if (mondo == 1 && !H.corrente) say('Gli anelli sono spenti: la corrente arriva dal Nucleo della colonia, al livello 2.', 5); else tell('gancio', 'Il rampino si aggancia agli anelli azzurri: guardane uno da vicino.'); return; }
  const ex = a.ax ?? a.x, ey = a.ay ?? a.y - 2.1, ez = a.az ?? a.z; Object.assign(tiro, { a, k: 0, x: H.p.x, y: H.p.y, z: H.p.z, ex, ey, ez }); tiro.T = Math.max(.28, Math.hypot(ex - H.p.x, ey - H.p.y, ez - H.p.z) / VOLO); H.tiro = true; H.ground = false; hero.A.hold = tiro.T + .2; tone(.18, .18, 420, 1500, 'square'); noise(.2, .3, 3200, 900, 2);
}
/* prima si sale, poi si avanza: così si scavalca il bordo */
function stepTiro(dt) {
  if (!dt) return;
  const q = tiro, k = q.k = Math.min(1, q.k + dt / q.T), h = k ** 1.7, x = lerp(q.x, q.ex, h), y = lerp(q.y, q.ey, 1 - (1 - k) ** 2.2), z = lerp(q.z, q.ez, h); H.v.set((x - H.p.x) / dt, clamp((y - H.p.y) / dt, -9, 9), (z - H.p.z) / dt); H.p.set(x, y, z);
  if (k < 1 && !H.down) return; H.tiro = false; riposo = .15; const l = Math.hypot(q.ex - q.x, q.ez - q.z) || 1, v = q.a.ax === undefined ? 7.5 : 1.5; H.v.set((q.ex - q.x) / l * v, q.a.ax === undefined ? 4 : 0, (q.ez - q.z) / l * v); H.air = .2;
}
/* mentre si cammina: vero se le pareti da rispettare sono quelle di una stanza o del suo imbocco. da: la stanza in cui si era */
function nellaStanza(da) {
  if (mondo > 1) return false; const p = H.p; for (const q of STANZE) {
    const u = p.x * q.s - q.x0, d = p.z - q.z0;
    if (da == q && u > 0) { if (u > q.L - 3) p.x = q.s * (q.x0 + q.L - 3); const l = q.w(Math.min(u, q.L - 3)) * .78; p.z = q.z0 + clamp(d, -l, l); return true; }
    if (p.x * q.s > cR(p.z) * .76 && Math.abs(d) < 2.4 && q.porta >= .6 && p.y > q.base - .5 && p.y < q.base + 2.4) { p.z = q.z0 + clamp(d, -2, 2); return true; }
  }
  return false;
}
/* punto libero da roccia, con un po' di margine per la telecamera */
function vuoto(x, y, z) {
  if (Math.abs(x) < cR(z) * .86 && y > Math.max(floor0(x, z), -.85) + .15 && y < Math.min(roof(x, z) - .6, roof0(x, z) - .35) && z < 12.9) return true; if (y < -.85) return false;
  for (const q of STANZE) { if (q.aria(x, y, z, .7)) return true; const u = x * q.s - q.x0; if (u > -1.5 && u <= .8 && Math.abs(z - q.z0) < 2.3 && y > q.base + .2 && y < q.base + q.alta * .92 && y < roof0(x, z) - .3) return true; }
  return false;
}
/* negli spazi stretti la telecamera si avvicina finché vede libero */
function camStanza(base, dip, dt) {
  const ox = eye.x, oy = eye.y + 2.05, oz = eye.z; let k = 1; for (let i = 1; i <= 16; i++) if (!vuoto(ox + cV.x * i / 16, oy + cV.y * i / 16, oz + cV.z * i / 16)) { k = (i - 1) / 16; break; }
  eye.corto = k < eye.corto ? k : eye.corto + (k - eye.corto) * damp(5, dt); cV.multiplyScalar(eye.corto); cam.position.set(ox + cV.x, oy + cV.y + (calm ? 0 : dip * eye.corto * .5), oz + cV.z);
  cam.rotation.set(H.pitch, H.yaw, eye.roll, 'YXZ'); cam.fov = base + eye.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
eye.corto = 1;

/* ---------- oggetti, membrana, abitanti ---------- */
const DONI = [
  () => { H.rampino = true; incassa(DOTE); say(`Hai il rampino, la lega dei Primi e ${DOTE} cristalli. Gli anelli del rampino sono spenti: porta la lega al Nucleo della colonia.`, 9); },
  () => { H.strappata = true; say('Una tuta contro l’acido, ma è strappata: può ricucirla un’infermeria della colonia. Con lei c’è un cristallo gelido, per il Pilone.', 9); },
  () => { H.celle = 3; H.hp = massimo(); tanks(); say('Tre celle di energia in più: ora puoi reggere la Matriarca. Hai anche il veleno del lago: la colonia può costruire il Mortaio.', 9); },
  () => { H.spore = true; say('Spore vive: quando nessuno ti colpisce per un po’, l’energia torna da sola. Le fibre servono alla Caserma, per il livello 3.', 9); },
  () => { H.stivali = true; say('Stivali dei Primi: premi Salta una seconda volta mentre sei in aria. Il sigillo serve al Nucleo, per il livello 3.', 9); },
];
const pelleHero = hero.material.u.uRim.value.clone(), veste = () => hero.material.u.uRim.value.copy(pelleHero).lerp(tintaTuta, H.tuta ? .75 : 0), tintaTuta = new T.Color(COL.acid);
const preso = n => [H.rampino, H.tuta || H.strappata, H.celle > 0, H.spore, H.stivali][n], spentoM = mat(0x24383c, { roughness: .5 });
function popola(q) { q.piena = true; for (const [k, u, d, st] of q.tana) { const [x, z] = posto(q, u, d), b = hatch(k, x, 0, z, q.s * Math.PI / 2, st); if (st == 'soffitto') hang(b); else { b.y = floorH(x, z); replant(b); } } }
function mostraStanze() { for (const a of ANELLI) if (!a.mondo) a.o.material = H.corrente ? M.ice : spentoM; for (const q of STANZE) { q.dono.g.visible = !preso(q.n); if (q.pelle) { const k = 1 - q.porta; q.pelle.visible = k > .02; q.pelle.scale.set(2.65 * k, .5 * (.4 + .6 * k), 2.65 * k); } } }
function resetStanze() { for (const q of STANZE) { q.aperta = q.porta = q.membrana ? 0 : 1; q.piena = false; } riposo = 0; fune.visible = false; veste(); mostraStanze(); }
resetStanze();
function stepStanze(dt, t) {
  for (const q of STANZE) { const via = mondo > 1 || H.p.z < DOOR - 4 || q.grande && Math.abs(H.p.z - q.z0) > 42; if (via != !!q.via) { q.via = via; for (const o of q.pezzi) o.visible = !via; } if (q.arredo) q.arredo.visible = H.q == q || !via && q.porta > 0 && Math.hypot(H.p.x - q.s * q.x0, H.p.z - q.z0) < 17; }   // da lontano non si vedono
  riposo -= dt; cercaGancio(); for (const a of ANELLI) { const k = a == H.gancio; a.o.rotation.y = a.mondo || H.corrente ? t * (k ? 4 : .8) : 0; a.o.scale.setScalar(k ? 1.35 + .12 * Math.sin(t * 9) : 1); }
  fune.visible = H.tiro; if (H.tiro) { const a = tiro.a; sA.copy(pose.muzzle); if (sA.distanceToSquared(H.p) > 9) sA.set(H.p.x, H.p.y + 1.4, H.p.z); sB.set(a.x, a.y, a.z); fune.position.copy(sA).lerp(sB, .5); fune.lookAt(sB); fune.scale.set(1, 1, sA.distanceTo(sB)); }
  if (mondo > 1) return;
  for (const q of STANZE) {
    if (q.pelle && q.aperta && q.porta < 1) { q.porta = Math.min(1, q.porta + dt * 1.4); mostraStanze(); }
    if ((q == H.q || insieme() && q == AL.q) && !q.piena && grottaMia()) popola(q); const o = q.dono; if (!o.g.visible) continue; o.g.rotation.y = t * .9; o.g.position.y = o.y + 1.3 + Math.sin(t * 2 + q.n) * .1;
    if (Math.hypot(H.p.x - o.x, H.p.z - o.z) < 1.5 && Math.abs(H.p.y - o.y) < 1.2) { burst(cave, o.g.position, { n: 26, c: q.n == 1 ? COL.acid : COL.ice, k: 3, sp: 4, up: 4, size: .08, life: .9, g: 6 }); [523, 784, 1047].forEach((f, i) => setTimeout(() => tone(.7, .14, f, f, 'sine'), i * 130)); DONI[q.n](); mostraStanze(); salva(); }
  }
  if (sayT <= 0 && !H.q && Math.abs(H.p.z - STANZE[3].z0) < 5 && H.p.x > 4) tell('foresta', 'Da questa apertura arriva aria calda. Dietro c’è una caverna enorme.'); if (sayT <= 0 && !H.q && H.caldo && !STANZE[4].aperta && Math.abs(H.p.z - STANZE[4].z0) < 5 && H.p.x < -4) tell('necropoli', 'Questa membrana ora può bruciare.');
  if (sayT <= 0 && H.gancio && !H.gancio.mondo) tell('anello', coarse ? 'Tieni l’anello azzurro davanti a te e tocca Rampino.' : 'Tieni l’anello azzurro davanti a te e premi E o il tasto destro.');
  if (H.caldo && !H.rampino && !H.dark && Math.hypot(H.p.x - STANZE[0].s * STANZE[0].x0, H.p.z - STANZE[0].z0) < 9 && sayT <= 0) tell('cripta', 'La membrana su questa parete ora può bruciare: sparale.');
  if (H.tuta && H.p.y < LAGO && Math.random() < dt * (Math.hypot(H.v.x, H.v.z) > 1 ? 16 : 4)) puffAt(cave, H.p.x + Math.random() - .5, -.9, H.p.z + Math.random() - .5, { c: 0xb8dc50, size: .5, grow: 2.4, life: .7, o: .3, vy: .9 });
}
