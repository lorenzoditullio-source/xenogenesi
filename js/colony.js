// In superficie: terreno, edifici, truppe, ondate dello sciame

/* ---------- il deserto ---------- */
const land = new T.Scene(); land.background = new T.Color(0x6a444a); land.fog = new T.Fog(0x6a444a, 50, 125); land.environment = envMap(0x7a6a78, 0x2b1a20, [[0xffb070, 14, -14, 9, 6, 3]]); land.dustC = 0xb08070;
const CAMPO = 60;                                                                                 // metri dal centro in cui si cammina, si costruisce e si sposta la vista
const vene = [[13, 11], [-17, -9], [-40, 12], [41, 26]];                                          // i cristalli
/* rocce che sbarrano il passo: x, z, raggio. Il corridoio fra il nido e la base resta libero */
const ROCCE = [[-27, -24, 3.4], [-31, -20, 2.4], [6, -37, 3.8], [11, -40, 2.6], [47, 6, 3.2], [44, 10, 2.2], [27, 21, 2.6], [20, 41, 3.8], [15, 44, 2.4], [-14, 35, 3], [-24, 27, 2.2], [-50, -8, 3.6], [-47, -3, 2.3], [52, -36, 4], [-22, -50, 3.4], [-33, 50, 3]].map(([x, z, r]) => ({ x, z, r }));
/* i luoghi da scoprire con la squadra: dentro paesaggi.js c'è che cosa si trova */
const LUOGHI = [{ x: -44, z: -34, r: 6 }, { x: 45, z: 42, r: 6 }, { x: -44, z: 34, r: 6 }, { x: 28, z: -50, r: 4 }, { x: 1, z: 54, r: 4 }];
const TANE = [[-53, 13], [30, 37], [-8, -52]];                                                     // i covi: vedi covi.js
const hill = (x, z) => { const r = Math.hypot(x, z), k = smooth(r, 62, 82); return k * (4 + nz(x * .017, .5, z * .017) * 15) + (nz(x * .03, .1, z * .03) - .5) * .35; };
const floorL = (x, z) => hill(x, z) - .15;
{
  const g = new T.PlaneGeometry(270, 270, coarse ? 170 : 290, coarse ? 170 : 290).rotateX(-Math.PI / 2), p = g.attributes.position, c = [], a = new T.Color(0x9a7468), b = new T.Color(0x43303c), t = new T.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = hill(x, z); p.setY(i, y - .15); t.copy(a).lerp(b, clamp(y / 7, 0, 1)); c.push(t.r, t.g, t.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); add(land, g, mat(0xffffff, { vertexColors: true, kind: 'sand' })).castShadow = false;
  let q2 = 23; const r2 = () => (q2 = q2 * 16807 % 2147483647) / 2147483647, sgombro = (x, z, m) => !LUOGHI.some(l => Math.hypot(l.x - x, l.z - z) < l.r + m) && !TANE.some(t => Math.hypot(t[0] - x, t[1] - z) < 5 + m) && !vene.some(v => Math.hypot(v[0] - x, v[1] - z) < 4 + m); r2();
  const rocks = [], fang = [], lontane = []; for (let i = 0; i < 150; i++) { const a = rnd() * 6.28, r = 21 + rnd() * 28, x = Math.cos(a) * r, z = Math.sin(a) * r, s = .2 + rnd() ** 2 * 1.9; if (Math.hypot(x - 28, z + 20) < 8) continue; const l = i % 5 ? [x, hill(x, z), z, s, s * .75, 0, rnd() * 6] : [x, hill(x, z) + 1.2 + s, z, .5 + s * .4, 3 + s * 2, .15, rnd() * 6]; if (sgombro(x, z, 2)) (i % 5 ? rocks : fang).push(l); }
  /* oltre le prime rocce il deserto continua: numeri a caso propri, così il resto non cambia */
  for (let i = 0; i < 260; i++) { const a = r2() * 6.28, r = 46 + r2() * 46, x = Math.cos(a) * r, z = Math.sin(a) * r, s = .25 + r2() ** 2 * (r > 64 ? 4 : 1.7), g = r2() * 6; if (sgombro(x, z, 3)) i % 6 ? (s > 1.6 ? rocks : lontane).push([x, hill(x, z), z, s, s * .75, 0, g]) : fang.push([x, hill(x, z) + 1.2 + s, z, .5 + s * .4, 3 + s * 2, .15, g]); }
  for (const q of ROCCE) for (let i = 0; i < 5; i++) { const a = i * 1.26 + q.x, k = i ? .5 : 1, d = i ? q.r * .62 : 0; rocks.push([q.x + Math.cos(a) * d, q.r * .1, q.z + Math.sin(a) * d, q.r * k, q.r * (i ? .7 : 1.25), 0, a]); }
  const sasso = d => { const rg = G.ball(1, d), rp = rg.attributes.position; for (let i = 0; i < rp.count; i++) { const v = V(rp.getX(i), rp.getY(i), rp.getZ(i)); v.multiplyScalar(.65 + nz(v.x * .22 + .5, v.y * .22 + .5, v.z * .22 + .5) * .75); rp.setXYZ(i, v.x, v.y, v.z); } rg.computeVertexNormals(); return rg; };
  const rm = mat(0x75565a, { kind: 'rock', flatShading: true }); scatter(land, sasso(2), rm, rocks); scatter(land, sasso(1), rm, lontane).castShadow = false; scatter(land, loft([[0, -.5, 0, 1], [.2, -.1, 0, .6], [.7, .3, 0, .25], [1.4, .5, 0, .01]], 14, 8), rm, fang);
}
land.add(new T.HemisphereLight(0xb0a4c0, 0x3a2430, 1)); const sun = new T.DirectionalLight(0xffd2a6, 3.6); sun.position.set(-40, 27, 16); sun.castShadow = true; sun.shadow.mapSize.setScalar(coarse ? 1536 : 3072); sun.shadow.bias = -.0008; sun.shadow.normalBias = .06; Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 42, bottom: -42, near: 1, far: 120 }); land.add(sun, sun.target);
for (const [c, i, x, y, z] of [[COL.ice, 90, 0, 3, 7], [COL.coral, 60, -12, 2.5, 9], [0xff2a10, 110, 28, 5, -18], [COL.acid, 60, -4, 2.5, 13]]) { const l = new T.PointLight(c, i, 26); l.position.set(x, y, z); land.add(l); }
const wind = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 2100 }, (_, i) => i % 3 == 1 ? rnd() * 16 : rnd() * 100 - 50), 3)), new T.PointsMaterial({ color: 0xffb890, size: .12, transparent: true, opacity: .55 })); wind.frustumCulled = false; land.add(wind);
const haze = Array.from({ length: 12 }, () => { const o = new T.Sprite(new T.SpriteMaterial({ map: puff, color: 0xc77a64, transparent: true, opacity: .12, depthWrite: false })); o.position.set(rnd() * 90 - 45, 2.5, rnd() * 80 - 40); o.scale.set(26, 11, 1); land.add(o); return o; });
makeFx(land); makePools(land, floorL);

