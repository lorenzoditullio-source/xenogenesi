// Lo sciame: forma dei ragni, zampe che si appoggiano davvero, attacchi, parti, morte, pozze di acido

/* ---------- forma ---------- */
const LEG = { a: 1.05, b: 1.55 }, ARM = { falci: [.85, 1.4], palpi: [.36, .44] };
function shapeSpider(sp) {
  const F = sp.forma, c = sp.colori, k = F.spessore, n = F.zampe, X = Math.PI / 2, small = sp.leggero, parts = [];
  const ossa = [['corpo', null, [0, 1.1, -.1]], ['addome', 'corpo', [0, 1.12, .46]], ['testa', 'corpo', [0, 1.2, -.84]], ['mand0', 'testa', [-.1, 1.13, -1]], ['mand1', 'testa', [.1, 1.13, -1]]];
  const regina = F.testa == 'regina', EYE = [0, 1.52, -1.24]; if (regina) { ossa.push(['mascella', 'testa', [0, 1.02, -.84]], ['occhio', 'testa', EYE], ['palp0', 'testa', EYE], ['palp1', 'testa', EYE], ['pupilla', 'occhio', [0, 1.52, -1.54]]); ossa[3][2] = [-.27, 1.1, -.96]; ossa[4][2] = [.27, 1.1, -.96]; }
  if (F.armi) for (const i of [0, 1]) ossa.push(['braccio' + i, null], ['lama' + i, null]);
  for (let i = 0; i < n; i++) ossa.push(['femore' + i, null], ['tibia' + i, null]);
  const put = (osso, g, col, o = {}) => parts.push({ b: ossa.findIndex(q => q[0] == osso), g, c: col, m: .15, ...o });
  const lit = (osso, g, at, kk = 1.5, o = {}) => put(osso, g, 0x140806, { at, glow: c.luce, k: kk, ...o });
  const thorn = (osso, r, h, at, rot, col = c.piastra, s = 4) => put(osso, G.cone(r, h, s), col, { at, rot });

  /* torace */
  put('corpo', loft([[0, 1.04, .62, .09], [0, 1.08, .3, .3], [0, 1.15, -.18, .43], [0, 1.19, -.6, .34], [0, 1.2, -.95, .14]], small ? 8 : 16, small ? 8 : 12), c.pelle, { sc: [1.15, 1, 1] });
  if (F.testa != 'ragno') for (let i = 0; i < 4; i++) for (const s of [-1, 1])
    put('corpo', loft([[s * .1, 1.6 - i * .03, -.48 + i * .24, .03], [s * (.58 - i * .03), 1.34 - i * .03, -.5 + i * .24, .048], [s * (.44 - i * .02), .9, -.52 + i * .24, .036], [s * .1, .76, -.54 + i * .24, .008]], 9, 5), c.osso);
  else if (!small) { put('corpo', G.sph(.4, 14, 8), c.piastra, { at: [0, 1.24, -.22], sc: [1.05, .72, 1.25] }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) thorn('corpo', .035, .3, [s * .3, 1.42, -.5 + i * .3], [.6, 0, -s * .8], c.osso); }
  if (!small) for (const [z, y, h] of [[-.62, 1.5, .4], [-.26, 1.6, .55], [.1, 1.5, .45]]) thorn('corpo', .07, h * k, [0, y + h * .25, z + h * .25], [.85, 0, 0]);

  /* addome */
  const r3 = (() => { let q = 11; return () => (q = q * 16807 % 2147483647) / 2147483647; })();
  const shell = (cx, cy, cz, rx, ry, rz, low = -.15) => { const u = r3() * TAU, v = lerp(low, 1, r3()), w = Math.sqrt(1 - v * v); return [cx + Math.cos(u) * w * rx, cy + v * ry, cz + Math.sin(u) * w * rz]; };
  if (F.addome == 'coda') {
    put('addome', loft([[0, 1.08, .4, .13], [0, 1.16, .82, .36], [0, 1.18, 1.35, .45], [0, 1.3, 1.92, .3], [0, 1.66, 2.36, .12], [0, 2.1, 2.55, .05]], 24, 12), c.pelle);
    put('addome', loft([[0, 2.02, 2.54, .06], [0, 2.3, 2.5, .05], [0, 2.5, 2.2, .003]], 8, 6), c.osso);
    for (const [z, y, h] of [[.7, 1.45, .5], [1.1, 1.58, .7], [1.5, 1.6, .62], [1.9, 1.58, .4]]) { thorn('addome', .075, h, [0, y + h * .3, z + h * .26], [.8, 0, 0], c.piastra, 5); for (const s of [-1, 1]) thorn('addome', .05, h * .55, [s * .24, y - .02, z + h * .2], [.8, 0, -s * .7]); }
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) lit('addome', G.sph(.05, 8, 6), [s * (.4 - i * .04), 1.16 + i * .04, .95 + i * .27], 1.2, { sc: [.5, .6, 2.2] });
  }
  if (F.addome == 'acido') {
    put('addome', G.sph(.74, 22, 16), 0x46561c, { at: [0, 1.42, 1.18], sc: [1, .95, 1.18], glow: c.luce, k: .12 });
    for (let i = 0; i < 20; i++) { const p = shell(0, 1.42, 1.18, .68, .64, .8); lit('addome', G.sph(.09 + r3() * .16, 12, 9), p, .55 + r3() * .5); }
    for (const a of [-.9, -.3, .3, .9]) put('addome', loft([[Math.sin(a) * .25, 1.35, .42, .05], [Math.sin(a) * .85, 1.6 + Math.cos(a) * .35, .95, .035], [Math.sin(a) * .8, 1.5 + Math.cos(a) * .4, 1.6, .03], [Math.sin(a) * .15, 1.4, 2.06, .015]], 14, 5), c.piastra);
    lit('addome', G.cone(.09, .5, 7), [0, .84, 1.5], 1, { rot: [Math.PI - .3, 0, 0] });
  }
  if (F.addome == 'uova') {
    put('addome', G.sph(.98, 24, 16), 0x6a3a3c, { at: [0, 1.5, 1.42], sc: [1, .92, 1.2], glow: c.luce, k: .07 });
    for (let i = 0; i < 26; i++) { const p = shell(0, 1.5, 1.42, .9, .82, 1.08, -.35); lit('addome', G.sph(.15 + r3() * .13, 12, 9), p, .28 + r3() * .4, { sc: [1, 1.15, 1] }); }
    for (const a of [-1.5, -.9, -.3, .3, .9, 1.5]) put('addome', loft([[Math.sin(a) * .3, 1.3, .45, .09], [Math.sin(a) * 1.08, 1.5 + Math.cos(a) * .92, 1.15, .05], [Math.sin(a) * 1.02, 1.5 + Math.cos(a) * .84, 1.9, .045], [Math.sin(a) * .2, 1.3, 2.62, .02]], 16, 5), c.pelle);
    for (let i = 0; i < 16; i++) { const p = shell(0, 1.5, 1.42, .95, .88, 1.15, .1); thorn('addome', .02, .5, [p[0], p[1] + .15, p[2]], [(p[2] - 1.42) * .6, 0, -p[0] * .7], c.piastra, 3); }
  }
  if (F.addome == 'corazza') {
    put('addome', G.sph(.86, 20, 14), c.pelle, { at: [0, 1.36, 1.22], sc: [1.02, .86, 1.2] });
    for (let i = 0; i < 5; i++) { put('addome', new T.SphereGeometry(.8 - i * .07, 18, 7, 0, TAU, 0, 1.25), c.piastra, { at: [0, 1.32 + i * .02, .62 + i * .36], rot: [.55 + i * .1, 0, 0], sc: [1.18, 1.05, .8] }); for (const s of [-1, 0, 1]) thorn('addome', .085, .7 - Math.abs(s) * .2, [s * .52, 2.05 - Math.abs(s) * .25 - i * .07, .8 + i * .38], [.75, 0, -s * .6], c.osso, 5); }
  }
  if (F.addome == 'liscio') { put('addome', G.sph(.52, 12, 9), c.pelle, { at: [0, 1.2, .98], sc: [1, .9, 1.2] }); lit('addome', G.sph(.3, 10, 7), [0, 1.42, 1.1], .6, { sc: [.8, .75, 1.3] }); for (let i = 0; i < 6; i++) { const p = shell(0, 1.2, .98, .48, .44, .58, .1); thorn('addome', .025, .4, [p[0], p[1] + .12, p[2]], [(p[2] - .98), 0, -p[0]], c.piastra, 3); } }

  /* testa */
  if (F.testa == 'teschio') {
    put('testa', loft([[0, 1.95, .2, .02], [0, 1.72, -.28, .13], [0, 1.44, -.78, .26], [0, 1.33, -1.22, .24], [0, 1.28, -1.62, .13], [0, 1.18, -1.88, .02]], 22, 12), c.piastra);
    put('testa', loft([[0, 1.14, -.82, .14], [0, 1.04, -1.12, .1], [0, 1, -1.4, .03]], 8, 8), 0x5a1a1c);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) thorn('testa', .024, .17 + (i % 3) * .08, [s * (.18 - i * .019), 1.12, -1.18 - i * .1], [Math.PI + .15, 0, s * .12], c.osso);
    lit('testa', G.sph(.12, 10, 8), [0, 1.17, -1.12], 1.5);
    [[.13, 1.44, -1.52, .038], [.2, 1.47, -1.3, .045], [.235, 1.43, -1.08, .032], [.09, 1.4, -1.7, .026]].forEach(([x, y, z, r]) => [-1, 1].forEach(s => lit('testa', G.sph(r, 8, 6), [s * x, y, z], 3)));
    if (F.corona) for (let i = -3; i <= 3; i++) put('testa', loft([[i * .08, 1.62, -.45, .05], [i * .24, 2.05 - Math.abs(i) * .07, .0, .04], [i * .36, 2.6 - Math.abs(i) * .16, .25, .003]], 8, 5), c.osso);
  } else if (regina) {
    /* cranio, sopracciglio e zigomi d'osso, un solo grande occhio chiuso da palpebre dentate, fauci sotto */
    put('testa', loft([[0, 1.9, .16, .05], [0, 1.78, -.28, .27], [0, 1.62, -.7, .4], [0, 1.54, -1.02, .4], [0, 1.52, -1.2, .32]], 22, 18), c.piastra, { sc: [1.14, 1, 1] });
    put('testa', G.tor(.36, .075, 9, 30), c.pelle, { at: [0, 1.52, -1.22], sc: [1.1, 1, 1.6] });
    for (const s of [-1, 1]) {
      put('testa', loft([[s * .7, 2.16, -.7, .02], [s * .5, 2.02, -1.12, .085], [s * .26, 1.88, -1.42, .1], [s * .02, 1.75, -1.56, .075]], 16, 9), c.osso);
      put('testa', loft([[s * .56, 1.72, -.86, .03], [s * .52, 1.42, -1.1, .07], [s * .34, 1.21, -1.36, .06], [s * .16, 1.13, -1.72, .02]], 14, 8), c.osso);
    }
    put('testa', loft([[0, 1.3, -.96, .26], [0, 1.14, -1.34, .235], [0, 1.05, -1.66, .15], [0, .98, -1.92, .02]], 18, 12), c.piastra, { sc: [1.3, 1, 1] });
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) thorn('testa', .03, .22 + (i % 3) * .1, [s * (.29 - i * .028), .99 - i * .006, -1.06 - i * .095], [Math.PI + .12, 0, s * .16], c.osso);
    for (const [x, y, z, r] of [[.41, 1.7, -1.04, .052], [.5, 1.52, -.94, .046], [.45, 1.33, -1.02, .04], [.33, 1.24, -1.2, .034]]) for (const s of [-1, 1]) lit('testa', G.sph(r, 10, 8), [s * x, y, z], 3);
    for (let i = -4; i <= 4; i++) { const k = Math.abs(i); put('testa', loft([[i * .1, 1.8, -.4, .07], [i * .25, 2.3 - k * .07, -.12, .055], [i * .36, 3.05 - k * .24, .12 + k * .05, .004]], 11, 6), c.osso); }
    put('mascella', loft([[0, 1, -.8, .2], [0, .87, -1.14, .19], [0, .83, -1.48, .11], [0, .9, -1.76, .015]], 14, 10), c.pelle, { sc: [1.25, 1, 1] }); lit('mascella', G.sph(.17, 14, 10), [0, 1.02, -1.02], 1, { sc: [1.2, .8, 1.3] }); put('mascella', loft([[0, .98, -1, .1], [0, .98, -1.34, .075], [0, 1.03, -1.66, .02]], 10, 8), 0x7a1c1c, { glow: c.luce, k: .12 });
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) thorn('mascella', .026, .2 + (i % 2) * .1, [s * (.24 - i * .03), 1 - i * .005, -1.02 - i * .1], [-.1, 0, -s * .14], c.osso);
    put('occhio', G.sph(.29, 40, 28), 0x3c0a08, { at: EYE }); put('occhio', G.sph(.263, 40, 28), 0x2a0804, { at: [0, 1.52, -1.277], glow: 0xff3208, k: .55 }); put('occhio', G.sph(.2143, 40, 28), 0x3a1404, { at: [0, 1.52, -1.332], glow: 0xffa020, k: .95 });
    put('pupilla', loft([[0, 1.71, -1.478, .003], [0, 1.62, -1.522, .026], [0, 1.52, -1.54, .036], [0, 1.42, -1.522, .026], [0, 1.33, -1.478, .003]], 14, 9), 0, { m: 1 });
    for (const i of [0, 1]) {   // palpebre: i denti dell'una stanno fra quelli dell'altra
      put('palp' + i, new T.SphereGeometry(.335 - i * .008, 28, 10, 0, TAU, 0, X), c.pelle, { at: EYE, rot: [i ? Math.PI : 0, 0, 0] });
      for (let j = i ? -3.5 : -4; j <= 4; j++) { const a = j * .3, h = .2 - Math.abs(j) * .018, s = i ? 1 : -1; thorn('palp' + i, .032, h, [Math.sin(a) * .345, 1.52 + s * (h / 2 - .02), -1.24 - Math.cos(a) * .345], [i ? 0 : Math.PI, 0, 0], c.osso, 5); }
    }
  } else {
    put('testa', G.sph(.31, small ? 10 : 16, small ? 7 : 12), c.piastra, { at: [0, 1.22, -1.06], sc: [1.12, .86, 1] });
    [[.095, 1.27, -1.35, .078], [.23, 1.31, -1.24, .052], [.13, 1.43, -1.17, .04], [.27, 1.4, -1.03, .034]].slice(0, small ? 2 : 4).forEach(([x, y, z, r]) => [-1, 1].forEach(s => lit('testa', G.sph(r, small ? 6 : 10, small ? 5 : 8), [s * x, y, z], 2.6)));
  }

  /* mandibole: aperte di lato nei teschi, cheliceri con zanne nei ragni */
  for (const i of [0, 1]) {
    const s = i ? 1 : -1, x = s * .1, y = 1.13, z = -1, b = 'mand' + i;
    if (regina) { put(b, loft([[s * .27, 1.1, -.94, .15], [s * .66, .98, -1.24, .14], [s * .66, .9, -1.78, .095], [s * .24, .9, -2.26, .012]], 18, 9), c.pelle); for (let j = 0; j < 7; j++) thorn(b, .034, .34, [s * (.55 - j * .035), .92, -1.34 - j * .115], [0, 0, s * (1.5 - j * .04)], c.osso); continue; }
    if (F.testa == 'teschio') { put(b, loft([[x, y, z, .1], [x + s * .24, y - .08, z - .3, .1], [x + s * .22, y - .13, z - .7, .065], [x + s * .02, y - .14, z - 1.05, .01]], 14, 8), c.pelle); for (let j = 0; j < 6; j++) thorn(b, .026, .25, [x + s * (.17 - j * .016), y - .09, z - .33 - j * .11], [0, 0, s * (1.5 - j * .05)], c.osso); }
    else { put(b, loft([[x, y + .06, z - .16, .1], [x + s * .05, y - .1, z - .4, .125], [x + s * .04, y - .27, z - .48, .08]], 7, 8), c.pelle); put(b, loft([[x + s * .04, y - .24, z - .48, .055], [x + s * .06, y - .46, z - .55, .04], [x, y - .74, z - .38, .003]], 7, 6), c.osso); }
  }

  /* armi: da disegnare lungo +Y, con +Z verso l'esterno */
  if (F.armi == 'falci') for (const i of [0, 1]) {
    put('braccio' + i, loft([[0, 0, 0, .13], [0, .35, .05, .12], [0, .85, 0, .09]], 8, 8), c.pelle); put('lama' + i, G.sph(.12, 10, 8), c.piastra);
    put('lama' + i, loft([[0, 0, 0, .09], [0, .4, .16, .085], [0, .9, .14, .055], [0, 1.4, -.14, .004]], 14, 6), c.osso, { sc: [.55, 1, 1.25] });
    for (let j = 0; j < 5; j++) thorn('lama' + i, .02, .13, [0, .25 + j * .2, .02 + Math.sin(j * .7) * .08], [-X, 0, 0], c.osso, 3);
  }
  if (F.armi == 'palpi') for (const i of [0, 1]) { put('braccio' + i, loft([[0, 0, 0, .055], [0, .2, .03, .05], [0, .36, 0, .045]], 5, 6), c.pelle); put('lama' + i, loft([[0, 0, 0, .048], [0, .25, .04, .06], [0, .44, 0, .012]], 6, 6), c.piastra); }

  /* zampe */
  const legs = [], ang = n == 8 ? [.5, 1.12, 1.86, 2.6] : [.72, 1.55, 2.45], sg = small ? 5 : 9, sd = small ? 5 : 7;
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1, j = i >> 1, a = ang[j], R1 = (n == 8 ? [1.95, 1.7, 1.7, 2] : [1.8, 1.62, 1.9])[j] * (F.addome == 'uova' ? 1.05 : 1);
    legs.push({ s, j, hip: [s * .3, 1.06, -.42 + j * (n == 8 ? .27 : .4)], rest: [s * Math.sin(a) * R1, -Math.cos(a) * R1 - .05], off: ((j + (s > 0 ? 1 : 0)) % 2) * .5 + j * .035 });
    put('femore' + i, loft([[0, 0, 0, .1 * k], [0, .3, .06, .1 * k], [0, .75, .05, .07 * k], [0, LEG.a, 0, .072 * k]], sg, sd), c.pelle);
    if (!small) { for (const y of [.35, .62, .88]) thorn('femore' + i, .028 * k, .26, [0, y, .13 * k], [X - .5, 0, 0]); put('tibia' + i, G.sph(.092 * k, 9, 7), c.piastra); for (const y of [.2, .5]) thorn('tibia' + i, .024 * k, .22, [0, y, .13 * k], [X + .4, 0, 0]); }
    put('tibia' + i, loft([[0, 0, 0, .075 * k], [0, .35, .08, .078 * k], [0, .85, .05, .05 * k], [0, 1.12, .025, .036 * k]], sg, sd), c.piastra);
    put('tibia' + i, loft([[0, 1.06, .03, .038 * k], [0, 1.3, .01, .026 * k], [0, LEG.b, 0, .003]], small ? 3 : 5, sd), c.osso);
  }
  return { ossa, geo: forge(parts), legs, h: 1.1, cyc: n == 8 ? 1.9 : 2.1, arm: ARM[F.armi], sac: F.addome == 'acido' || F.addome == 'uova', skull: F.testa != 'ragno', eye: regina };
}

