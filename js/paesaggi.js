// Paesaggi e scoperte: l'arredo delle zone grandi, le casse da trovare nelle caverne e su Nivalis, i luoghi da esplorare con la squadra nel deserto

const PA = { casse: new Set(), luoghi: new Set(), svegli: new Set() };                       // già aperte, già scoperti, luoghi da cui i ragni sono già usciti
/* numeri a caso ripetibili, uno per ogni paesaggio: aggiungerne uno non sposta gli altri */
const caso = q => () => (q = q * 16807 % 2147483647) / 2147483647;
const neutra = (c, kind = 'metal', o = {}) => mat(c, { kind, vertexColors: true, metalness: .4, ...o });

/* ---------- la foresta di funghi ---------- */
{
  const q = STANZE[3], g = new T.Group(), r = caso(31), gambi = [], capp = [[], [], []], sotto = [[], [], []], erba = [], sassi = []; r(); grotta.add(g); q.arredo = g;
  /* tronchi alti: x lungo la caverna, d di lato, altezza. Non ci si passa attraverso */
  const ALTI = [[15, -7, 7], [19, 8, 9], [22, -1.5, 8], [27, 9, 10.5], [28, -10, 9], [33, -3, 11], [37, 9.5, 8.5], [39, -10, 10], [43, 2.5, 11.5], [47, -9, 8], [48, 9, 9.5]];
  for (const [i, [u, d, h]] of ALTI.entries()) {
    const [x, z] = posto(q, u, d), y = q.floor(u, d), R = .45 + h * .055, b = r() * 1.6 - .8, k = i % 3; gambi.push([loft([[x, y - .5, z, R * 2.1], [x + b * .1, y + h * .12, z, R * 1.15], [x + b * .6, y + h * .55, z - b * .3, R * .8], [x + b, y + h, z - b * .4, R * .7]], 18, 10), 0xffffff]);
    capp[k].push([x + b, y + h - .2, z - b * .4, h * .42, h * .3, 0, r() * 6]); sotto[k].push([x + b, y + h - .15, z - b * .4, h * .36, .12]); plats.push({ x, z, r: R * 1.5, top: q.base + 14, alto: true });
  }
  const minuti = [[], [], []];
  for (let i = 0; i < 170; i++) { const u = 5 + r() * (q.L - 12), v = r() * 2 - 1, d = Math.sign(v) * Math.abs(v) ** .6 * q.w(u) * .9, h = .3 + r() ** 2 * 2.2, k = Math.floor(r() * 3), [x, z] = posto(q, u, d), y = q.floor(u, d); if (Math.abs(d) < 2.2 && h > .8) continue; gambi.push([new T.CylinderGeometry(h * .05, h * .09, h, 5, 1, true), 0xffffff, x, y + h / 2, z]); minuti[k].push([x, y + h - .04, z, .12 + h * .3, .14 + h * .22, 0, 0]); }
  for (let i = 0; i < 260; i++) { const u = 6 + r() * (q.L - 12), d = (r() * 2 - 1) * q.w(u) * .85, h = .25 + r() * .7, [x, z] = posto(q, u, d); erba.push([x, q.floor(u, d) + h * .4, z, .05 + h * .05, h, r() * .6 - .3, r() * 6]); }
  for (let i = 0; i < 26; i++) { const u = 8 + r() * (q.L - 16), s = i % 2 ? 1 : -1, d = s * q.w(u) * (.72 + r() * .2), k = .5 + r() * 1.3, [x, z] = posto(q, u, d); sassi.push([x, q.floor(u, d) + k * .2, z, k, k * .8, 0, r() * 6]); }
  add(g, fuse(gambi), neutra(0x54464a, 'flesh', { metalness: 0, roughness: .6, rim: 0x58e0c0 }));
  const volta = new T.SphereGeometry(1, 22, 9, 0, 7, 0, 1.6), voltina = new T.SphereGeometry(1, 10, 4, 0, 7, 0, 1.6); [[0x9c2a1c, COL.coral], [0x1d6f68, 0x38f0c8], [0x3b3a9a, 0x7a8cff]].forEach(([c, e], k) => { const m = mat(c, { emissive: e, emissiveIntensity: .3, roughness: .35, side: 2 }); scatter(g, volta, m, capp[k]); scatter(g, voltina, m, minuti[k]).castShadow = false; scatter(g, G.cyl(1, .5, 1, 20), glow(e, .7), sotto[k]).castShadow = false; });
  scatter(g, G.cone(1, 1, 4), glow(0x38f0c8, .7), erba).castShadow = false; scatter(g, G.ball(1, 1), mat(0x3f7a76, { kind: 'rock', flatShading: true }), sassi);
}