/* ---------- edifici, cristalli, pozzo, nido ---------- */
const sites = [], ore = [], crew = [], foes = [], lost = [];
function place(kind, x, z, grow = true, liv = 1) { const g = build[kind](liv); g.position.set(x, 0, z); land.add(g); const b = { kind, liv, g, x, z, r: EDIFICI[kind].r, via: '', k: grow ? 0 : 1, cd: 0, rec: 0, s: g.scale.x }; sites.push(b); return b; }
/* porta un edificio a un altro livello: cambia il modello, il resto rimane */
function livella(s, liv, festa) {
  const g = build[s.kind](liv), h = s.g.head; g.position.copy(s.g.position); if (h) g.head.rotation.y = h.rotation.y; land.remove(s.g); land.add(g); s.g = g; s.s = g.scale.x; s.liv = liv; if (liv < MASSIMO) s.via = ''; addobba(s); if (!festa) return;
  s.k = .6; for (let i = 0; i < 8; i++) { const a = i * .785; puffAt(land, s.x + Math.sin(a) * s.r, .5, s.z + Math.cos(a) * s.r, { c: land.dustC, size: 2, grow: 2.2, life: .9, o: .5, vx: Math.sin(a) * 2, vz: Math.cos(a) * 2, vy: .5 }); }
  burst(land, { x: s.x, y: 2.5, z: s.z }, { n: 22, c: COL.ice, k: 2.5, sp: 5, up: 7, size: .09, life: .9 });
}
/* i primi quattro edifici, nell'ordine in cui nascono, non si smontano mai */
const livNucleo = () => sites[0].liv, livCaserma = () => sites[1].liv, difese = () => sites.filter(s => EDIFICI[s.kind].difesa).length;
place('hub', 0, 0, false); place('barracks', -11, 5, false); place('extractor', 9.5, 8.5, false); place('turret', 9, -7, false);
for (const [cx, cz] of vene) for (let i = 0; i < 9; i++) { const a = i * .7 + cx, r = 1.4 + (i % 3) * .9, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; add(land, G.cone(.45, 1.6 + (i % 4) * .7, 5), M.crystal, x, .7, z, .2 * Math.sin(a), a, .25 * Math.cos(a)); ore.push([cx, cz]); }
const shaft = { x: -4, z: 13 }; add(land, G.cyl(2.7, 3, .6, 12), M.bone, shaft.x, .2, shaft.z); add(land, G.cyl(2.1, 2.1, .1, 12), M.acid, shaft.x, .53, shaft.z); for (let i = 0; i < 4; i++) add(land, G.box(.4, 1.8, .4), M.cobalt, shaft.x + Math.cos(i * 1.57 + .78) * 2.7, .9, shaft.z + Math.sin(i * 1.57 + .78) * 2.7);
const nest = { x: 28, z: -20, maw: null };
{
  const l = []; for (let i = 0; i < 16; i++) { const a = i * .393, c = Math.cos(a), s = Math.sin(a), h = 3.5 + (i % 4) * 1.5; l.push([loft([[c * 7, -.4, s * 7, .15], [c * 4.6, .7, s * 4.6, .5], [c * 3, h * .7, s * 3, .55], [c * 1.5 - s, h, s * 1.5 + c, .28], [c * 2.6 - s * 2, h + 1.3, s * 2.6 + c * 2, .02]], 22, 8), i % 2 ? 0x2a1420 : 0x4a1a22]); }
  const n = add(land, fuse(l), M.flesh, nest.x, 0, nest.z); nest.maw = add(n, G.ball(2.1), glow(0xff2a10, 1.5), 0, 1.1, 0); nest.maw.castShadow = false; for (let i = 0; i < 9; i++) add(n, G.ball(.5 + (i % 3) * .2), mat(0x5a1a20, { kind: 'flesh', rim: 0xff3a20 }), Math.cos(i * .7) * (5.4 + i % 2), .4, Math.sin(i * .7) * (5.4 + i % 2)).scale.y = 1.4;
}

/* ---------- stato della partita ---------- */
const vistaBase = () => ({ tx: innerWidth < 700 ? 5 : 8, tz: -5 });   // da dove si guarda la base all'inizio
const C = { ore: 220, hp: 100, era: 1, way: '', wave: 26, n: 0, v: 0, alarm: 0, ...vistaBase(), d: innerWidth < 700 ? 58 : 48, plan: null, over: false };
land.ear = { x: C.tx, z: C.tz }; land.earR = 46; land.earV = .4;
const near = (a, list, r) => { let m = null, d = r; for (const f of list) { const k = Math.hypot(f.x - a.x, f.z - a.z); if (k < d) { d = k; m = f; } } return m; };