/* ---------- nascita e riserva: i corpi si riusano ---------- */
const den = {};
function spawnSpider(sc, kind, x, y, z, yaw = 0, surf = () => 0) {
  const s = SPECIE[kind], K = s.K ??= shapeSpider(s), c0 = s.colori;
  const m = (den[kind] ??= []).pop() || rigged(K.geo, mat(0xffffff, { kind: 'chitin', vertexColors: true, metalness: .15, rim: c0.bordo, crack: c0.crepe, burn: s.pozza ? 0x9cf020 : 0xff5a20 }), K.ossa, 3.4);
  m.visible = m.castShadow = true; sc.add(m); const u = m.material.u; u.uDie.value = u.uHit.value = 0; u.uPulse.value = 1;
  m.B.addome.scale.setScalar(1);
  return {
    kind, s, K, m, u, sc, S: s.scala, h: K.h * s.scala, x, y, z, yaw, roll: 0, vx: 0, vy: 0, vz: 0, w: 0, surf, hp: s.vita, age: 0, seed: Math.random() * 50, ph: Math.random(),
    act: '', at: 0, done: false, cd: Math.random(), rage: 0, look: null, air: false, was: false, hit: 0, dead: 0, curl: 0, swell: 0, brood: s.figli ? s.figli.dopo : 0, kids: 0,
    hy: 0, hp2: 0, tw: 0, tv: 0, gy: 0, gp: 0, gr: 0, px: new Spring(170, 13), pz: new Spring(170, 13), sac: new Spring(130, 8), tail: 0, lx: 0, lz: 0, th: 0, eg: 0, fly: 0, beat: 0, busy: 0, reach: 0, ny: new Ease(), np: new Ease(), dip: new Ease(), om: 9, fall: 0, yp: 0, soft: 0, pose: new Float32Array(9), pose0: new Float32Array(9), mix: 1, prev: '', pa: 0,
    legs: K.legs.map(() => ({ a: V(NaN, 0, 0), from: V(0, 0, 0), l: V(0, 0, 0), s: 1, d: .2, ox: 0, oz: 0 }))
  };
}
/* dopo un cambio di visuale le zampe si riappoggiano dove si trova il corpo */
const replant = c => { c.legs[0].a.x = NaN; c.lx = c.vx; c.lz = c.vz; };
function releaseSpider(c) { c.sc.remove(c.m); den[c.kind].push(c.m); c.gone = true; }
/* durata delle azioni: preparazione, colpo, fine */
const BITE = { up: .4, hit: .5, end: .95 }, CROUCH = .38, SCREAM = .8, BIRTH = { out: .55, end: 1.1 }, ACTS = { colpo: BITE.end, urlo: SCREAM, parto: BIRTH.end };
/* avvia un'azione: lead = istante del colpo, dur = durata (se manca vale quella comune) */
const act = (c, name, lead = 0, dur = ACTS[name] ?? Infinity) => { c.act = name; c.at = 0; c.done = false; c.lead = lead; c.dur = dur; };