/* ---------- la necropoli dei Primi ---------- */
{
  const q = STANZE[4], g = new T.Group(), r = caso(47), p = [], luce = [], P = (u, d) => { const [x, z] = posto(q, u, d); return [x, q.floor(u, d), z]; }; r(); grotta.add(g); q.arredo = g;
  const chiaro = 0xd8dcea, scuro = 0x8f97ad, colonna = (u, d, h, rotta) => { const [x, y, z] = P(u, d); p.push([G.cyl(.95, 1.1, .6, 8), scuro, x, y + .2, z], [G.cyl(.62, .74, h, 8), chiaro, x, y + h / 2 + .4, z]); if (!rotta) p.push([G.box(2, .5, 2), scuro, x, y + h + .6, z]); luce.push([x, y + h * .5, z, .78, .12]); plats.push({ x, z, r: 1.05, top: q.base + 14, alto: true }); };
  for (const [i, u] of [14, 20, 26, 32, 38, 44].entries()) for (const s of [-1, 1]) colonna(u, s * 6.2, i * 3 % 4 == (s + 1) / 2 ? 2.6 + r() * 1.4 : 7.4, i * 3 % 4 == (s + 1) / 2);
  for (const u of [20, 32, 44]) { const [x, , z] = P(u, 0), y = q.base + 8.1; p.push([G.box(1.3, .8, 14.4), chiaro, x, y, z]); }   // architravi
  /* tombe aperte, con il coperchio scivolato di lato */
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, u = 14 + (i >> 1) * 6.3 + r(), d = s * (9.6 + r() * .8), [x, y, z] = P(u, d); if (Math.abs(d) > q.w(u) - 1.8) continue; p.push([G.box(1.5, 1, 3), scuro, x, y + .35, z], [G.box(1.05, .12, 2.5), 0x1a2030, x, y + .82, z], [G.box(1.6, .22, 3.1), chiaro, x + q.s * .95, y + .62, z, 0, r() * .3, .75]); plats.push({ x, z, r: 1.35, top: y + .95 }); }
  /* due custodi di pietra: figure sedute con otto braccia */
  for (const s of [-1, 1]) {
    const [x, y, z] = P(51, s * 6.6), f = -q.s; p.push([G.box(3, 1.4, 3), scuro, x, y + .5, z], [G.box(1.7, 3, 1.9), chiaro, x, y + 2.7, z], [G.box(1.5, .8, 1.7), chiaro, x + f * 1.1, y + 1.6, z], [G.ball(.75, 1), chiaro, x, y + 5, z], [G.cone(.62, 1.5, 6), scuro, x, y + 6, z]);
    for (let i = 0; i < 8; i++) { const k = i % 2 ? 1 : -1, h = 3.9 - (i >> 1) * .5; p.push([loft([[x, y + h, z + k * .8, .26], [x + f * .5, y + h + .9 - i * .06, z + k * 2.1, .2], [x + f * 1.6, y + h - .5, z + k * 2.3, .13], [x + f * 2.1, y + h - 1.7, z + k * 1.7, .03]], 10, 5), scuro]); }
    for (const k of [-1, 1]) luce.push([x + f * .62, y + 5.1, z + k * .28, .13, .13]); plats.push({ x, z, r: 2, top: q.base + 14, alto: true });
  }
  for (let i = 0; i < 60; i++) { const u = 8 + r() * (q.L - 16), d = (r() * 2 - 1) * q.w(u) * .85, k = .15 + r() ** 2 * .7, [x, y, z] = P(u, d); p.push([G.box(k * 1.6, k, k * 1.2), r() < .5 ? chiaro : scuro, x, y + k * .3, z, r() * .5, r() * 6, r() * .5]); }
  for (let u = 10; u < 54; u += 2.6) { const [x, y, z] = P(u, 0); p.push([G.box(2.1, .3, 3.4), u * 7 % 3 < 1.5 ? scuro : chiaro, x, y - .06, z, 0, (r() - .5) * .12]); }   // il viale lastricato
  add(g, fuse(p), neutra(0x7d8aa8, 'rock', { metalness: .1 })); scatter(g, G.cyl(1, 1, 1, 8), glow(COL.ice, 1.7), luce).castShadow = false;
}