/* ---------- che cosa si può costruire e dove: regole, punto consigliato, anteprima ---------- */
const VICINO = 7, vena = (x, z) => vene.find(([a, b]) => Math.hypot(a - x, b - z) < VICINO), piena = v => sites.filter(s => s.kind == 'extractor' && vena(s.x, s.z) == v).length >= PER_VENA;   // un estrattore lavora se è vicino ai cristalli
/* che cosa manca per avere un edificio o un soldato, ovunque lo si voglia mettere: [due parole per il pulsante, spiegazione, edificio da migliorare]; niente se si può */
function bloccato(k) {
  const e = EDIFICI[k], t = TRUPPE[k];
  if (t) return livCaserma() < (t.caserma || 1) ? [`Caserma ${t.caserma}`, `${t.nome}: si addestra con la Caserma al livello ${t.caserma}.`, sites[1]] : tutti() >= 40 ? ['40 di 40', 'La caserma è piena: massimo 40 soldati, compresi quelli in spedizione.'] : null;
  if (livNucleo() < (e.nucleo || 1)) return [`Nucleo ${e.nucleo}`, `${e.nome}: si costruisce con il Nucleo al livello ${e.nucleo}.`, sites[0]];
  const n = sites.filter(s => s.kind == k).length, m = val(sites[0], 'difese'), no = !n && materiale(k, 1); if (no) return no; if (e.max && n >= e.max) return [`${n} di ${e.max}`, `${e.nome}: ${n > 1 ? `ne hai già ${n}, il massimo` : 'ce n’è già uno, e basta per tutta la colonia'}. Toccalo per migliorarlo.`];
  if (e.difesa && difese() >= m) return [`difese ${m} di ${m}`, livNucleo() < MASSIMO ? `Il Nucleo regge ${m} difese. Al livello ${livNucleo() + 1} ne regge ${val(sites[0], 'difese', livNucleo() + 1)}; intanto puoi migliorare quelle che hai.` : `Il Nucleo regge al massimo ${m} difese. Migliora quelle che hai.`, livNucleo() < MASSIMO ? sites[0] : null];
  if (k != 'extractor' || !vene.every(v => piena(v) || coperto(...v))) return null;
  return vene.every(piena) ? ['tutto pieno', 'Ogni giacimento ha già tre estrattori. Toccane uno per migliorarlo.'] : ['da esplorare', 'I giacimenti che conosci sono pieni. Ce ne sono altri sotto la tempesta: manda la squadra a cercarli.'];
}
/* perché lì non si può costruire, oppure niente se si può */
function vieta(k, x, z) {
  if (POTERI[k]) return ''; if (Math.hypot(x, z) > CAMPO - 3) return 'Troppo lontano dalla colonia.'; if (sites.some(s => Math.hypot(s.x - x, s.z - z) < s.r + 2) || Math.hypot(x - shaft.x, z - shaft.z) < 5 || ROCCE.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 1.5) || LUOGHI.some(q => Math.hypot(q.x - x, q.z - z) < q.r)) return 'Qui non c’è spazio.'; if (coperto(x, z)) return 'Lì c’è ancora la tempesta: prima manda la squadra.'; if (COVI.some(c => c.vivo && Math.hypot(c.x - x, c.z - z) < COVO.spazio)) return 'Troppo vicino al covo.';
  if (k != 'extractor') return ''; const v = vena(x, z); return !v ? 'L’estrattore va messo accanto ai cristalli azzurri.' : piena(v) ? 'Questo giacimento ha già tre estrattori: cercane un altro.' : '';
}
/* le difese fra la base e il nido, distanziate; gli estrattori intorno ai cristalli; infermeria e radar accanto al Nucleo. Il raggio va sul gruppo di ragni più fitto, o sul pozzo quando c'è da bruciare la grande membrana */
function consiglia(k) {
  if (k == 'orbita' && tappa()?.id == 'pozzo') return { x: shaft.x, z: shaft.z };
  let m = null, top = -1e9; const prova = (x, z, v) => { if (v > top && !vieta(k, x, z)) { top = v; m = { x, z }; } }, simili = sites.filter(s => k == 'infermeria' ? s.kind == k : EDIFICI[s.kind].difesa), giro = { mortaio: 9, infermeria: 10, radar: 9.5 }[k] || 12, verso = k == 'radar' ? -.3 : .6;
  if (POTERI[k]) { for (const f of foes) prova(f.x, f.z, foes.filter(q => Math.hypot(q.x - f.x, q.z - f.z) < largo(k)).length - Math.hypot(f.x, f.z) * .02); if (!m) for (const c of COVI) if (c.vivo && !coperto(c.x, c.z)) prova(c.x, c.z, -Math.hypot(c.x - C.tx, c.z - C.tz)); }   // senza ragni in vista, un covo già scoperto
  else if (k == 'extractor') for (const [a, b] of vene) for (let i = 0; i < 40; i++) { const r = 4 + (i >> 4), x = a + Math.cos(i * .8) * r, z = b + Math.sin(i * .8) * r; prova(x, z, -Math.hypot(x, z)); }
  else for (let x = -30; x <= 30; x += 1.5) for (let z = -30; z <= 30; z += 1.5) { const t = near({ x, z }, simili, 99); prova(x, z, -Math.abs(Math.hypot(x, z) - giro) - Math.hypot(x - nest.x, z - nest.z) * verso + Math.min(6, t ? Math.hypot(t.x - x, t.z - z) : 6) * 1.5); }
  return m;
}
/* sagoma trasparente dell'edificio e cerchio di portata: azzurri se va bene, rossi se no */
const ghost = new T.Group(), gC = [new T.Color(.45, 1.5, 1.7), new T.Color(2, .3, .2)], gM = new T.MeshBasicMaterial({ transparent: true, opacity: .42, depthWrite: false }), gD = new T.MeshBasicMaterial({ transparent: true, opacity: .13, depthWrite: false, side: 2 }), gR = new T.MeshBasicMaterial({ side: 2, transparent: true, opacity: .8 });
land.add(ghost); ghost.visible = false; ghost.ok = true; ghost.perche = '';
const piatto = (o, g, m, y) => { const q = add(o, g, m, 0, y, 0, -Math.PI / 2); q.castShadow = q.receiveShadow = false; return q; };
const gDisco = piatto(ghost, new T.CircleGeometry(1, 56), gD, .22), gBordo = piatto(ghost, new T.RingGeometry(.975, 1, 72), gR, .24), sagome = {}, gVene = vene.map(([x, z]) => { const q = piatto(land, new T.RingGeometry(VICINO - .22, VICINO, 64), new T.MeshBasicMaterial({ color: gC[0], side: 2 }), .2); q.position.set(x, .2, z); q.visible = false; return q; });
function mostraGhost(x, z) {
  const k = C.plan?.k; ghost.visible = !!k; gVene.forEach((q, i) => q.visible = k == 'extractor' && !piena(vene[i]) && !coperto(...vene[i])); if (!k) return; const w = POTERI[k];
  if (!w && !sagome[k]) { const g = sagome[k] = build[k](); g.traverse(o => { if (o.isLight) o.visible = false; if (o.isMesh) { o.material = gM; o.castShadow = false; } }); ghost.add(g); }
  for (const q in sagome) sagome[q].visible = q == k; const r = w ? largo(k) : EDIFICI[k].portata?.[0] || EDIFICI[k].r + 1; gDisco.scale.setScalar(r); gBordo.scale.setScalar(r);
  ghost.position.set(x, 0, z); ghost.perche = vieta(k, x, z); ghost.ok = !ghost.perche; for (const m of [gM, gD, gR]) m.color.copy(gC[ghost.ok && !w ? 0 : 1]);
}