/* ---------- movimento verso un punto: gira con velocità limitata, accelera e frena ---------- */
function steer(c, dt, wx, wz, face, rate = 5) {
  const y0 = c.yaw; c.yaw = wrap(turnTo(c.yaw, face, rate * dt)); c.w += ((dt ? wrap(c.yaw - y0) / dt : 0) - c.w) * damp(14, dt);
  const k = damp(9, dt); c.vx += (wx - c.vx) * k; c.vz += (wz - c.vz) * k; c.x += c.vx * dt; c.z += c.vz * dt;
}

/* ---------- animazione ---------- */
function clockSpider(c, dt) { c.age += dt; c.at += dt; c.hit = Math.max(0, c.hit - dt * 7); if (c.at > c.dur) c.act = ''; }
const sI = new T.Matrix4(), sF = V(0, 0, 0), sH = V(0, 0, 0), sO = V(0, 0, 0), sT = V(0, 0, 0), sL = V(0, 0, 0), sK = V(0, 0, 0);
function animSpider(c, dt, t) {
  clockSpider(c, dt); if (c.sc.hidden) return;
  const { K, m, S, s } = c, B = m.B, h = c.h, n = K.legs.length, cr = Math.cos(c.roll), sr = Math.sin(c.roll), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), up = cr >= 0 ? 1 : -1;
  m.position.set(c.x + sr * cy * h, c.y + h - cr * h, c.z - sr * sy * h); m.rotation.set(0, c.yaw, c.roll); m.scale.setScalar(S); m.updateMatrix(); sI.copy(m.matrix).invert();

  /* azioni → pose */
  let raise = 0, lunge = 0, crouch = 0, jaw = 0, pitch = 0, blade = 0, birth = 0; const a = c.at;
  if (c.act == 'colpo') { blade = tr(a, 0, 0, .3, 1, BITE.up, 1, BITE.hit, -1, .62, -1, BITE.end, 0); lunge = Math.max(0, -blade) * .5 - Math.max(0, blade) * .22; pitch = blade * (K.skull ? .2 : .34); raise = K.arm && K.skull ? 0 : tr(a, 0, 0, .3, 1, BITE.up, 1, BITE.hit, .12, BITE.end, 0); jaw = tr(a, 0, 0, .35, .6, BITE.hit, -.1, BITE.end, 0); }
  if (c.act == 'carica') { crouch = smooth(a, 0, .22); lunge = -.25 * crouch; pitch = -.12 * crouch; jaw = crouch * .4; }
  if (c.act == 'urlo') { const k = tr(a, 0, 0, .2, 1, .6, 1, SCREAM, 0); raise = k; blade = k * .8; pitch = k * .3; jaw = k * .75 + Math.sin(t * 60) * .05 * k; }
  if (c.act == 'parto') { birth = tr(a, 0, 0, .4, 1, BIRTH.out, 1.25, .7, .3, BIRTH.end, 0); crouch = birth * .35; pitch = -birth * .22; }
  /* mosse della Matriarca: P è l'istante del colpo, E la fine; limp = stordita, scrape = raspa il terreno prima della carica */
  let limp = 0, scrape = 0; const P = c.lead, E = c.dur;
  if (c.act == 'falciata') { blade = tr(a, 0, 0, P * .5, 1, P - .13, 1.15, P, -1.08, P + .45, -1, E, 0); lunge = Math.max(0, -blade) * .55 - Math.max(0, blade) * .42; pitch = blade * .24; jaw = tr(a, 0, 0, P * .5, .75, P, .1, E, 0); }
  if (c.act == 'sputo') { const k = tr(a, 0, 0, P * .75, 1, E - .5, 1, E, 0), u = (a - P + .1) / MOSSE.sputo.ogni, sh = u > 0 && u < Math.round((E - P - .55) / MOSSE.sputo.ogni) ? Math.sin(Math.PI * u) ** 2 : 0; pitch = k * .2 - sh * .24; lunge = -k * .3 + sh * .4; jaw = k * (.6 + sh * .4); raise = k * .55; birth = sh * .25; }
  if (c.act == 'rincorsa') { scrape = smooth(a, 0, .3); crouch = scrape * .7; lunge = -.35 * scrape; pitch = -.08 * scrape; jaw = scrape * .5 + Math.sin(t * 50) * .04 * scrape; blade = -.22 * scrape; }
  if (c.act == 'corsa') { crouch = .45; lunge = .2; pitch = -.1; blade = -.4; jaw = .9; }
  if (c.act == 'stordita') { limp = tr(a, 0, 0, .16, 1, E - .6, 1, E, 0); crouch = limp * .9; jaw = limp * .4; pitch = (Math.sin(t * 2.3) * .05 - .1) * limp; }
  if (c.act == 'grido') { const k = tr(a, 0, 0, .35, 1, E - .45, 1, E, 0); raise = k; blade = k * .8; pitch = k * .24; jaw = k + Math.sin(t * 55) * .06 * k; lunge = -.1 * k; }
  if (c.act == 'slancio') { crouch = tr(a, 0, 0, P * .75, 1, P, .2); pitch = .1 * crouch; blade = -.2 * crouch; }
  if (c.act == 'agonia') { const k = 1 - smooth(a, 2, 3.4); raise = (.5 + .5 * Math.sin(t * 6.1)) * k; blade = Math.sin(t * 4.7) * k; pitch = Math.sin(t * 3.9) * .22 * k; jaw = .75 + Math.sin(t * 31) * .12; crouch = smooth(a, 1.4, 3.3) * 1.5; limp = .7; }

  /* fra un'azione e l'altra si passa in un attimo ma mai di colpo, anche quando una viene interrotta */
  const G = Math.max(1, Math.sqrt(S)), ps = c.pose; if (c.act != c.prev || a < c.pa) { c.pose0.set(ps); c.mix = 0; c.prev = c.act; } c.pa = a;
  if ((c.mix = Math.min(1, c.mix + dt / (.16 * G))) < 1) { const e = smooth(c.mix, 0, 1), f = i => lerp(c.pose0[i], ps[i], e); ps[0] = raise; ps[1] = lunge; ps[2] = crouch; ps[3] = jaw; ps[4] = pitch; ps[5] = blade; ps[6] = birth; ps[7] = limp; ps[8] = scrape; raise = f(0); lunge = f(1); crouch = f(2); jaw = f(3); pitch = f(4); blade = f(5); birth = f(6); limp = f(7); scrape = f(8); }
  ps[0] = raise; ps[1] = lunge; ps[2] = crouch; ps[3] = jaw; ps[4] = pitch; ps[5] = blade; ps[6] = birth; ps[7] = limp; ps[8] = scrape; c.fly += ((c.air ? 1 : 0) - c.fly) * damp(12 / G, dt);

  /* zampe */
  const sp = Math.hypot(c.vx, c.vz), prog = sp + Math.abs(c.w) * S * .9, live = !c.dead, moving = prog > .25, D = .56; let hit = 1;
  if (c.legs[0].a.x !== c.legs[0].a.x) c.legs.forEach((l, i) => { const r = K.legs[i]; l.a.set(r.rest[0], 0, r.rest[1]).applyMatrix4(m.matrix); l.a.y = c.surf(l.a.x, l.a.z); });
  if (!c.air && live) {
    if (c.was) {   // atterraggio: il corpo prosegue la caduta, affonda sulle zampe e risale
      c.legs.forEach(l => { l.s = 0; l.d = .09 * G; l.from.copy(l.a); }); const v = Math.min(0, c.fall) / S; c.dip.x -= Math.max(0, -v * dt - (c.yp - c.y) / S); c.dip.v = v; c.om = Math.max(9 / G, -v / .92); c.soft = 1; hit = 0;
    }
    const cyc = K.cyc * S * lerp(.62, 1, Math.min(1, sp / s.velocita)) * clamp(sp / s.velocita / 1.6, 1, 1.35); c.ph = (c.ph + prog * dt / cyc) % 1;
    const lead = moving ? D * cyc / Math.max(prog, .5) * .5 * smooth(prog, .25, 1.4) : 0, stay = damp(12 / G, dt), ya = c.yaw + clamp(c.w * lead, -.5, .5), ca = Math.cos(ya), sa = Math.sin(ya); let busy = 0; for (const l of c.legs) if (l.s < 1) busy++;
    c.legs.forEach((l, i) => {   // ox, oz: appoggio previsto rispetto al corpo; cambia con continuità anche a passo iniziato
      const r = K.legs[i], lx = r.rest[0] * S * up, lz = r.rest[1] * S, ox = c.vx * lead + lx * ca + lz * sa, oz = c.vz * lead - lx * sa + lz * ca, e0 = Math.hypot(l.a.x - c.x - ox, l.a.z - c.z - oz); if (l.s == 0) { l.ox = ox; l.oz = oz; }
      if (l.s >= 1 && (moving ? (c.ph + r.off) % 1 > D && e0 > .16 * S : e0 > .34 * S && busy < 2 || Math.random() < dt * .1 && i < 2) || l.s >= 1 && e0 > 1.5 * S) { l.s = 0; l.from.copy(l.a); l.d = moving ? clamp((1 - D) * cyc / prog, .06, .3 * Math.max(1, Math.sqrt(S) * .8)) : .2 * G; l.ox = ox; l.oz = oz; busy++; }
      if (l.s < 1) { l.s = Math.min(1, l.s + dt / l.d); l.ox += (ox - l.ox) * stay; l.oz += (oz - l.oz) * stay; const e = smooth(l.s, 0, 1), x = c.x + l.ox, z = c.z + l.oz; l.a.set(lerp(l.from.x, x, e), lerp(l.from.y, c.surf(x, z), e) + Math.sin(Math.PI * l.s) * .42 * S * up, lerp(l.from.z, z, e)); if (l.s >= 1) c.onStep?.(l.a, i); }
      l.l.copy(l.a).applyMatrix4(sI);
    });
  } else { const near = !live ? 0 : c.reach || (c.vy < 0 ? 1 - clamp((c.y - (c.surf0 || c.surf)(c.x, c.z)) / (1.2 * S), 0, 1) : 0); c.legs.forEach((l, i) => {   // in aria: protese in avanti nel balzo, larghe nella caduta, tese verso il suolo che si avvicina; da morto si accartocciano
    const r = K.legs[i], f = r.j / (n / 2 - 1), k = c.curl, j = k ? Math.sin(t * 37 + i * 2.1) * .16 * c.twitch : Math.sin(t * 24 + i) * .06;
    sT.set(r.rest[0] * lerp(.8, .9, f), lerp(1.15, .45, f) + (c.vy < 0 ? -.2 : .1), r.rest[1] * lerp(1.15, 1.25, f) + lerp(-.3, .3, f)); if (k) sT.lerp(sK.set(r.s * (.24 + f * .1), .08 + (i % 3) * .1, r.hip[2] * 1.2), k); sT.y += j; sT.x += j * .6;
    if (near) sT.lerp(sK.set(r.rest[0], 0, r.rest[1]), near); l.l.lerp(sT, damp(k ? 9 : 14 / G, dt)); l.a.copy(l.l).applyMatrix4(m.matrix); l.s = 1;
  }); }
  c.was = c.air; c.yp = c.y; if (c.air) c.fall = c.vy; c.soft *= Math.exp(-7 / G * dt);

  /* corpo: media delle zampe, respiro, oscillazione, contraccolpi */
  let gy = 0, gp = 0, gr = 0; if (!c.air && live) c.legs.forEach((l, i) => { const r = K.legs[i], y = Math.min(l.l.y, .5); gy += y / n; gp -= y * r.rest[1]; gr += y * r.rest[0]; });
  const q = damp(10, dt), on = 1 - c.soft; c.gy += (gy * on - c.gy) * q; c.gp += (clamp(gp / n * .45, -.4, .4) * on - c.gp) * q; c.gr += (clamp(gr / n * .45, -.4, .4) * on - c.gr) * q;
  const mv = Math.min(1, prog / 2.5) * (c.air ? 0 : 1), w = c.ph * TAU, br = Math.sin(t * 2.1 + c.seed), ax = dt ? (c.vx - c.lx) / dt : 0, az = dt ? (c.vz - c.lz) / dt : 0; c.lx = c.vx; c.lz = c.vz;
  const acc = clamp((-sy * ax - cy * az) * .01, -.25, .25), fx = c.px.step(-acc * .5, dt), fz = c.pz.step(0, dt), sac = c.sac.step(clamp(-acc * 1.6, -.4, .4), dt), b = B.corpo;
  b.position.set(b.home.x + Math.sin(w) * .06 * mv, b.home.y + c.gy * .85 + Math.cos(w * 2) * .035 * mv + br * .018 - crouch * .42 - (live ? 0 : .02) + c.dip.step(0, c.om, dt * hit), b.home.z - lunge);
  b.rotation.set(c.gp + pitch + fx + Math.sin(w * 2 + .6) * .03 * mv, Math.sin(w) * .05 * mv, c.gr + fz + Math.sin(w + 1) * .045 * mv + limp * (.13 + Math.sin(t * 1.9) * .07), 'YXZ'); b.updateMatrix();

  /* addome: segue in ritardo, si gonfia */
  c.tail += (clamp(-c.w * .16, -.45, .45) - c.tail) * damp(5, dt); c.eg += ((s.figli && live ? 1 - smooth(c.brood, .4, 2.2) : 0) - c.eg) * damp(9 / G, dt); const A = B.addome, eg = c.eg; c.beat += dt * (3 + eg * 9);
  A.rotation.set(sac + br * .035 + birth * .5 + (K.sac ? Math.sin(t * 5.3 + c.seed) * .015 : 0), c.tail + Math.sin(w) * -.07 * mv, 0);
  const pu = K.sac ? 1 + Math.sin(c.beat + c.seed) * (.018 + eg * .05) + eg * .1 + c.swell + sac * .15 : 1 + br * .015; A.scale.set(pu * (1 - birth * .16), pu * (1 - birth * .1), pu * (1 + birth * .1));
  c.u.uPulse.value = (1 + (c.scop > 0 ? 2.4 + Math.sin(t * 22) : 0) + (c.lid || 0) * (.8 + .3 * Math.sin(t * 17)) + eg * 1.2 * (.6 + .4 * Math.sin(t * 14)) + Math.max(0, c.swell) * 4) * (live || c.swell > 0 ? 1 : Math.max(.12, 1 - c.dead * .8)); c.u.uHit.value = c.hit;

  /* testa: fissa la preda, con scatti improvvisi */
  let hy = Math.sin(t * .8 + c.seed) * .3, hp = Math.sin(t * 1.3 + c.seed) * .1;
  if (c.look && live) { sL.copy(c.look).applyMatrix4(sI); hy = Math.atan2(-sL.x, -sL.z - .8); if (Math.abs(hy) > 2.3) hy = Math.abs(hy) * (c.hy < 0 ? -1 : 1); hy = clamp(hy, -.95, .95);   /* preda alle spalle: resta girata dalla stessa parte */ hp = clamp(Math.atan2(sL.y - 1.2, Math.hypot(sL.x, sL.z)), -.6, .7); }
  if (t > c.tw) { c.tw = t + .8 + Math.random() * 4; c.tv = (Math.random() - .5) * 1.3; } c.tv *= Math.exp(-7 * dt); c.th += (c.tv - c.th) * damp(40 / G, dt);
  c.hy = c.ny.step(hy, 19 / G, dt); c.hp2 = c.np.step(hp, 19 / G, dt); B.testa.rotation.set(c.hp2 - pitch * .7 + jaw * (K.eye ? .06 : .22) + limp * (Math.sin(t * 2.1) * .12 - .14), c.hy + limp * Math.sin(t * 1.4) * .25, c.th * (K.eye ? .3 : 1) + Math.sin(t * .6 + c.seed) * .12 * (1 - c.rage) + limp * Math.sin(t * 1.7) * .3, 'YXZ');
  if (K.eye) {   // fauci, palpebre, occhio che segue la preda anche quando la testa resta indietro
    const L = c.lid || 0; B.mascella.rotation.x = -.05 - jaw * .8; B.palp0.rotation.x = .05 + L * 1.32; B.palp1.rotation.x = -.05 - L * 1.12;
    B.occhio.rotation.set(clamp(hp - c.hp2, -.35, .35) - limp * .3 * Math.sin(t * 3.1), clamp(hy - c.hy, -.5, .5) + limp * Math.sin(t * 5) * .4 + Math.sin(t * 23) * .03 * L, 0, 'YXZ'); B.pupilla.scale.x = 1 + limp * 1.6 + c.hit * 1.2 + Math.sin(t * 3) * .12;
  }
  const o = .06 + c.rage * .2 + jaw + Math.max(0, Math.sin(t * 3 + c.seed)) * .1 + (c.rage ? Math.sin(t * 26 + c.seed) * .035 : 0);
  if (K.skull) { B.mand0.rotation.set(0, o, 0); B.mand1.rotation.set(0, -o, 0); } else { B.mand0.rotation.set(o * .9, o * .45, 0); B.mand1.rotation.set(o * .9 + Math.sin(t * 9 + c.seed) * .06, -o * .45, 0); }

  /* zampe e armi nello spazio del corpo */
  c.legs.forEach((l, i) => {
    const r = K.legs[i]; sF.copy(l.l); if (raise && r.j == 0 && live) sF.lerp(sT.set(r.s * .75, 2.35 + Math.sin(t * 22 + i) * .07, -1.75), raise); if (scrape && r.j == 0) { const u = t * 13 + i * Math.PI; sF.z += (Math.sin(u) * .4 - .15) * scrape; sF.y += Math.max(0, Math.cos(u)) * .5 * scrape; }
    sH.set(r.hip[0] - b.home.x, r.hip[1] - b.home.y, r.hip[2] - b.home.z).applyMatrix4(b.matrix); sO.set(r.s * .42, 1, (r.j - (n / 2 - 1) / 2) * .16); knee(sK, sH, sF, LEG.a, LEG.b, sO); boneTo(B['femore' + i], sH, sK, sO); boneTo(B['tibia' + i], sK, sF, sO);
  });
  if (K.arm) c.busy += dt * lerp(1.7, 7, c.rage); if (K.arm) for (const i of [0, 1]) {
    const e = i ? 1 : -1, g = c.busy + i * 2.4 + c.seed, [A1, A2] = K.arm;
    if (K.skull) {
      sH.set(e * .36, .2, -.42).applyMatrix4(b.matrix); sF.set(e * (.5 + Math.sin(g) * .06), .72 + Math.sin(g * .9) * .14 + c.rage * .28, -1.75 - Math.cos(g) * .1); if (blade > 0) sF.lerp(sT.set(e * 1.05, 2.75, -1.25), blade); else sF.lerp(sT.set(e * .14, .12, -(c.tz || 2.7)), -blade);
      if (c.fly > .01) sF.lerp(sT.set(e * .8, 1.7, -2.2), .8 * c.fly); if (c.curl) sF.lerp(sT.set(e * .3, .5, -.9), c.curl); sO.set(e * .75, .9, .5);
    } else { sH.set(e * .2, .02, -.95).applyMatrix4(b.matrix); sF.set(e * .26, .72 + Math.sin(g * 2.3) * .1, -1.62 + Math.cos(g * 1.7) * .08); sO.set(e * .7, .8, -.3); }
    knee(sK, sH, sF, A1, A2, sO); boneTo(B['braccio' + i], sH, sK, sO); boneTo(B['lama' + i], sK, sF, sO);
  }
}

