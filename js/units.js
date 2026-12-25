// Truppe ed edifici della colonia

/* ---------- truppe: fante e camminatore ---------- */
const UNIT = {
  fante: { k: 1.15, thigh: .42, shin: .42, hipX: .1, hipY: 0, hip: .92, tors: 1.04, ankle: .09, toe: .13, w: .11, vmax: 6, cyc: [.8, 2.5], duty: [.6, .38], lift: [.09, .24], bend: -1, turn: 11, tip: [.17, .27, -.98], arm: [0, 1.38, -.02], radius: 2 },
  camminatore: { k: 1.15, thigh: .92, shin: 1, hipX: .5, hipY: 0, hip: 1.82, tors: 2.02, ankle: .2, toe: .42, w: .52, vmax: 4.4, cyc: [1.7, 3.3], duty: [.64, .54], lift: [.22, .42], bend: 1, turn: 4, tip: [.82, .1, -1.45], arm: [0, 2.35, 0], radius: 4 }
};
const UGEO = {};
function unitShape(kind) {
  if (UGEO[kind]) return UGEO[kind];
  const u = UNIT[kind], B = COL.bone, K = COL.cobalt, D = 0x171d22, S = 0x4a555c, ice = COL.ice, cor = COL.coral, X = Math.PI / 2, p = [], big = kind == 'camminatore';
  const ossa = [['bacino', null, [0, u.hip, 0]], ['torace', 'bacino', [0, u.tors, 0]], ['testa', 'torace', [0, big ? 2.55 : 1.5, 0]], ['arma', 'torace', u.arm], ['coscia0', null], ['stinco0', null], ['piede0', null], ['coscia1', null], ['stinco1', null], ['piede1', null]];
  const put = (osso, g, c, m, o = {}) => p.push({ b: ossa.findIndex(q => q[0] == osso), g, c, m, ...o }), lit = (osso, g, c, k, at, rot) => put(osso, g, D, 0, { at, rot, glow: c, k });
  if (!big) {
    put('bacino', G.sph(.17, 12, 8), D, .4, { at: [0, .92, 0], sc: [1.05, .8, .85] }); put('bacino', G.tor(.16, .03, 6, 18), K, .5, { at: [0, .99, 0], rot: [X, 0, 0] });
    put('torace', loft([[0, 1, 0, .13], [0, 1.15, -.01, .22], [0, 1.32, -.01, .245], [0, 1.43, 0, .15], [0, 1.48, 0, .08]], 12, 14), B, .3, { sc: [1.12, 1, .85] });
    put('torace', G.box(.34, .4, .18), K, .5, { at: [0, 1.24, .25] }); for (const s of [-1, 1]) { put('torace', G.cyl(.045, .045, .36, 10), D, .7, { at: [s * .11, 1.26, .36] }); lit('torace', G.box(.05, .03, .02), cor, 1.6, [s * .11, 1.05, .35]); }
    lit('torace', G.box(.14, .045, .02), ice, 1.4, [0, 1.3, -.215]);
    put('testa', G.sph(.17, 16, 12), K, .5, { at: [0, 1.6, 0], sc: [.95, 1.02, 1.08] }); lit('testa', G.box(.25, .075, .08), ice, 1.7, [0, 1.61, -.135]); put('testa', G.box(.05, .07, .27), B, .3, { at: [0, 1.755, .02], rot: [.06, 0, 0] });
    // braccia e fucile, un pezzo solo che si alza in mira
    for (const s of [-1, 1]) put('arma', G.sph(.135, 12, 9), B, .3, { at: [s * .3, 1.38, 0], sc: [1, .9, 1.05] });
    put('arma', loft([[.31, 1.34, 0, .075], [.36, 1.14, .04, .07], [.27, 1.13, -.2, .06], [.18, 1.18, -.3, .05]], 12, 9), D, .4); put('arma', loft([[-.31, 1.34, 0, .075], [-.34, 1.17, -.12, .07], [-.14, 1.12, -.42, .06], [.1, 1.15, -.55, .05]], 12, 9), D, .4);
    put('arma', G.box(.09, .15, .62), D, .8, { at: [.17, 1.23, -.38] }); put('arma', G.box(.06, .12, .2), B, .3, { at: [.17, 1.2, -.02] }); put('arma', G.cyl(.032, .038, .34, 10), S, .8, { at: [.17, 1.24, -.82], rot: [X, 0, 0] }); lit('arma', G.box(.095, .04, .26), ice, 1.5, [.17, 1.27, -.45]); lit('arma', G.cyl(.024, .024, .03, 8), cor, 2.4, [.17, 1.24, -.995], [X, 0, 0]);
  } else {
    put('bacino', G.cap(.3, .5), D, .6, { at: [0, 1.82, 0], rot: [0, 0, X] }); put('bacino', G.cyl(.34, .42, .26, 16), S, .7, { at: [0, 2.02, 0] });
    put('torace', G.cap(.5, .55, 6, 16), B, .3, { at: [0, 2.42, .05], rot: [X, 0, 0], sc: [1.1, 1, .92] }); put('torace', G.box(.95, .3, .75), K, .5, { at: [0, 2.78, .28] }); put('torace', G.box(.7, .5, .3), D, .6, { at: [0, 2.4, .72] });
    for (const s of [-1, 1]) { lit('torace', G.cyl(.1, .1, .05, 12), cor, 1.6, [s * .2, 2.42, .88], [X, 0, 0]); put('torace', G.cyl(.06, .06, .5, 8), S, .7, { at: [s * .36, 3.05, .4] }); put('torace', G.sph(.27, 14, 10), K, .5, { at: [s * .68, 2.42, 0] }); }
    lit('testa', G.sph(.3, 18, 12), ice, .85, [0, 2.52, -.42]); put('testa', G.tor(.31, .045, 6, 24), B, .3, { at: [0, 2.52, -.42], rot: [0, 0, 0] }); put('testa', G.box(.1, .12, .5), K, .5, { at: [0, 2.85, -.3], rot: [.25, 0, 0] });
    for (const s of [-1, 1]) { put('arma', G.cyl(.17, .2, .75, 16), B, .3, { at: [s * .82, 2.4, -.18], rot: [X, 0, 0] }); put('arma', G.cyl(.1, .13, .8, 14), D, .8, { at: [s * .82, 2.4, -.85], rot: [X, 0, 0] }); put('arma', G.tor(.12, .035, 6, 18), S, .8, { at: [s * .82, 2.4, -1.24] }); lit('arma', G.cyl(.075, .075, .03, 12), cor, 2.4, [s * .82, 2.4, -1.25], [X, 0, 0]); lit('arma', G.box(.05, .05, .4), ice, 1.3, [s * .82, 2.59, -.2]); }
  }
  for (const i of [0, 1]) {
    const s = i ? 1 : -1, q = big ? 2.1 : 1, a = u.thigh, b = u.shin;
    put('coscia' + i, loft([[0, -.02, 0, .085 * q], [0, a * .35, 0, .105 * q], [0, a, 0, .062 * q]], 7, 10), big ? B : D, big ? .3 : .4); put('coscia' + i, G.box(.03 * q, a * .5, .14 * q), K, .5, { at: [s * .095 * q, a * .45, 0] });
    put('stinco' + i, G.sph(.075 * q, 12, 8), K, .5); put('stinco' + i, loft([[0, .02, 0, .06 * q], [0, b * .35, -.012 * q, .085 * q], [0, b * .8, 0, .06 * q], [0, b, 0, .065 * q]], 8, 10), big ? D : B, .3); if (big) put('stinco' + i, G.cyl(.07, .07, .7, 10), S, .8, { at: [0, .45, .17] });
    put('piede' + i, G.sph(.06 * q, 10, 7), D, .5); put('piede' + i, G.box(.13 * q, .075 * q, (big ? .42 : .3) * (big ? 1.7 : 1)), K, .5, { at: [0, -u.ankle + .045 * q, big ? -.06 : -.045] }); if (big) for (const e of [-1, 1]) put('piede' + i, G.cone(.1, .34, 5), D, .7, { at: [e * .14, -.12, -.5], rot: [-X, 0, 0] });
  }
  return UGEO[kind] = { ossa, geo: forge(p) };
}
function makeUnit(kind) {
  const u = UNIT[kind], s = unitShape(kind), g = rigged(s.geo, mat(0xffffff, { kind: 'suit', vertexColors: true, metalness: .4, rim: 0x5fa9bd }), s.ossa, u.radius), k = u.k; g.scale.setScalar(k);
  const r = g.ring = add(g, new T.RingGeometry(kind == 'fante' ? .72 : 1.35, kind == 'fante' ? .83 : 1.5, 40), new T.MeshBasicMaterial({ color: 0xbff7ff, side: 2, transparent: true, opacity: .8, depthWrite: false }), 0, .12, 0, -Math.PI / 2); r.castShadow = r.receiveShadow = false;
  g.A = { u, hip: 0, aim: 0, tw: 0, rec: 0, drop: 0, vx: 0, vz: 0, lean: new Spring(110, 17), q: makeStride({ vmax: u.vmax, cyc: u.cyc.map(x => x * k), duty: u.duty, lift: u.lift.map(x => x * k), w: u.w * k, ankle: u.ankle * k, toe: u.toe * k, far: (u.thigh + u.shin) * .68 * k }) }; return g;
}
const uI = new T.Matrix4(), uP = V(0, 0, 0), uH = V(0, 0, 0), uO = V(0, 0, 0), uL = V(0, 0, 0);
/* u: x, z, vx, vz, face (verso della mira oppure null), out (bocca dell'arma, aggiornata qui) */
function animUnit(u, dt, t, floor) {
  const g = u.g, A = g.A, B = g.B, n = A.u, q = A.q, k = n.k, sp = Math.hypot(u.vx, u.vz), y = floor(u.x, u.z), aim = u.face != null && !u.dead;
  let want = A.hip; if (sp > .5) { const m = Math.atan2(-u.vx, -u.vz), back = aim && Math.abs(wrap(m - u.face)) > 1.9; want = back ? m + Math.PI : m; } else if (aim && Math.abs(wrap(u.face - A.hip)) > .8) want = u.face;
  A.hip = wrap(turnTo(A.hip, A.hip + wrap(want - A.hip) * damp(n.turn, dt), n.turn * dt)); A.aim += ((aim ? 1 : 0) - A.aim) * damp(aim ? 14 : 4, dt); A.rec *= Math.exp(-12 * dt);
  g.position.set(u.x, y, u.z); g.rotation.set(0, A.hip, 0); if (u.dead) { const f = smooth(u.dead, 0, .55); g.rotation.set(f * 1.45, A.hip, f * u.side * .5, 'YXZ'); g.position.y += Math.sin(f * 3.1) * .25 + f * .2 - smooth(u.dead, 2, 3.4) * 1.4; }
  g.updateMatrix(); uI.copy(g.matrix).invert(); stepStride(q, dt, uP.set(u.x, y, u.z), u.vx, u.vz, A.hip, floor);
  if (u.dead) q.feet.forEach((f, i) => { f.a.set(n.w * (i ? 1.3 : -1.1), n.ankle + smooth(u.dead, .1, .5) * (i ? .5 : .15), i ? -.3 : .12).applyMatrix4(g.matrix); f.yaw = A.hip; f.pitch = -.4; });
  const cy = Math.cos(A.hip), sy = Math.sin(A.hip), ax = dt ? (u.vx - A.vx) / dt : 0, az = dt ? (u.vz - A.vz) / dt : 0; A.vx = u.vx; A.vz = u.vz;
  const mv = smooth(sp, .3, 1.6), run = q.run * mv, ph = q.phase * TAU, m = ph - q.D * Math.PI, lf = A.lean.step(clamp((-sy * ax - cy * az) * .006, -.2, .2) + (-sy * u.vx - cy * u.vz) / n.vmax * .13, dt), idle = 1 - mv, br = Math.sin(t * 1.8 + u.x) * .012 * idle;
  const p = B.bacino, py = -.08 * Math.cos(ph) * mv; p.rotation.set(-lf * .4, py, -.05 * Math.cos(m) * mv); p.position.set(-.02 * Math.cos(m) * mv, n.hip - lerp(.02, .055, run) * (n.hip / .92) + Math.cos(2 * m) * lerp(.012, -.03, run) * (n.hip / .92) * mv - A.drop, 0); p.updateMatrix();
  let drop = 0; if (!u.dead) for (const f of q.feet) if (f.on) { uH.set(f.side * n.hipX, n.hipY, 0).applyMatrix4(p.matrix); uL.copy(f.a).applyMatrix4(uI); const L = (n.thigh + n.shin) * .998, h2 = (uH.x - uL.x) ** 2 + (uH.z - uL.z) ** 2; drop = Math.max(drop, uH.y + A.drop - uL.y - Math.sqrt(Math.max(.02, L * L - h2))); }
  A.drop += (Math.min(n.hip * .3, drop) - A.drop) * damp(drop > A.drop ? 34 : 9, dt); 
  q.feet.forEach((f, i) => poseLeg(uI, uH.set(f.side * n.hipX, n.hipY, 0).applyMatrix4(p.matrix), f, n.thigh, n.shin, uO.set(f.side * .12, 0, n.bend), B['coscia' + i], B['stinco' + i], B['piede' + i], A.hip));
  A.tw += (clamp(aim ? wrap(u.face - A.hip) : 0, -1.7, 1.7) - A.tw) * damp(n.turn, dt);
  B.torace.rotation.set(-lf * .6 + br + A.rec * .07, A.tw - py * 1.8, .04 * Math.cos(m) * mv); B.testa.rotation.set(lf * .5, Math.sin(t * .5 + u.z) * .35 * idle * (1 - A.aim), 0);
  const low = 1 - A.aim, sw = Math.sin(ph) * .1 * run; if (n.bend < 0) B.arma.rotation.set(-.5 * low + sw * low + A.rec * .12, .42 * low + sw, 0); else B.arma.rotation.set(-.22 * low, 0, 0); B.arma.position.z = B.arma.home.z + A.rec * (n.bend < 0 ? .06 : .22);
  g.material.u.uHit.value = u.hit = Math.max(0, (u.hit || 0) - dt * 5); g.updateMatrixWorld(true); u.shot = !u.shot; u.out.set(n.bend > 0 && u.shot ? -n.tip[0] : n.tip[0], n.tip[1] - (n.bend < 0 ? .41 : .05), n.tip[2]).applyMatrix4(B.arma.matrixWorld);
}