/* raggi delle armi: una riserva fissa */
const beamM = new T.MeshBasicMaterial({ color: new T.Color(6, 4.2, 1.6) }), beams = Array.from({ length: 40 }, () => { const o = add(land, G.box(.06, .06, 1), beamM); o.castShadow = o.visible = false; return { o, t: 0 }; });
const eA = V(0, 0, 0), eB = V(0, 0, 0);
function beam(from, f, big) {
  if (land.hidden) return; const b = beams.find(q => !q.o.visible); eB.set(f.x + (Math.random() - .5) * f.S * .5, f.y + f.h + (Math.random() - .5) * f.S * .4, f.z + (Math.random() - .5) * f.S * .5);
  if (b) { b.o.visible = true; b.t = .07; b.o.position.copy(from).lerp(eB, .5); b.o.lookAt(eB); b.o.scale.set(big ? 1.8 : 1, big ? 1.8 : 1, from.distanceTo(eB)); }
  puffAt(land, from.x, from.y, from.z, { c: 0xffb45a, size: big ? 1.5 : .8, grow: 1.4, life: .08, o: .8, vy: 0, add: true }); burst(land, eB, { n: big ? 5 : 3, c: f.s.pozza ? 0x9ad01c : 0xff9a50, k: 1.8, sp: 3, up: 2.5, size: .06, life: .35 });
}