/* colpo subito: lampo, contraccolpo nella direzione del tiro */
function flinch(c, dx, dz, k = 1) { c.hit = Math.max(c.hit, Math.min(1, k * .85)); const f = -Math.sin(c.yaw) * dx - Math.cos(c.yaw) * dz, r = Math.cos(c.yaw) * dx - Math.sin(c.yaw) * dz; c.px.v += f * 2.6 * k; c.pz.v -= r * 2.6 * k; c.sac.v += 2.2 * k; }

/* ---------- morte: slow rallenta tutto per i corpi enormi ---------- */
const corpses = [];
function killSpider(c, near = 1) {
  c.dead = .001; c.hp = 0; c.act = ''; c.side = Math.abs(c.roll) > 1.5 ? Math.sign(c.roll) : Math.random() < .5 ? -1 : 1; c.twitch = 1; c.look = null; c.vx = c.vz = 0; c.rest = 0; c.burst = !!c.s.pozza;
  if (!c.air && c.roll == 0 && !c.burst) c.vy = 3.2; corpses.push(c); if (near) shriek(.55 * near * (c.s.leggero ? .5 : 1), c.s.leggero ? 2.6 : 1.5 / Math.sqrt(c.S));
}
function stepCorpses(dt0, t) {
  for (let i = corpses.length; i--;) {
    const c = corpses[i], dt = dt0 * (c.slow || 1), fl = c.surf0 ? c.surf0(c.x, c.z) : c.surf(c.x, c.z); c.dead += dt;
    if (c.burst && c.y <= fl + .02 && c.roll == 0) {   // il corrosivo si gonfia e scoppia
      c.y = fl; c.pop = (c.pop || 0) + dt; c.swell = smooth(c.pop, 0, .45) * .75; c.x += (Math.random() - .5) * .05; c.pz.v += (Math.random() - .5) * 3;
      if (c.pop > .5) { c.burst = false; c.swell = -.72; c.dead = .3; splash(c); }
      animSpider(c, dt, t); continue;
    }
    const low = c.burst ? fl : fl + .5 * c.S - c.h, air = c.y > low + .01;
    c.vy -= 22 * dt; c.y += c.vy * dt;
    if (c.y <= low) { if (!c.rest) { c.rest = c.dead; if (c.vy < -4) { thud(c); c.vy *= -.22; } else c.vy = 0; } else c.vy = 0; c.y = low; }
    const goal = c.burst ? 0 : c.side * Math.PI * .94; c.roll += (goal - c.roll) * damp(air ? 7 : 9, dt); if (Math.abs(goal - c.roll) < .03) c.roll = goal; c.air = true; c.curl = c.burst ? 0 : smooth(c.dead, .1, .7); c.twitch = Math.max(0, 1 - c.dead / 1.5);
    const k = smooth(c.dead, 1.5, 3.1); c.u.uDie.value = k; if (k > .45) c.m.castShadow = false;
    if (k > .05 && k < .9 && Math.random() < dt * 26) burst(c.sc, { x: c.x + (Math.random() - .5) * 1.6 * c.S, y: c.y + c.h * .7, z: c.z + (Math.random() - .5) * 1.6 * c.S }, { n: 1, c: c.s.pozza ? COL.acid : COL.coral, k: 3, sp: .5, up: 1.4, size: .035, life: 1.1, g: -1.2 });
    animSpider(c, dt, t); if (k >= 1) { releaseSpider(c); corpses.splice(i, 1); }
  }
}
const near01 = c => c.sc.ear && !c.sc.hidden ? clamp(1 - Math.hypot(c.x - c.sc.ear.x, c.z - c.sc.ear.z) / c.sc.earR, 0, 1) * (c.sc.earV ?? 1) : 0;
function thud(c) { const v = near01(c); if (v) noise(.25, .5 * v * Math.min(1, c.S), 220 / c.S, 45, 1, 'lowpass'); puffAt(c.sc, c.x, c.y + .3, c.z, { c: c.sc.dustC, size: 1.6 * c.S, grow: 2, life: .7, o: .3 }); }