/* ---------- i lati di Nivalis: rovine, alberi di ghiaccio, ossa ---------- */
{
  const r = caso(61), p = [], alberi = [], massi = [], ossa = [], ok = (x, z) => !(z < CREPA[0] + 3 && z > CREPA[1] - 3) && ![...FUOCHI, ...FARI].some(f => Math.hypot(f.x - x, f.z - z) < 4.5) && Math.abs(z - NIV.MURO) > 5; r();
  for (const [x, z, a] of [[15, -24, .3], [-15, -20, -.4], [-16, -70, .2], [16, -80, -.3], [15, -108, .5], [-17, -98, 0]]) {   // case scoperchiate
    const y = NIV.terra(x, z), c = Math.cos(a), s = Math.sin(a), pz = (lx, ly, lz, w, h, l, k = 0) => p.push([G.box(w, h, l), 0xffffff, x + lx * c + lz * s, y + ly, z - lx * s + lz * c, 0, a, k]);
    pz(-2.6, 1.4, 0, .5, 3.6, 6); pz(2.6, .7, -1, .5, 2.2, 4); pz(0, 1.6, -2.9, 5.6, 4, .5); pz(-1.7, .9, 2.9, 2, 2.6, .5); pz(1, .2, .6, 2.6, .3, 2, .35);
    for (const [lx, lz] of [[-2.6, -1.8], [-2.6, 1.6], [0, -2.9], [2.6, -1]]) NIV.plats.push({ x: x + lx * c + lz * s, z: z - lx * s + lz * c, r: 1.7, top: y + 6, alto: true });
  }
  for (let i = 0; i < 46; i++) { const z = 4 - r() * 116, s = r() < .5 ? -1 : 1, x = s * (10.5 + r() * 9), h = 3 + r() * 4.5, y = NIV.terra(x, z), a = r() * 6; if (!ok(x, z) || Math.abs(x) > NIV.largo(z) * .8 || p.some(k => Math.hypot(k[2] - x, k[4] - z) < 5)) continue;
    alberi.push([loft([[x, y - .4, z, .3], [x + Math.sin(a) * .2, y + h * .5, z, .18], [x, y + h, z, .02]], 6, 5), 0xffffff]); for (let j = 0; j < 7; j++) { const b = a + j * 2.4, k = .35 + j * .09, l = h * (.42 - j * .04); alberi.push([loft([[x, y + h * k, z, .1], [x + Math.cos(b) * l * .6, y + h * k + l * .5, z + Math.sin(b) * l * .6, .06], [x + Math.cos(b) * l, y + h * k + l * .55, z + Math.sin(b) * l, .01]], 4, 4), 0xffffff]); }
    NIV.plats.push({ x, z, r: .5, top: y + 9, alto: true }); }
  for (let i = 0; i < 70; i++) { const z = 6 - r() * 170, s = r() < .5 ? -1 : 1, x = s * NIV.largo(z) * (.45 + r() * .4), k = .4 + r() ** 2 * 1.8; if (ok(x, z)) massi.push([x, NIV.terra(x, z) + k * .25, z, k, k * .8, 0, r() * 6]); }
  for (const [x, z, a] of [[-14, -33, .5], [15, -62, -.6], [-15, -116, .2]]) for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const l = (i - 3) * 1.25, h = 3.4 - Math.abs(i - 3) * .55, X = (u, v) => x + u * Math.cos(a) + v * Math.sin(a), Z = (u, v) => z - u * Math.sin(a) + v * Math.cos(a), y = NIV.terra(x, z); ossa.push([loft([[X(0, l), y + h, Z(0, l), .24], [X(s * h * .6, l), y + h * .8, Z(s * h * .6, l), .2], [X(s * h * .75, l), y + h * .3, Z(s * h * .75, l), .14], [X(s * h * .45, l), y - .4, Z(s * h * .45, l), .04]], 12, 6), 0xffffff]); }
  add(nivalis, fuse(p), neutra(0x8fa3bd, 'rock', { vertexColors: false })); add(nivalis, fuse(alberi), ghiaccio); add(nivalis, fuse(ossa), M.bone); scatter(nivalis, G.ball(1, 1), mat(0xffffff, { kind: 'neve' }), massi);
}