/* ---------- edifici ---------- */
const torus = (r, t, a = 6, b = 40, arc) => new T.TorusGeometry(r, t, a, b, arc);
const build = {
  hub() {
    const g = new T.Group(); add(g, G.cyl(4.3, 5, 1.1, 12), M.bone, 0, .55, 0); add(g, G.cyl(3.5, 3.9, .7, 12), M.dark, 0, 1.4, 0); add(g, torus(3.62, .07, 6, 48), M.ice, 0, 1.45, 0, 1.57);
    add(g, new T.SphereGeometry(3.1, 36, 14, 0, 7, 0, 1.57), M.bone, 0, 1.6, 0); add(g, torus(2.72, .13, 8), M.cobalt, 0, 3.1, 0, 1.57);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047, x = Math.sin(a), z = Math.cos(a); add(g, torus(3.14, .13, 6, 14, 1.4), M.cobalt, 0, 1.6, 0, 0, a, 0); add(g, G.box(1.7, 1.7, 2.1), M.bone, x * 4.7, .85, z * 4.7, 0, a);
      add(g, G.box(1.9, .25, 2.3), M.cobalt, x * 4.7, 1.75, z * 4.7, 0, a); add(g, G.box(1, .5, .08), i % 2 ? M.ice : M.coral, x * 5.77, .95, z * 5.77, 0, a); add(g, G.cyl(.07, .1, 1.6 + i % 3 * .5, 8), M.dark, x * 4.5, 2.6, z * 4.5);
    }
    add(g, G.cyl(.55, .85, 1.3), M.cobalt, 0, 5, 0); add(g, G.cyl(.05, .12, 3, 8), M.dark, 0, 6.9, 0); add(g, G.ball(.42), M.ice, 0, 5.9, 0); add(g, G.ball(.13), M.coral, 0, 8.4, 0); return g;
  },
  extractor() {
    const g = new T.Group(); add(g, G.cyl(1.5, 1.8, .35, 8), M.dark, 0, .17, 0);
    for (let i = 0; i < 3; i++) { const a = i * 2.094, x = Math.sin(a), z = Math.cos(a); add(g, loft([[x * 1.7, 0, z * 1.7, .2], [x * 1.5, 1.8, z * 1.5, .15], [x * .6, 3.3, z * .6, .17]], 10, 8), M.bone); }
    add(g, G.cyl(.7, .95, .9), M.cobalt, 0, 3.3, 0); add(g, torus(.85, .06, 6, 28), M.ice, 0, 3.2, 0, 1.57); g.spin = add(g, G.cone(.55, 2.7, 6), M.dark, 0, 1.6, 0, Math.PI); add(g, G.ball(.2), M.coral, 0, 3.95, 0); return g;
  },
  barracks() {
    const g = new T.Group(); add(g, G.box(6, .4, 4.8), M.dark, 0, .2, 0); add(g, G.cyl(2, 2.1, 5.2, 28), M.bone, 0, 1.5, 0, 0, 0, Math.PI / 2); add(g, G.box(5, 1.5, 4), M.bone, 0, .95, 0);
    for (const x of [-2.4, 0, 2.4]) add(g, torus(2.1, .17, 8, 28, Math.PI), M.cobalt, x, 1.5, 0, 0, Math.PI / 2);
    add(g, G.box(2, 1.6, .3), M.dark, -1.2, 1, 2.05); add(g, G.box(2, .1, .1), M.coral, -1.2, 1.9, 2.2); for (const x of [.7, 1.3, 1.9]) add(g, G.box(.4, .3, .08), M.ice, x, 1.3, 2.04); for (const x of [-1.5, 1.5]) add(g, G.cyl(.25, .3, 1), M.dark, x, 3.7, -.4); return g;
  },
  turret() {
    const g = new T.Group(); add(g, G.cyl(1, 1.45, .8, 8), M.bone, 0, .4, 0); add(g, G.cyl(.5, .7, .7), M.dark, 0, 1.1, 0);
    const h = g.head = new T.Group(); h.position.y = 1.8; g.add(h); add(h, G.cap(.48, .4), M.cobalt, 0, 0, 0, Math.PI / 2); add(h, G.box(.5, .08, .3), M.coral, 0, .42, -.2);
    const c = g.guns = new T.Group(); h.add(c); for (const x of [-.36, .36]) { add(c, G.cyl(.1, .14, 1.7), M.dark, x, .05, -1, Math.PI / 2); add(c, G.cyl(.15, .15, .22), M.bone, x, .05, -1.8, Math.PI / 2); } return g;
  },
  militare() { const g = build.turret(); g.scale.setScalar(2.2); return g; },
  scientifica() {
    const g = new T.Group(); add(g, G.cyl(1.9, 2.4, 2.6, 10), M.bone, 0, 1.3, 0); add(g, torus(2.1, .06), M.ice, 0, 1.9, 0, 1.57); add(g, G.cyl(.2, .5, 2.4), M.cobalt, 0, 3.8, 0);
    add(g, new T.SphereGeometry(2.7, 32, 8, 0, 7, 0, 1), mat(COL.bone, { side: 2, kind: 'metal', metalness: .4 }), 0, 6.6, .9, 2.4); add(g, G.ball(.35), M.ice, 0, 6.4, 1.6); return g;
  },
  simbiosi() {
    const g = new T.Group(), l = [];
    for (let i = 0; i < 9; i++) { const a = i * .7, r = 1 + (i % 3) * .7; l.push([loft([[Math.sin(a) * 1.7, 0, Math.cos(a) * 1.7, .35], [Math.sin(a + .8) * .6, 1.7, Math.cos(a + .8) * .6, .4], [Math.sin(a + 1.6) * .5, 3.4, Math.cos(a + 1.6) * .5, .25], [Math.sin(a + 2) * r, 4.6 + i % 3 * .5, Math.cos(a + 2) * r, .06]], 20, 8), 0x7a3040]); add(g, G.ball(.32 + (i % 3) * .13), M.coral, Math.sin(a + 2) * r, 4.8 + i % 3 * .5, Math.cos(a + 2) * r); }
    add(g, fuse(l), M.flesh); return g;
  }
};