/* ---------- parto ---------- */
function stepBrood(c, dt, alive, room, birth) {
  const f = c.s.figli; if (!f) return; if (c.act != 'parto' || c.done) c.brood -= dt;
  if (c.brood < BIRTH.out && c.act != 'parto') { if (alive >= f.massimo || room <= 0) c.brood = BIRTH.out + .6; else { act(c, 'parto'); const v = near01(c); if (v) { noise(.7, .35 * v, 500, 1500, 5); tone(.8, .1 * v, 90, 260); } } }
  if (c.act == 'parto' && c.at > BIRTH.out && !c.done) {
    c.done = true; c.brood = f.dopo; const bx = c.x + Math.sin(c.yaw) * 2.1 * c.S, bz = c.z + Math.cos(c.yaw) * 2.1 * c.S, y = c.y + 1 * c.S, v = near01(c);
    for (let i = 0; i < Math.min(f.quanti, room, f.massimo - alive); i++) { const a = c.yaw + Math.PI + (i - (f.quanti - 1) / 2) * .9 + (Math.random() - .5) * .3, k = birth(f.specie, bx, y, bz, a); k.mother = c; k.air = true; k.vy = 4.2 + Math.random() * 1.5; k.vx = -Math.sin(a) * 3.6; k.vz = -Math.cos(a) * 3.6; }
    burst(c.sc, { x: bx, y, z: bz }, { n: 22, c: 0xff8a4a, k: 1.2, sp: 4, up: 4, size: .09, life: .7 }); puffAt(c.sc, bx, y, bz, { c: 0xff7a30, size: 1.6 * c.S, life: .5, o: .5, add: true });
    if (v) { noise(.35, .8 * v, 1100, 160, 2, 'lowpass'); clicks(.4 * v, 1.8); }
  }
}