/* ---------- le casse della squadra di Varga ----------
   in una stanza (u, d) oppure in un punto del mondo (x, z). Danno punti, cristalli e un po' di energia */
const PREMIO_CASSA = 12, ORE_CASSA = 40, CASSE = [
  { stanza: 3, u: 30, d: -7 }, { stanza: 3, u: 45, d: 7 }, { stanza: 3, u: 54, d: -4 }, { stanza: 4, u: 22, d: -9 }, { stanza: 4, u: 36, d: 9 }, { stanza: 4, u: 53, d: 0 },
  { mondo: 2, x: 12, z: -18 }, { mondo: 2, x: -12, z: -28 }, { mondo: 2, x: -17, z: -83 }, { mondo: 2, x: 17, z: -100 }, { mondo: 2, x: 19, z: -140 },
];
{
  const corpo = fuse([[G.box(.95, .5, .6), 0x2546c7], [G.box(1, .1, .65), 0xe6dcc6, 0, .27, 0], [G.box(.12, .56, .66), 0xe6dcc6, -.3, 0, 0], [G.box(.12, .56, .66), 0xe6dcc6, .3, 0, 0]]), m = neutra(0xffffff);
  for (const c of CASSE) {
    if (c.stanza !== undefined) { const q = STANZE[c.stanza]; [c.x, c.z] = posto(q, c.u, c.d); c.y = q.floor(c.u, c.d); } else c.y = NIV.terra(c.x, c.z);
    c.g = new T.Group(); c.g.position.set(c.x, c.y + .28, c.z); c.g.rotation.y = c.x; c.g.visible = false; cave.add(c.g); add(c.g, corpo, m); c.luce = add(c.g, G.box(.16, .1, .04), M.hot, 0, .1, .32); const s = new T.Sprite(new T.SpriteMaterial({ map: puff, color: new T.Color(0xffc27a), transparent: true, opacity: .4, depthWrite: false, blending: 2 })); s.scale.set(2, 2, 1); c.g.add(s);
  }
}
const cassaQui = (c, i) => (c.mondo || 1) == mondo && !PA.casse.has(i) && (c.stanza === undefined || H.q == STANZE[c.stanza]), casseIn = () => CASSE.filter(cassaQui);
function resetCasse(l) { PA.casse.clear(); if (Array.isArray(l)) for (const i of l) if (CASSE[i]) PA.casse.add(i); }
function stepCasse() {
  for (let i = 0; i < CASSE.length; i++) {
    const c = CASSE[i], si = c.g.visible = cassaQui(c, i); if (!si || H.down > 0 || Math.hypot(H.p.x - c.x, H.p.z - c.z) > 1.5 || Math.abs(H.p.y - c.y) > 2) continue;
    PA.casse.add(i); c.g.visible = false; guadagna(PREMIO_CASSA, true); C.ore += ORE_CASSA; heal(1); burst(cave, c.g.position, { n: 20, c: 0xffc27a, k: 3, sp: 4, up: 4, size: .07, life: .8, g: 6 }); [440, 660, 880].forEach((f, k) => setTimeout(() => tone(.2, .1, f, f, 'triangle'), k * 90));
    say(`Cassa della squadra di Varga: ${PREMIO_CASSA} punti, ${ORE_CASSA} cristalli, un’ambra dei Primi e una cella di energia. Ne restano ${CASSE.length - PA.casse.size}.`, 5); salva();
  }
}

/* ---------- i luoghi del deserto, nello stesso ordine di LUOGHI in colony.js ----------
   nemici: escono dalla sabbia quando la squadra si avvicina */