/* ---------- truppe ---------- */
const vitaMax = u => TRUPPE[u.tipo].vita * (C.way == 'militare' ? 1.5 : 1) * forza('corazza') * (1 + val(sites[1], 'vita') / 100);
/* fa una modifica che cambia la vita massima delle truppe: ognuna resta ferita in proporzione */
function rafforza(f) { const q = crew.map(u => u.hp / vitaMax(u)); f(); crew.forEach((u, i) => u.hp = q[i] * vitaMax(u)); }
/* tipo: nome di TRUPPE; vero vuol dire camminatore, come nei salvataggi vecchi */
function recruit(x, z, tipo = 'fante') { if (typeof tipo != 'string') tipo = tipo ? 'camminatore' : 'fante'; const big = tipo == 'camminatore', g = makeUnit(tipo); land.add(g); const u = { g, tipo, x, z, vx: 0, vz: 0, tx: x, tz: z, hp: 0, big, arma: 'fucile', sel: false, cd: Math.random() * .4, va: null, tg: Math.random() * .4, face: null, out: V(x, 1.4, z), dead: 0, hit: 0 }; u.hp = vitaMax(u); g.A.hip = Math.PI; g.A.q.onStep = f => { if (big && !land.hidden) puffAt(land, f.a.x, .2, f.a.z, { c: land.dustC, size: .9, grow: 2, life: .6, o: .3, vy: .3 }); }; crew.push(u); if (tipo == 'fante' && AR.dota != 'fucile') arma(u, AR.dota); return u; }
function firstCrew() { [[8, -11], [10, -12.5], [12, -11], [13.5, -9], [15, -11]].forEach(a => recruit(...a)); recruit(12, -7, true); crew.forEach(u => u.sel = true); }
firstCrew();
function wound(u, n) { if (!terraMia()) return; cadeU(u, n); }
function cadeU(u, n) { u.hp -= n; u.hit = 1; if (u.hp > 0 || u.dead) return; u.dead = .001; if (terraMia()) grida({ e: 'soldato', i: u.id }); stats.lost++; C.alarm = 4; if (tuttiSotto()) { VIA.persi++; VIA.coda.push(u.tipo); } u.side = Math.random() < .5 ? -1 : 1; u.sel = false; u.face = null; u.g.ring.visible = false; crew.splice(crew.indexOf(u), 1); lost.push(u); burst(land, { x: u.x, y: 1, z: u.z }, { n: 14, c: COL.coral, k: 2, sp: 4, up: 4, size: .08, life: .6 }); if (!land.hidden) noise(.4, .3, 600, 80, 1, 'lowpass'); }
/* un soldato esce dalla caserma e raggiunge gli altri */
function arruola(k) {
  const n = crew.length, mx = crew.reduce((s, u) => s + u.tx, 0) / n, mz = crew.reduce((s, u) => s + u.tz, 0) / n, u = recruit(-11 + Math.random() * 2, 9.5, k); C.ore -= TRUPPE[k].costo;
  u.tx = n ? mx + Math.random() * 4 - 2 : -9 + Math.random() * 5; u.tz = n ? mz + Math.random() * 4 - 2 : 9; u.sel = true;
}
/* mentre esplori, la caserma rimpiazza da sola chi cade, finché bastano i cristalli. Al ritorno un messaggio racconta che cosa è successo */
const VIA = { ogni: 5, t: 0, coda: [], onde: 0, persi: 0, nati: 0 }, parti = () => { VIA.coda.length = VIA.onde = VIA.persi = VIA.nati = 0; };
function rimpiazza(dt) { if (!terraMia() || !tuttiSotto() || !VIA.coda.length || (VIA.t -= dt) > 0) return; VIA.t = VIA.ogni; const k = bloccato(VIA.coda[0]) ? 'fante' : VIA.coda[0]; if (C.ore < TRUPPE[k].costo || bloccato(k)) return; VIA.coda.shift(); VIA.nati++; arruola(k); }
const resoconto = () => { const { onde: o, persi: p, nati: n } = VIA, c = (n, uno, piu) => n == 1 ? uno : `${n} ${piu}`; return o ? `Mentre eri via: ${c(o, 'un’ondata respinta', 'ondate respinte')}${p ? `, ${c(p, 'un soldato caduto', 'soldati caduti')}${n ? ` e ${c(n, 'uno rimpiazzato', 'rimpiazzati')}` : ''}` : ''}.` : ''; };
/* un colpo di un fante, secondo l'arma che ha */
function spara(u, f, W) {
  const n = W.danno * forza('mira'), fx = f.x, fz = f.z, vede = !land.hidden;
  if (W.cono) {   // fiamme: tutti quelli davanti
    const a = Math.atan2(fx - u.x, fz - u.z); for (let i = foes.length; i--;) { const q = foes[i], dx = q.x - u.x, dz = q.z - u.z; if (Math.hypot(dx, dz) < W.portata + q.S * .5 && Math.abs(wrap(Math.atan2(dx, dz) - a)) < W.cono) damage(q, n, dx, dz); }
    if (f.covo) damage(f, n); if (vede) { for (let i = 0; i < 3; i++) { const k = 5 + Math.random() * 5, b = a + (Math.random() - .5) * .7; puffAt(land, u.out.x, u.out.y, u.out.z, { c: i ? 0xff7a24 : 0xffd070, size: .6, grow: 3, life: .5, o: .75, vx: Math.sin(b) * k, vz: Math.cos(b) * k, vy: .3, add: true }); } noise(.25, .07, 700, 300, 1, 'lowpass'); } return;
  }
  beam(u.out, f, W.ogni > 1); if (W.scoppio) {
    if (f.covo) damage(f, n);
    if (vede) { burst(land, { x: fx, y: f.y + f.h, z: fz }, { n: 16, c: 0xffb45a, k: 2, sp: 6, up: 5, size: .1, life: .5 }); puffAt(land, fx, 1, fz, { c: 0xff9a50, size: W.scoppio, grow: 1.6, life: .3, o: .85, vy: 0, add: true }); noise(.4, .2, 500, 60, 1, 'lowpass'); }
    for (let i = foes.length; i--;) { const q = foes[i], dx = q.x - fx, dz = q.z - fz; if (Math.hypot(dx, dz) < W.scoppio + q.S * .5) damage(q, n, dx || fx - u.x, dz || fz - u.z); } return;
  }
  damage(f, n, fx - u.x, fz - u.z); if (vede) noise(W.ogni > 1 ? .22 : .08, W.ogni > 1 ? .14 : .06, W.ogni > 1 ? 4200 : 2600, W.ogni > 1 ? 300 : 500);
}
/* chi cura: restituisce vita e lascia scintille verdi */
const scintille = (u, dt, k) => { if (!land.hidden && Math.random() < dt * k) burst(land, { x: u.x, y: .8, z: u.z }, { n: 2, c: 0x4dffb0, k: 2.5, sp: .8, up: 2.4, size: .07, life: .7, g: 0 }); };
const cura = (u, n, dt) => { const m = vitaMax(u); if (u.hp >= m) return; u.hp = Math.min(m, u.hp + n * dt); scintille(u, dt, 5); };
/* il compagno messo peggio, entro la portata del medico */
function ferito(u) { let m = null, k = .99; for (const o of crew) { const q = o.hp / vitaMax(o); if (o != u && q < k && Math.hypot(o.x - u.x, o.z - u.z) < TRUPPE.medico.portata) { k = q; m = o; } } return m; }
/* gira intorno a una roccia: oltre a spingere fuori fa scivolare di lato, così nessuno ci resta fermo contro */
function scansa(a, s, m) { const dx = a.x - s.x, dz = a.z - s.z, d = Math.hypot(dx, dz) || 1, R = s.r + m; if (d > R) return; const k = (R - d) * .3, l = Math.sign(dx * a.vz - dz * a.vx) || 1, v = Math.max(0, -(dx * a.vx + dz * a.vz) / d) / 60; a.x += dx / d * k - dz / d * l * v; a.z += dz / d * k + dx / d * l * v; }
/* chi è fermo a meno di posto metri dal Nucleo corre da solo contro i ragni entro raggio metri o addosso a un edificio, ma non va più lontano di corsa; poi torna dov'era. Il medico corre dai feriti */
const GUARDIA = { posto: 26, raggio: 24, corsa: 38 };
function chiama(u) {
  if (Math.hypot(u.tx, u.tz) > GUARDIA.posto) return null; let m = null, top = 1e9; const l = u.tipo == 'medico' ? crew : foes;
  for (const f of l) { if (f == u || !f.assale && Math.hypot(f.x, f.z) > GUARDIA.raggio || Math.hypot(f.x - u.tx, f.z - u.tz) > GUARDIA.corsa || l == crew && f.hp > vitaMax(f) * .9) continue; const d = Math.hypot(f.x - u.x, f.z - u.z); if (d < top) { top = d; m = f; } } return m;
}
/* due o tre volte al secondo si guarda se la meta è raggiungibile: dentro un edificio o una roccia passa sul bordo; chi è quasi arrivato e non avanza più, perché il posto è occupato, si accontenta di dov'è */
const scosta = (u, s, m) => { let x = u.tx - s.x, z = u.tz - s.z, d = Math.hypot(x, z); if (d >= s.r + m) return; if (d < .3) { x = u.x - s.x; z = u.z - s.z; d = Math.hypot(x, z) || 1; } u.tx = s.x + x / d * (s.r + m); u.tz = s.z + z / d * (s.r + m); };
function assesta(u, d) {
  const m = u.big ? 1.3 : .6; for (const s of sites) scosta(u, s, m); for (const s of ROCCE) scosta(u, s, m);
  if (!u.va && d > .22 && d < 6 && u.tx == u.mx && u.tz == u.mz && Math.hypot(u.x - u.px, u.z - u.pz) < .2) { u.tx = u.x; u.tz = u.z; } u.mx = u.tx; u.mz = u.tz; u.px = u.x; u.pz = u.z;
}
function stepUnit(u, dt, t) {
  let dx = u.tx - u.x, dz = u.tz - u.z, d = Math.hypot(dx, dz); if ((u.tg -= dt) < 0) { u.tg = .3 + Math.random() * .2; u.va = u.va || d < 2.5 ? chiama(u) : null; assesta(u, d); }
  const q = inPool(land, u.x, u.z, .15), W = DOTAZIONI[u.arma], medico = u.tipo == 'medico', f = medico ? ferito(u) : near(u, foes, u.big ? 11 : W.portata) || covoVicino(u, u.big ? 11 : W.portata), max = u.big ? 4.2 : 6;
  if (q) {   // l'acido corrode: chi è fermo si sposta da solo sul bordo
    wound(u, (u.big ? 1.6 : 2.2) * dt); u.hit = Math.max(u.hit, .5); if (u.dead) return; if (Math.random() < dt * 7) puffAt(land, u.x, .6, u.z, { c: 0xb8dc50, size: .8, grow: 2.2, life: .7, o: .35, vy: 1.4 });
    if (d < .7) { const ex = u.x - q.x, ez = u.z - q.z, e = Math.hypot(ex, ez) || 1; u.tx = clamp(q.x + ex / e * (q.r + 1.5), -CAMPO, CAMPO); u.tz = clamp(q.z + ez / e * (q.r + 1.5), -CAMPO, CAMPO); dx = u.tx - u.x; dz = u.tz - u.z; d = Math.hypot(dx, dz); }
  }
  if (u.va) { if (f || u.va.dead) d = 0; else { dx = u.va.x - u.x; dz = u.va.z - u.z; d = Math.hypot(dx, dz); } }
  const v = d > .22 ? Math.min(max, d * 4) / d : 0, k = damp(u.big ? 5 : 9, dt); u.vx += (dx * v - u.vx) * k; u.vz += (dz * v - u.vz) * k; u.x += u.vx * dt; u.z += u.vz * dt;
  for (const o of crew) if (o != u) push(u, o.x, o.z, u.big || o.big ? 2.1 : 1.3); for (const s of sites) push(u, s.x, s.z, s.r + (u.big ? 1.2 : .5)); for (const s of ROCCE) scansa(u, s, u.big ? 1.2 : .5); for (const c of COVI) if (c.vivo) scansa(u, c, u.big ? 1.2 : .5);
  u.cd -= dt; u.face = f ? Math.atan2(u.x - f.x, u.z - f.z) : null; const A = u.g.A;
  if (medico) { if (f) cura(f, TRUPPE.medico.cura, dt); } else if (f && u.cd < 0 && (land.hidden || Math.abs(wrap(u.face - A.hip - A.tw)) < .3 && A.aim > .7)) { u.cd = u.big ? .8 : W.ogni; A.rec = 1; if (u.big) { beam(u.out, f, true); damage(f, 3 * forza('mira'), f.x - u.x, f.z - u.z); if (!land.hidden) noise(.08, .12, 2600, 500); } else spara(u, f, W); }
  u.g.ring.visible = u.sel; if (!land.hidden) animUnit(u, dt, t, floorL);
}