/* ---------- pozze di acido ---------- */
const POOLS = { n: 12 };
function makePools(sc, ground) {
  const N = 9, A = 30, idx = []; for (let j = 0; j < N; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i; idx.push(a, a + 1, a + A + 1, a + 1, a + A + 2, a + A + 1); }
  sc.pools = Array.from({ length: POOLS.n }, () => {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * (A + 1) * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array((N + 1) * (A + 1) * 3), 3)); g.setIndex(idx);
    const m = add(sc, g, mat(0x26380a, { kind: 'pool' })); m.castShadow = false; m.visible = false; m.frustumCulled = false;
    return { m, N, A, t: 0, life: 0, r: 0, now: 0, x: 0, z: 0, y: 0 };
  }); sc.poolG = ground;
}
function openPool(sc, x, z, r, life) {
  const q = sc.pools.find(p => !p.m.visible) || sc.pools.reduce((a, b) => a.life - a.t < b.life - b.t ? a : b), p = q.m.geometry.attributes.position, n = q.m.geometry.attributes.normal, R1 = r * 1.4;
  for (let j = 0, k = 0; j <= q.N; j++) for (let i = 0; i <= q.A; i++, k++) { const a = i / q.A * TAU, d = j / q.N * R1, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; p.setXYZ(k, X, sc.poolG(X, Z) + .07, Z); n.setXYZ(k, 0, 1, 0); }
  p.needsUpdate = n.needsUpdate = true; Object.assign(q, { x, z, y: sc.poolG(x, z), r, t: 0, life, now: 0, mio: 0 }); q.m.material.u.uHit.value = 0; q.m.visible = true; return q;
}
function stepPools(sc, dt) {
  for (const q of sc.pools) if (q.m.visible) {
    q.t += dt; if (q.t > q.life) { q.m.visible = false; q.now = 0; continue; }
    const k = (1 - Math.pow(1 - Math.min(1, q.t / .7), 3)) * smooth(q.life - q.t, 0, 1.3); q.now = q.r * k; q.m.material.u.uPool.value.set(q.x, q.z, Math.max(.001, q.now * 1.12)); q.m.material.u.uPulse.value = 3 - 2 * smooth(q.t, 0, .6);
    if (Math.random() < dt * 9 * k) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * q.now * .8; burst(sc, { x: q.x + Math.cos(a) * d, y: q.y + .12, z: q.z + Math.sin(a) * d }, { n: 2, c: q.mio ? 0xff7a20 : COL.acid, k: q.mio ? 3 : 1.6, sp: .5, up: q.mio ? 3.4 : 1.7, size: .06, life: .6, g: 5 }); }
    if (Math.random() < dt * 2.2 * k) puffAt(sc, q.x + (Math.random() - .5) * q.now, q.y + .3, q.z + (Math.random() - .5) * q.now, { c: q.mio ? 0xff8a30 : 0x9fc040, size: 1.1, grow: 2.2, life: q.mio ? .8 : 1.8, o: q.mio ? .4 : .16, vy: q.mio ? 1.6 : .8, add: !!q.mio });
  }
}
const inPool = (sc, x, z, m = 0) => sc.pools.find(q => q.m.visible && !q.mio && q.now > .4 && Math.hypot(x - q.x, z - q.z) < q.now * .94 + m);
function splash(c) {
  const p = c.s.pozza, v = near01(c), y = c.y + c.h; openPool(c.sc, c.x, c.z, p.raggio, p.durata);
  burst(c.sc, { x: c.x, y, z: c.z }, { n: 54, c: COL.acid, k: 1.1, sp: 6.5, up: 6, size: .085, life: .9, g: 15 }); burst(c.sc, { x: c.x, y, z: c.z }, { n: 14, c: c.s.colori.pelle, sp: 5, up: 5, size: .17, life: 1, g: 15 });
  for (let i = 0; i < 4; i++) puffAt(c.sc, c.x + Math.random() - .5, y + Math.random() * .4, c.z + Math.random() - .5, { c: 0xa8d428, size: 1.8, grow: 2.4, life: .8 + Math.random() * .5, o: .4, vy: 1 }); puffAt(c.sc, c.x, y, c.z, { c: 0xc8f02c, size: 5, grow: 1.4, life: .25, o: .8, add: true });
  c.sc.onSplash?.(c); if (v) { noise(.5, 1 * v, 1600, 120, 1, 'lowpass'); noise(.18, .7 * v, 700, 2400, 2); noise(3, .1 * v, 5200, 3200, .7, 'highpass'); }
}