const TROVATI = [
  { nemici: ['straziatore', 'corrosivo', 'straziatore', 'straziatore'], dice: 'È il modulo di Varga, precipitato. Nella stiva restano 180 cristalli.', premio: () => { C.ore += 180; } },
  { nemici: ['corrosivo', 'corrosivo', 'straziatore', 'covatrice'], dice: 'Pietre dei Primi, puntate verso una stella. Studiarle vale 25 punti per l’Arsenale.', premio: () => guadagna(25, true) },
  { nemici: ['straziatore', 'straziatore', 'corrosivo', 'corrosivo'], dice: 'Le ossa di un Colosso grande come la base. Chi l’ha ucciso? Fra le costole ci sono 120 cristalli.', premio: () => { C.ore += 120; } },
  { nemici: ['straziatore', 'covatrice', 'straziatore'], dice: 'Una capsula di salvataggio, chiusa dall’interno. Tre soldati sono ancora vivi e si uniscono a te.', premio: q => { for (let i = 0; i < 3 && tutti() < 40; i++) { const u = recruit(q.x - 2 + i * 2, q.z + 3); u.sel = true; } } },
  { nemici: ['corrosivo', 'straziatore', 'straziatore'], dice: 'Un deposito della prima spedizione: 80 cristalli e 15 punti per l’Arsenale.', premio: () => { C.ore += 80; guadagna(15, true); } },
];
{
  const r = caso(83), p = [], scuri = [], luci = [], [A, B, D, E, F] = LUOGHI; r();
  /* il modulo spezzato in due */
  p.push([G.cyl(2.2, 2.2, 5.5, 14), 0xe6dcc6, A.x - 1.6, 1.3, A.z, Math.PI / 2, 0, .35], [G.cone(2.2, 2.6, 14), 0x2546c7, A.x + 1.6, 1.5, A.z - 4.4, -1.3, 0, .2], [G.cyl(2.2, 1.5, 2.2, 14), 0xe6dcc6, A.x + 3.4, .9, A.z + 3.2, 1.1, 0, -.7]);
  for (const s of [-1, 1]) p.push([G.box(.2, 2.6, 2.6), 0x2546c7, A.x - 1.6 + s * 2.6, 1.6, A.z + 2.6, .4, 0, s * .5]); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 3 + r() * 4, k = .3 + r() * .8; scuri.push([G.box(k * 1.7, .1, k), 0x8a8f98, A.x + Math.cos(a) * d, .15 + r() * .2, A.z + Math.sin(a) * d, r() * .6, r() * 6, r() * .6]); } luci.push([A.x + 1, 3.1, A.z - 1, .16]);
  /* il cerchio di monoliti */
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, h = 3.5 + (i * 5 % 4) * .8, x = B.x + Math.cos(a) * 5, z = B.z + Math.sin(a) * 5; scuri.push([G.box(1.1, h, .6), 0x5a6484, x, h / 2 - .2, z, i == 4 ? .5 : 0, -a + Math.PI / 2]); luci.push([x - Math.cos(a) * .36, h * .62, z - Math.sin(a) * .36, .14]); } scuri.push([G.cyl(1.4, 1.8, .8, 9), 0x5a6484, B.x, .3, B.z]); luci.push([B.x, 1.2, B.z, .4]);
  /* lo scheletro */
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const h = 4.4 - Math.abs(i - 3) * .55, x = D.x - 5.5 + i * 1.5; p.push([loft([[x, h, D.z, .3], [x + .1, h * .85, D.z + s * h * .55, .26], [x + .3, h * .35, D.z + s * h * .7, .18], [x + .5, -.4, D.z + s * h * .45, .05]], 12, 6), 0xd8c8a4]); }
  p.push([loft([[D.x - 7, 2, D.z, .2], [D.x - 3, 4.2, D.z, .45], [D.x + 2, 4.3, D.z, .45], [D.x + 6.5, 1.8, D.z, .35]], 20, 7), 0xd8c8a4], [G.ball(1.5, 2), 0xd8c8a4, D.x + 7.6, 1.1, D.z]); for (const s of [-1, 1]) p.push([loft([[D.x + 8.4, .9, D.z + s * .7, .3], [D.x + 10, .7, D.z + s * 1.1, .2], [D.x + 10.8, .2, D.z + s * .3, .03]], 8, 6), 0xd8c8a4]);
  /* la capsula e il deposito */
  p.push([G.ball(1.8, 3), 0xe6dcc6, E.x, 1.2, E.z], [G.cyl(1.9, 1.9, .35, 18), 0x2546c7, E.x, 1.2, E.z, .25, 0, .2]); luci.push([E.x, 3.1, E.z, .2]); for (let i = 0; i < 5; i++) scuri.push([G.box(.8, .08, 1.6), 0xb8503a, E.x + 2.5 + i * 1.1, .1, E.z - 1.5 - i * .9, r() * .2, r() * 6]);
  for (const [x, z, y, a] of [[-1.6, 0, .6, .1], [.3, .6, .6, -.2], [2, -.4, .6, .4], [-.6, .2, 1.8, .3], [1.2, 1.9, .6, .8]]) p.push([G.box(1.7, 1.2, 1.2), y > 1 ? 0xe8503f : 0x2546c7, F.x + x, y, F.z + z, 0, a]); p.push([G.cyl(.08, .1, 4.5, 6), 0xe6dcc6, F.x - 2.8, 2.2, F.z - 1]); luci.push([F.x - 2.8, 4.6, F.z - 1, .2]);
  add(land, fuse(p), neutra(0xffffff)); add(land, fuse(scuri), neutra(0xffffff, 'rock')); scatter(land, G.ball(1, 1), glow(COL.ice, 2.6), luci).castShadow = false;
  /* piante aliene e cristalli minuti, perché il deserto non sia vuoto */
  const rami = [], schegge = [], sacche = []; for (let i = 0; i < 230; i++) {
    const a = r() * 6.28, d = 15 + r() ** .7 * 52, x = Math.cos(a) * d, z = Math.sin(a) * d, s = .5 + r() * .9, w = r() * 6; if (LUOGHI.some(l => Math.hypot(l.x - x, l.z - z) < l.r + 1) || TANE.some(l => Math.hypot(l[0] - x, l[1] - z) < 6) || ROCCE.some(l => Math.hypot(l.x - x, l.z - z) < l.r + .5) || Math.hypot(nest.x - x, nest.z - z) < 8 || sites.some(b => Math.hypot(b.x - x, b.z - z) < b.r + 1.5) || Math.hypot(shaft.x - x, shaft.z - z) < 4) continue; const y = floorL(x, z);
    if (i % 3 == 0) for (let j = 0; j < 4; j++) rami.push([x + Math.cos(w + j * 1.6) * s * .3, y + s * .7, z + Math.sin(w + j * 1.6) * s * .3, s * .14, s * 1.7, Math.sin(w + j * 1.6) * .5, 0]); else if (i % 3 == 1) schegge.push([x, y + s * .2, z, s * .16, s * .9, r() * .5, w]); else sacche.push([x, y + s * .15, z, s * .42, s * .5, 0, w]);
  }
  scatter(land, loft([[0, -.5, 0, 1], [.3, 0, 0, .7], [-.2, .35, 0, .4], [.1, .5, 0, .05]], 7, 5), mat(0x8a2f3c, { emissive: 0xff5638, emissiveIntensity: .12 }), rami); scatter(land, G.cone(1, 1, 5), M.crystal, schegge); scatter(land, G.ball(1, 1), mat(0x6a3a5c, { kind: 'flesh', rim: 0xffa070 }), sacche);
}
function resetLuoghi(l) { PA.luoghi.clear(); PA.svegli.clear(); if (Array.isArray(l)) for (const i of l) if (LUOGHI[i]) { PA.luoghi.add(i); PA.svegli.add(i); } }
function stepLuoghi() {
  if (!crew.length || PA.luoghi.size == LUOGHI.length) return;
  for (let i = 0; i < LUOGHI.length; i++) {
    if (PA.luoghi.has(i)) continue; const q = LUOGHI[i], v = TROVATI[i]; let d = 1e9; for (const u of crew) d = Math.min(d, Math.hypot(u.x - q.x, u.z - q.z));
    if (d < q.r + 10 && !PA.svegli.has(i)) { PA.svegli.add(i); if (!Q.won) { v.nemici.forEach((k, j) => { if (foes.length >= CROWD) return; const a = j * 1.7 + i, x = q.x + Math.cos(a) * (q.r - 1), z = q.z + Math.sin(a) * (q.r - 1); rise(k, x, z); if (!land.hidden) puffAt(land, x, .4, z, { c: land.dustC, size: 2.4, grow: 2, life: .9, o: .6, vy: .8 }); }); if (view == 'colony') { say('Qualcosa si muove sotto la sabbia.', 4); shriek(.5, 1.2); } } }
    if (d < q.r) { PA.luoghi.add(i); v.premio(q); if (view == 'colony') { say(v.dice, 8); [523, 659, 784].forEach((f, k) => setTimeout(() => tone(.4, .1, f, f, 'sine'), k * 120)); burst(land, { x: q.x, y: 2, z: q.z }, { n: 24, c: COL.ice, k: 2.5, sp: 6, up: 6, size: .1, life: .9 }); } salva(); }
  }
}