/* ---------- sciame in superficie ---------- */
const TOUGH = 1.8, CROWD = 44, CRESCE = { dopo: 5, vita: .11, morso: .05, fino: 45, sotto: 0 }, kidsL = m => { let n = 0; for (const f of foes) if (f.mother == m) n++; return n; };
/* lo sciame cresce: dopo le prime ondate i ragni sono via via più robusti e mordono più forte. C.v conta le ondate; quelle che arrivano mentre sei nelle caverne non li fanno crescere */
const vigore = k => 1 + clamp(C.v - CRESCE.dopo, 0, CRESCE.fino) * CRESCE[k];
/* quanto rallenta un ragno per colpa dei piloni: 1 vuol dire per niente */
function gelato(f) { let k = 1; for (const s of sites) if (s.kind == 'gelo' && s.k >= 1 && Math.hypot(s.x - f.x, s.z - f.z) < val(s, 'portata')) k = Math.min(k, 1 - val(s, 'lento') / 100); return k; }
/* danno alla colonia: lo ferma lo scudo, lo riduce il livello del Nucleo */
const colpita = n => { if (!terraMia()) return; C.alarm = 4; if (PO.attivo > 0 || Q.won) return; C.hp -= n * (1 - val(sites[0], 'danni') / 100) * (ha('placca') ? .75 : 1); if (C.hp <= 0) fall(); };
/* ogni cinque ondate, dalla decima, arriva anche un Titano */
const titani = n => n > 9 && n % 5 == 0;
/* composizione dell'ondata n */
const swarm = n => { const l = [], tot = 4 + Math.min(20, n + Math.max(0, n - 6)); if (n % 3 == 0) for (let i = 0; i < 1 + n / 8 | 0; i++) l.push('colosso'); if (titani(n)) l.push('titano'); if (n > 1) for (let i = 0; i < Math.min(3, 1 + (n >> 2)); i++) l.push('covatrice'); for (let i = 0; i < Math.min(5, 1 + (n >> 1)); i++) l.push('corrosivo'); while (l.length < tot) l.push('straziatore'); const quanti = Math.round(l.length * liv().ragni); while (l.length < quanti) l.push('straziatore'); l.length = quanti; if (C.way != 'simbiosi') return l; const pace = val(sites.find(s => s.kind == 'simbiosi') || { kind: 'simbiosi', liv: 1 }, 'pace') / 100; let a = 0; return l.filter(() => (a += pace) < .999 || (a -= 1, false)); };
function rise(kind, x, z, y, yaw) { const f = spawnSpider(land, kind, x, y ?? floorL(x, z), z, yaw ?? Math.random() * 6, floorL); f.vita = f.hp *= TOUGH * vigore('vita'); f.eye = V(0, 0, 0); f.orbit = Math.random() < .5 ? -1 : 1; foes.push(f); return f; }
function wave(list, x = nest.x, z = nest.z) { for (const k of list) if (foes.length < 28) rise(k, x + Math.random() * 7 - 3.5, z + Math.random() * 7 - 3.5); }
function damage(f, n, dx = 0, dz = 0) {
  if (f.covo) return ferisciCovo(f, n); if (f.dead) return; const d = Math.hypot(dx, dz) || 1; flinch(f, dx / d, dz / d, .5 / Math.sqrt(f.S)); if (!terraMia()) return; f.hp -= n / liv().resistenza; if (f.hp <= 0) cadeF(f);
}
function cadeF(f) {
  if (terraMia()) grida({ e: 'nemico', i: f.id });
  foes.splice(foes.indexOf(f), 1); stats.kills++; premiale(f); if (f.kind == 'titano') { AR.titani++; if (view == 'colony') say('Titano abbattuto: fra le sue placche c’era un’ambra dei Primi.', 5); } f.surf0 = floorL; killSpider(f, view == 'colony' ? .3 * (.3 + near01(f)) : 0); burst(land, { x: f.x, y: f.y + f.h, z: f.z }, { n: f.s.leggero ? 6 : 14, c: f.s.pozza ? 0x8fc41a : 0x7a1018, sp: 4 * Math.sqrt(f.S), up: 5, size: .1 * Math.sqrt(f.S), life: .7 });
}
function stepFoe(f, dt, t) {
  const s = f.s, g = near(f, crew, 10) || near(f, sites, 200), R = g.r || (g.big ? 1 : .45), dx = g.x - f.x, dz = g.z - f.z, d = Math.hypot(dx, dz) || 1, to = Math.atan2(-dx, -dz), off = Math.abs(wrap(to - f.yaw)), ux = dx / d, uz = dz / d, reach = f.S * (f.K.skull ? 2.1 : 1.65) + .3 + R; f.cd -= dt; f.assale = !g.g?.ring && d < reach + 6;
  if (s.avviso && view == 'colony' && sayT <= 0 && !met.has(f.kind) && Math.hypot(f.x - C.tx, f.z - C.tz) < 24) { met.add(f.kind); say(s.avviso, 6); }
  f.look = d < 16 ? f.eye.set(g.x, g.r ? 1.8 : 1.2, g.z) : null; f.rage = d < 9 ? 1 : .25;
  if (f.air) { f.vy -= 20 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; const y = floorL(f.x, f.z); if (f.y <= y && f.vy < 0) { f.y = y; f.air = false; f.vx *= .3; f.vz *= .3; } }
  else {
    let wx = 0, wz = 0; const gelo = gelato(f), v = s.velocita * gelo * (.35 + .65 * Math.max(0, Math.cos(off))) * (s.leggero ? .85 : 1);
    if (!f.act) { if (s.distanza) { const far = s.distanza + 1 + R, k = d > far ? 1 : d < far - 3 ? -.7 : 0; wx = ux * k * v - uz * f.orbit * (k ? 0 : .6); wz = uz * k * v + ux * f.orbit * (k ? 0 : .6); } else if (d > reach * .85) { const w = Math.sin(t * 1.7 + f.seed) * (d > 6 ? .35 : .1); wx = (ux - uz * w) * v; wz = (uz + ux * w) * v; } }
    steer(f, dt, wx, wz, f.act == 'colpo' && f.at > BITE.up ? f.yaw : to, s.leggero ? 9 : 5 / Math.sqrt(f.S)); f.y = floorL(f.x, f.z);
    if (!f.act && !s.distanza && d < reach && off < .7 && f.cd < 0) { act(f, 'colpo'); f.cd = (1.15 + Math.random() * .3) / gelo; }
    if (gelo < 1 && !land.hidden && Math.random() < dt * 1.5) puffAt(land, f.x, f.y + .4, f.z, { c: 0xcfeeff, size: f.S, grow: 1.8, life: .8, o: .35, vy: .3 });
    if (f.act == 'colpo' && f.at > BITE.up + .05 && !f.done) { f.done = true; if (d < reach + .4) { const n = s.morso * vigore('morso') * (ha('feromone') ? .75 : 1); if (g.g?.ring) wound(g, n); else { colpita(n * .35 * liv().danni); if (!land.hidden) burst(land, { x: f.x + ux * f.S * 1.8, y: 1.2, z: f.z + uz * f.S * 1.8 }, { n: 5, c: 0xffc070, k: 2, sp: 3, up: 3, size: .05, life: .4 }); } } }
    for (const o of foes) if (o != f && !o.air) push(f, o.x, o.z, (f.S + o.S) * .95); for (const b of sites) push(f, b.x, b.z, b.r + f.S * .7); push(f, shaft.x, shaft.z, 2.6); for (const b of ROCCE) scansa(f, b, f.S * .7);
  }
  if (s.figli && terraMia()) stepBrood(f, dt, kidsL(f), CROWD - foes.length, (k, x, y, z, a) => rise(k, x, z, y, a)); animSpider(f, dt, t);
}

/* ---------- difese: girano, puntano, rinculano ---------- */
const MORTAIO = { minimo: 8, ogni: 3, volo: 1.15, alto: 9 }, bombe = Array.from({ length: 18 }, () => { const o = add(land, G.ball(.24, 1), M.hot); o.castShadow = o.visible = false; return { o, a: V(0, 0, 0), x: 0, z: 0, t: 0, danno: 0, r: 0, volo: 0, alto: 0, schegge: 0, brace: null }; });
/* il ragno con più compagni intorno, fra quelli a tiro del mortaio */
function mucchio(s) { let m = null, top = 0; for (const f of foes) { const d = Math.hypot(f.x - s.x, f.z - s.z); if (d < MORTAIO.minimo || d > val(s, 'portata')) continue; let n = 1; for (const q of foes) if (Math.hypot(q.x - f.x, q.z - f.z) < val(s, 'scoppio')) n++; if (n > top) { top = n; m = f; } } return m; }
const piuForte = s => { const r = val(s, 'portata'); let m = null; for (const f of foes) if (Math.hypot(f.x - s.x, f.z - s.z) < r && (!m || f.hp > m.hp)) m = f; return m; };
function punta(s, dt, t) {
  const g = s.g, h = g.head, lancia = s.kind == 'mortaio', forte = 1 + AR.liv.torrette / 3; s.cd -= dt; s.rec *= Math.exp(-(lancia ? 4 : 9) * dt); g.guns.position.z = s.rec * .28;
  const f = lancia ? s.cd < .6 ? s.preda = s.preda && !s.preda.dead && !s.preda.gone && s.preda.hp > 0 ? s.preda : mucchio(s) || covoVicino(s, val(s, 'portata'), MORTAIO.minimo) : null  : (s.via == 'cecchino' ? piuForte(s) : near(s, foes, val(s, 'portata'))) || covoVicino(s, val(s, 'portata')); if (!f) { h.rotation.y += Math.sin(t * .4 + s.x) * dt * .4; return; }
  const a = Math.atan2(s.x - f.x, s.z - f.z); h.rotation.y = turnTo(h.rotation.y, a, 5.5 * dt); if (s.cd > 0 || Math.abs(wrap(a - h.rotation.y)) > .12) return; s.rec = 1;
  const [y, e] = g.bocca; eA.set(s.x - Math.sin(a) * e, y, s.z - Math.cos(a) * e);
  if (!lancia) { s.cd = viaDi(s)?.ogni || .55; beam(eA, f, true); damage(f, val(s, 'danno') * forte, f.x - s.x, f.z - s.z); if (!land.hidden) noise(.12, .1, 1500, 200); return; }
  s.cd = MORTAIO.ogni; s.preda = null; const b = bombe.find(q => !q.o.visible); if (!b) return; b.a.copy(eA); b.x = f.x + (f.vx || 0) * MORTAIO.volo * .8; b.z = f.z + (f.vz || 0) * MORTAIO.volo * .8; b.t = 0; b.danno = val(s, 'danno') * forte; b.r = val(s, 'scoppio'); b.volo = MORTAIO.volo; b.alto = MORTAIO.alto; b.schegge = viaDi(s)?.schegge || 0; b.brace = viaDi(s)?.brace || null; b.forte = forte; b.o.visible = true; b.o.position.copy(eA);
  if (!land.hidden) { puffAt(land, eA.x, eA.y, eA.z, { c: 0xffb070, size: 1.6, grow: 2.4, life: .35, o: .8, vy: 1, add: true }); noise(.3, .22, 420, 70, 1, 'lowpass'); }
}
function stepBombe(dt) {
  for (const b of bombe) {
    if (!b.o.visible) continue; b.t += dt / b.volo; if (b.t < 1) { b.o.position.set(lerp(b.a.x, b.x, b.t), lerp(b.a.y, .3, b.t) + Math.sin(b.t * Math.PI) * b.alto, lerp(b.a.z, b.z, b.t)); if (!land.hidden && Math.random() < dt * 34) puffAt(land, b.o.position.x, b.o.position.y, b.o.position.z, { c: 0xffa860, size: .6, grow: 1.8, life: .45, o: .5, vy: .2, add: true }); continue; }
    b.o.visible = false; for (let i = foes.length; i--;) { const q = foes[i], dx = q.x - b.x, dz = q.z - b.z; if (Math.hypot(dx, dz) < b.r + q.S * .4) damage(q, b.danno, dx, dz); } for (const c of COVI) if (Math.hypot(c.x - b.x, c.z - b.z) < b.r + 1) damage(c, b.danno); if (b.brace) brace(land, b.x, b.z, b.brace, b.forte); if (b.schegge) grappolo(b); if (land.hidden) continue;
    burst(land, { x: b.x, y: .4, z: b.z }, { n: 20, c: 0xffa050, k: 2, sp: 8, up: 7, size: .12, life: .6 }); puffAt(land, b.x, .8, b.z, { c: 0xffa050, size: b.r * 1.3, grow: 1.7, life: .3, o: .85, vy: 0, add: true }); puffAt(land, b.x, .8, b.z, { c: 0x8a6a5c, size: b.r, grow: 2.2, life: 1.1, o: .5, vy: 1.2 }); noise(.5, .24, 380, 50, 1, 'lowpass');
  }
}

/* ---------- un passo della superficie: gira anche mentre sei nella grotta ---------- */
/* cristalli al secondo, e quanto il radar rallenta le ondate */
const rendita = () => { let n = 0, k = 0; for (const s of sites) if (s.k >= 1) { if (s.kind == 'extractor') n += val(s, 'resa'); else if (s.kind == 'scientifica') k = val(s, 'resaPiu'); } return n * (1 + k / 100) * (ha('reattore') ? 1.15 : 1); }, ritardo = () => { for (const s of sites) if (s.kind == 'radar' && s.k >= 1) return val(s, 'ritardo'); return 0; };
const SOTTO = .55;                                                                                // mentre esplori sotto terra le ondate arrivano più lentamente
function stepLand(dt, t) {
  if (!terraMia() && !AL.qui) dt = 0;   // il capo non c'è: la colonia lo aspetta
  C.ore += rendita() * dt; C.wave -= dt * (tuttiSotto() ? SOTTO : 1) * (1 - ritardo() / 100); C.alarm = Math.max(0, C.alarm - dt); stepPoteri(dt, t); stepBombe(dt); stepStrade(dt); stepObiettivi(dt); stepMissioni(dt); stepSpedizioni(dt, t); rimpiazza(dt); if (ha('fiore')) for (const u of crew) u.hp = Math.min(vitaMax(u), u.hp + .2 * dt);
  if (Q.won) { C.wave = Infinity; if (foes.length && Math.random() < dt * 9) damage(foes[0], 1e9); nest.maw.material.emissiveIntensity = Math.max(.02, nest.maw.material.emissiveIntensity - dt * .5); }   // morta la Matriarca lo sciame si spegne
  if (!terraMia()) C.wave = Math.max(0, C.wave); else if (!RI.foto || C.wave < 0) ricorda(); if (C.wave < 0) { C.wave = 30 * liv().attesa; C.n++; C.v += tuttiSotto() ? CRESCE.sotto : 1; VIA.onde++; stats.waves++; const l = swarm(C.n).filter((_, i) => !Q.on || i % 2 == 0);   /* mentre combatte, la Matriarca tiene con sé metà dello sciame */ if (view == 'colony') { const t = titani(C.n); say(t ? 'Un Titano esce dal nido.' : C.n % 3 ? 'Lo sciame esce dal nido.' : C.n < 8 ? 'Un Colosso esce dal nido.' : 'I Colossi escono dal nido.'); shriek(t ? 1 : .7, t ? .3 : C.n % 3 ? 1 : .5); } wave(dirotta(l, C.n)); grida({ e: 'onda', n: C.n }); }
  if (view == 'colony') { const pan = 24 * dt; C.tx = clamp(C.tx + ((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0)) * pan, 4 - CAMPO, CAMPO - 4); C.tz = clamp(C.tz + ((keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0)) * pan, 4 - CAMPO, CAMPO - 4); land.ear.x = C.tx; land.ear.z = C.tz; }
  { const x = Math.round((C.tx - 8) / 8) * 8, z = Math.round((C.tz + 5) / 8) * 8; if (sun.target.position.x != x || sun.target.position.z != z) { sun.target.position.set(x, 0, z); sun.position.set(x - 40, 27, z + 16); } }   // le ombre seguono la vista
  for (const s of sites) {
    if (s.k < 1) { s.k = Math.min(1, s.k + dt / 1.6); s.g.scale.set(s.s, s.s * Math.max(.02, s.k), s.s); } if (s.g.spin) s.g.spin.rotation.y = t * s.g.giri; if (s.k < 1) continue;
    const ripara = val(s, 'ripara'), m = val(s, 'cura'); if (ripara && C.hp < 100 && !C.over) C.hp = Math.min(100, C.hp + ripara * dt); if (m) for (const u of crew) if (Math.hypot(u.x - s.x, u.z - s.z) < val(s, 'portata')) cura(u, m, dt);
    if (s.g.head) punta(s, dt, t);
  }
  stepLuoghi(dt, t); stepCovi(dt, t); stepTempesta(dt, t); for (const u of [...crew]) stepUnit(u, dt, t); for (const f of [...foes]) if (!f.dead) stepFoe(f, dt, t);
  for (let i = lost.length; i--;) { const u = lost[i]; u.dead += dt; u.vx = u.vz = 0; if (!land.hidden) animUnit(u, dt, t, floorL); if (u.dead > 3.4) { land.remove(u.g); u.g.skeleton.dispose(); u.g.material.dispose(); lost.splice(i, 1); } }
  if (!land.hidden) stepBarre(); for (const b of beams) if (b.o.visible && (b.t -= dt) < 0) b.o.visible = false; wind.position.set(C.tx + (t * 5) % 30 - 15, 0, C.tz); haze.forEach((o, i) => { const p = o.position; p.x += dt * (1.2 + i % 3 * .5); if (p.x > C.tx + 55) p.x -= 110; else if (p.x < C.tx - 56) p.x += 110; if (p.z > C.tz + 45) p.z -= 90; else if (p.z < C.tz - 46) p.z += 90; });
  if (!terraMia()) correggi(dt);
  if (view == 'colony') { cam.position.set(C.tx, C.d * .74, C.tz + C.d * .7); cam.lookAt(C.tx, 0, C.tz); }
}
/* la superficie torna come all'inizio */
const FIRST = ['straziatore', 'straziatore', 'corrosivo', 'straziatore', 'straziatore', 'corrosivo'];
function resetLand() {
  foes.forEach(releaseSpider); foes.length = 0; for (const q of land.pools) { q.m.visible = false; q.now = 0; } for (const u of [...crew, ...lost]) { land.remove(u.g); u.g.skeleton.dispose(); u.g.material.dispose(); } crew.length = lost.length = 0;
  for (const s of sites.splice(4)) land.remove(s.g); for (const s of sites) { s.cd = 0; s.rec = 0; s.k = 1; s.via = ''; if (s.liv > 1) livella(s, 1); } for (const b of bombe) b.o.visible = false; resetPoteri(); resetMissioni(); beams.forEach(b => b.o.visible = false); nest.maw.material.emissiveIntensity = 1.5;
  Object.assign(C, { ore: 220, hp: 100, era: 1, way: '', wave: 26, n: 0, v: 0, alarm: 0, ...vistaBase(), d: innerWidth < 700 ? 58 : 48, plan: null, over: false }); firstCrew(); wave(FIRST, 21, -15); resetLuoghi(); resetTempesta(); resetCovi(); resetSpedizioni();
}
