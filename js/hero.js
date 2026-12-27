// L'esploratrice: modello articolato e animazione

const HERO = (() => {
  const B = COL.bone, K = COL.cobalt, D = 0x171d22, S = 0x4a555c, ice = COL.ice, cor = COL.coral, X = Math.PI / 2;
  const ossa = [
    ['bacino', null, [0, 1, 0]], ['vita', 'bacino', [0, 1.1, 0]], ['torace', 'vita', [0, 1.3, 0]], ['testa', 'torace', [0, 1.64, -.01]],
    ['omero0', 'torace'], ['braccio0', 'torace'], ['omero1', 'torace'], ['braccio1', 'torace'],
    ['coscia0', null], ['stinco0', null], ['piede0', null], ['coscia1', null], ['stinco1', null], ['piede1', null]
  ];
  const p = [], put = (osso, g, c, m, o = {}) => p.push({ b: ossa.findIndex(q => q[0] == osso), g, c, m, ...o });

  /* bacino e vita */
  put('bacino', loft([[0, .88, 0, .06], [0, .93, 0, .145], [0, 1.02, 0, .162], [0, 1.1, 0, .14]], 8, 16), D, .5, { sc: [1.12, 1, .92] });
  put('bacino', G.tor(.158, .026, 6, 26), K, .55, { at: [0, 1.055, 0], rot: [X, 0, 0], sc: [1.12, .96, 1] });
  put('bacino', G.sph(.09), B, .3, { at: [0, .955, -.1], sc: [.85, 1.05, .55] });
  put('bacino', G.sph(.1), B, .3, { at: [0, .985, .105], sc: [1.15, .85, .5] });
  for (const s of [-1, 1]) { put('bacino', G.sph(.1), B, .3, { at: [s * .165, .975, 0], sc: [.42, 1.1, 1] }); put('bacino', G.box(.07, .07, .05), K, .5, { at: [s * .1, 1.045, .15], rot: [0, s * .5, 0] }); }
  put('vita', loft([[0, 1.05, 0, .128], [0, 1.18, 0, .122], [0, 1.34, 0, .155]], 8, 16), D, .4, { sc: [1.08, 1, .88] });
  for (const y of [1.13, 1.18, 1.23]) put('vita', G.tor(.124, .011, 6, 24), S, .7, { at: [0, y, 0], rot: [X, 0, 0], sc: [1.09, .9, 1] });

  /* torace e zaino */
  put('torace', loft([[0, 1.21, 0, .13], [0, 1.31, -.005, .198], [0, 1.44, -.005, .23], [0, 1.54, 0, .2], [0, 1.6, .005, .12], [0, 1.635, .005, .075]], 18, 22), B, .3, { sc: [1.2, 1, .84] });
  put('torace', G.sph(.165, 18, 12), K, .55, { at: [0, 1.455, -.085], sc: [1.1, .72, .74] });
  put('torace', G.cyl(.034, .034, .02, 18), ice, 0, { at: [0, 1.47, -.207], rot: [X - .12, 0, 0], glow: ice, k: 2.2 });
  put('torace', G.tor(.045, .011, 6, 20), D, .7, { at: [0, 1.47, -.204], rot: [-.12, 0, 0] });
  put('torace', G.cyl(.085, .105, .08), D, .4, { at: [0, 1.625, .003] });
  put('torace', G.box(.2, .33, .1), D, .6, { at: [0, 1.43, .2] });
  put('torace', G.box(.034, .2, .02), ice, 0, { at: [0, 1.45, .258], glow: ice, k: .85 });
  put('torace', G.box(.27, .045, .1), B, .3, { at: [0, 1.605, .165], rot: [.25, 0, 0] });
  for (const s of [-1, 1]) {
    put('torace', G.cap(.072, .19), K, .55, { at: [s * .1, 1.43, .235] });
    for (const y of [1.35, 1.51]) put('torace', G.tor(.075, .009, 6, 18), S, .8, { at: [s * .1, y, .235], rot: [X, 0, 0] });
    put('torace', G.cyl(.04, .062, .09, 14), D, .8, { at: [s * .1, 1.26, .24], rot: [.15, 0, 0] });
    put('torace', G.cyl(.05, .05, .012, 14), cor, 0, { at: [s * .1, 1.213, .233], rot: [.15, 0, 0], glow: cor, k: 1.7 });
    put('torace', G.box(.05, .2, .03), S, .7, { at: [s * .13, 1.5, -.15], rot: [-.25, 0, s * .15] });
  }

  /* testa */
  put('testa', G.sph(.15, 24, 16), B, .3, { at: [0, 1.79, -.005], sc: [.94, 1.08, 1.1] });
  put('testa', new T.SphereGeometry(.1515, 24, 8, 3.45, 2.52, 1.16, .74), D, .7, { at: [0, 1.79, -.005], sc: [.95, 1.08, 1.11] });
  put('testa', new T.SphereGeometry(.154, 24, 6, 3.62, 2.18, 1.28, .46), ice, 0, { at: [0, 1.79, -.005], sc: [.95, 1.08, 1.12], glow: ice, k: 1.8 });
  put('testa', loft([[0, 1.87, -.14, .015], [0, 1.96, -.03, .034], [0, 1.95, .09, .03], [0, 1.85, .17, .01]], 12, 8), K, .55, { sc: [.65, 1, 1] });
  put('testa', G.sph(.1), D, .5, { at: [0, 1.7, -.055], sc: [.92, .6, .95] });
  for (const s of [-1, 1]) { put('testa', G.cyl(.043, .05, .034, 16), K, .55, { at: [s * .14, 1.78, .012], rot: [0, 0, X] }); put('testa', G.cyl(.018, .018, .042, 10), cor, 0, { at: [s * .143, 1.78, .012], rot: [0, 0, X], glow: cor, k: 1.4 }); put('testa', G.box(.036, .014, .012), cor, 0, { at: [s * .05, 1.755, .158], glow: cor, k: .9 }); }

  /* braccia: sinistra con mano, destra con cannone. +Y lungo il braccio, +Z faccia esterna */
  for (const i of [0, 1]) {
    put('omero' + i, G.cap(.053, .17), D, .4, { at: [0, .135, 0] });
    put('omero' + i, loft([[0, .07, .015, .045], [0, .14, .022, .06], [0, .22, .012, .048]], 6, 12), B, .3);
    put('omero' + i, G.sph(.112, 18, 12), K, .55, { at: [0, .0, .012], sc: [1, .88, 1.05] });
    put('omero' + i, G.tor(.1, .012, 6, 24), B, .3, { at: [0, .045, .012], rot: [X, 0, 0] });
    put('omero' + i, G.box(.012, .05, .014), ice, 0, { at: [0, .0, .13], glow: ice, k: .8 });
    put('braccio' + i, G.sph(.06), K, .55);
  }
  put('braccio0', loft([[0, .01, 0, .048], [0, .07, 0, .068], [0, .17, 0, .064], [0, .25, 0, .046]], 10, 14), B, .3);
  put('braccio0', G.box(.016, .075, .012), ice, 0, { at: [0, .14, .066], glow: ice, k: 1 });
  put('braccio0', G.tor(.05, .012, 6, 18), K, .55, { at: [0, .245, 0], rot: [X, 0, 0] });
  put('braccio0', G.sph(.043), D, .4, { at: [0, .29, 0], sc: [.72, 1.15, 1] });
  for (let i = 0; i < 4; i++) put('braccio0', G.cap(.0125, .045, 3, 7), D, .4, { at: [.012, .335, -.03 + i * .02], rot: [0, 0, .5] });
  put('braccio0', G.cap(.013, .035, 3, 7), D, .4, { at: [.02, .3, .04], rot: [.6, 0, .4] });
  put('braccio1', loft([[0, 0, 0, .052], [0, .05, 0, .098], [0, .19, 0, .112], [0, .31, 0, .098], [0, .37, 0, .074], [0, .54, 0, .066]], 22, 18), B, .3);
  put('braccio1', G.tor(.106, .013, 8, 28), K, .55, { at: [0, .285, 0], rot: [X, 0, 0] });
  put('braccio1', G.tor(.1, .008, 6, 28), ice, 0, { at: [0, .085, 0], rot: [X, 0, 0], glow: ice, k: 1.5 });
  put('braccio1', G.box(.04, .26, .045), K, .55, { at: [0, .19, .112] });
  put('braccio1', G.box(.014, .16, .012), ice, 0, { at: [0, .19, .138], glow: ice, k: .9 });
  put('braccio1', G.tor(.068, .016, 8, 24), D, .8, { at: [0, .53, 0], rot: [X, 0, 0] });
  put('braccio1', G.tor(.05, .012, 6, 22), cor, 0, { at: [0, .55, 0], rot: [X, 0, 0], glow: cor, k: 2 });
  for (const s of [-1, 1]) for (const y of [.15, .2, .25]) put('braccio1', G.box(.014, .028, .06), D, .8, { at: [s * .108, y, 0] });

  /* gambe: +Z è il davanti */
  for (const i of [0, 1]) {
    const s = i ? 1 : -1;
    put('coscia' + i, loft([[0, -.03, 0, .08], [0, .1, 0, .1], [0, .28, .004, .083], [0, .45, 0, .06]], 12, 14), D, .4);
    put('coscia' + i, loft([[0, .05, .04, .035], [0, .15, .05, .068], [0, .29, .04, .06], [0, .38, .032, .028]], 9, 12), B, .3, { sc: [1.1, 1, 1] });
    put('coscia' + i, G.box(.02, .19, .075), K, .55, { at: [s * .092, .2, .005] });
    put('stinco' + i, G.sph(.066), K, .55, { at: [0, 0, .008] });
    put('stinco' + i, G.sph(.055), B, .3, { at: [0, .005, .042], sc: [1, 1.3, .7] });
    put('stinco' + i, loft([[0, .03, 0, .054], [0, .13, -.018, .08], [0, .26, -.008, .068], [0, .36, 0, .058], [0, .45, 0, .064]], 14, 14), B, .3);
    put('stinco' + i, loft([[0, .07, .042, .024], [0, .2, .046, .038], [0, .37, .04, .028]], 7, 10), K, .55);
    put('stinco' + i, G.box(.012, .1, .022), ice, 0, { at: [s * .077, .19, -.012], glow: ice, k: .9 });
    put('piede' + i, G.sph(.054), D, .5);
    put('piede' + i, loft([[0, -.05, .1, .026], [0, -.045, .05, .054], [0, -.042, -.03, .058], [0, -.058, -.12, .046], [0, -.07, -.185, .02]], 13, 12), B, .3, { sc: [1.08, 1, 1] });
    put('piede' + i, G.box(.102, .03, .28), D, .4, { at: [0, -.085, -.04] });
    put('piede' + i, G.sph(.048), K, .55, { at: [0, -.062, -.15], sc: [1.05, .72, 1] });
  }
  return { ossa, geo: forge(p) };
})();

/* misure del corpo, prima della scala */
const HR = { k: 1.06, thigh: .45, shin: .46, hipX: .105, hipY: -.03, arm: .27, shX: .272, shY: .215 };

function makeHero() {
  const g = rigged(HERO.geo, mat(0xffffff, { kind: 'suit', vertexColors: true, metalness: .4, rim: 0x5fa9bd }), HERO.ossa, 2.4), k = HR.k;
  g.scale.setScalar(k); g.B.testa.scale.setScalar(.9); g.B.torace.rotation.order = g.B.testa.rotation.order = 'YXZ';
  g.A = {
    hip: 0, hv: 0, turn: false, back: false, aim: 0, hold: 0, twist: 0, rec: 0, hurt: 0, shock: 0, inv: new T.Matrix4(), was: new T.Matrix4(), hurtX: 0, y: null, drop: 0,
    fly: false, airT: 0, air: 0, vy: 0, lead: 0, fl: [V(0, 0, 0), V(0, 0, 0)], vx: 0, vz: 0, headY: 0, headP: 0, dn: 0,
    squash: new Spring(240, 21), leanF: new Spring(120, 19), leanR: new Spring(120, 19),
    q: makeStride({ vmax: 6.5, cyc: [.95 * k, 3.3 * k], duty: [.6, .33], lift: [.1, .34], fore: .46, far: .6 * k, w: .112 * k, ankle: .1 * k, toe: .15 * k })
  };
  return g;
}

const aI = new T.Matrix4(), aM = new T.Matrix4(), aP = V(0, 0, 0), aT = V(0, 0, 0), aD = V(0, 0, 0), aS = V(0, 0, 0), aU = V(0, 0, 0), aF = V(0, 0, 0), aE = V(0, 0, 0), aW = V(0, 0, 0), aN = V(0, 0, 0), aL = V(0, 0, 0), aR = V(0, 0, 0);
const FRONT = V(0, 0, -1), RAIL = V(0, .7, -.7);

/* s: p posizione, v velocità, ground a terra?, yaw e pitch della mira, aim punto mirato, floor(x, z, y) altezza del suolo */
function animHero(g, dt, t, s) {
  const A = g.A, B = g.B, q = A.q, sp = Math.hypot(s.v.x, s.v.z);

  /* la mira si alza quando spari e si rilassa poco dopo */
  A.hold -= dt; A.aim += ((A.hold > 0 ? 1 : 0) - A.aim) * damp(A.hold > 0 ? 26 : 4.5, dt); A.rec *= Math.exp(-13 * dt); A.hurt *= Math.exp(-6 * dt); A.shock += (A.hurt - A.shock) * damp(26, dt); A.dn += ((s.down ? 1 : 0) - A.dn) * damp(7, dt);

  /* bacino: segue la corsa; mentre spari resta entro 65° dalla mira e, se serve, corre all'indietro */
  let want = A.hip;
  if (A.hurt > .12) A.turn = false;            // colpita: barcolla all'indietro senza voltare le spalle
  else if (sp > .6) {
    const m = Math.atan2(-s.v.x, -s.v.z); A.turn = false;
    if (A.aim > .25) { A.back = Math.abs(wrap(m - s.yaw)) > (A.back ? 1.4 : 1.9); want = s.yaw + clamp(wrap((A.back ? m + Math.PI : m) - s.yaw), -1.13, 1.13); } else { A.back = false; want = m; }
  } else {
    const d = Math.abs(wrap(s.yaw - A.hip)); if (A.aim > .25 && d > .7) A.turn = true; if (d < .08) A.turn = false;
    if (A.turn) want = s.yaw;
  }
  const w0 = sp > .6 ? 15 : 10; A.hv += (wrap(want - A.hip) * w0 * w0 - A.hv * 2 * w0) * dt; A.hip = wrap(A.hip + A.hv * dt);   // si gira con slancio e si ferma dolcemente

  /* radice: i gradini piccoli vengono smussati */
  if (A.y === null || Math.abs(A.y - s.p.y) > 1.2) A.y = s.p.y;
  A.y = s.ground ? A.y + (s.p.y - A.y) * damp(24, dt) : s.p.y;
  g.position.set(s.p.x, A.y, s.p.z); g.rotation.y = A.hip; g.updateMatrix(); A.was.copy(A.inv); aI.copy(g.matrix).invert(); A.inv.copy(aI);

  /* piedi: in aria raccolti, a terra seguono il passo */
  if (!s.ground) {
    if (!A.fly) {
      A.fly = true; A.airT = 0; q.feet.forEach((f, i) => A.fl[i].copy(f.a).applyMatrix4(A.was)); A.lead = A.fl[0].z < A.fl[1].z ? 0 : 1;
    }
    A.airT += dt; A.vy = s.v.y; q.mv = false;
    const dn = -clamp(s.v.y / 8.6, -1, 1), st = lerp(.4, 1, smooth(sp, 0, 4)) * (A.back ? -.6 : 1);
    q.feet.forEach((f, i) => {
      const lead = i == A.lead, y = lead ? tr(dn, -1, .3, -.3, .5, .4, .4, 1, .15) : tr(dn, -1, .12, -.3, .3, .4, .34, 1, .13), z = lead ? tr(dn, -1, -.3, 0, -.26, 1, -.2) : tr(dn, -1, .42, 0, .3, 1, .07);
      A.fl[i].lerp(aT.set(f.side * .12, y, z * st), damp(15, dt)); f.a.copy(A.fl[i]).applyMatrix4(g.matrix);
      f.pitch += ((lead ? -.35 : -1) * (dn < .55 ? 1 : .15) - f.pitch) * damp(12, dt); f.yaw = A.hip; f.on = false; f.s = 1;
    });
  } else {
    if (A.fly) { A.fly = false; if (A.airT > .1) { const hit = Math.min(9, Math.abs(A.vy)); A.squash.v -= hit * .3; s.onLand?.(hit); } }
    stepStride(q, dt, aP.set(s.p.x, A.y, s.p.z), s.v.x, s.v.z, A.hip, s.floor);
  }
  A.air += ((A.fly ? 1 : 0) - A.air) * damp(A.fly ? 14 : 18, dt);

  /* peso: inclinazione secondo velocità e accelerazione */
  const cx = Math.cos(A.hip), sx = Math.sin(A.hip), ax = dt ? (s.v.x - A.vx) / dt : 0, az = dt ? (s.v.z - A.vz) / dt : 0; A.vx = s.v.x; A.vz = s.v.z;
  const mv = smooth(sp, .4, 2) * (1 - A.air), run = q.run * mv, vf = (-sx * s.v.x - cx * s.v.z) / 6.5, vr = (cx * s.v.x - sx * s.v.z) / 6.5;
  const lf = A.leanF.step(clamp((-sx * ax - cx * az) * .005, -.2, .2) + clamp(vf, -1.2, 1.2) * .2 + (s.scatto ? .35 : 0), dt), lr = A.leanR.step(clamp((cx * ax - sx * az) * .005, -.2, .2) + vr * .1, dt);

  /* oscillazioni del passo: a = fase, m = distanza dal centro dell'appoggio sinistro */
  const a = q.phase * TAU, m = a - q.D * Math.PI, py = -(.07 + .1 * run) * Math.cos(a) * mv, pr = -.05 * Math.cos(m) * mv, idle = 1 - mv;
  const bob = Math.cos(2 * m) * lerp(.014, -.036, run) * mv, sq = clamp(A.squash.step(0, dt), -.34, .08);
  const hx = -.026 * Math.cos(m) * mv + Math.sin(t * .62) * .014 * idle * (1 - A.aim), hy = lerp(-.012, -.06, run) - A.dn * .46 - (A.sch = (A.sch || 0) + ((s.scatto ? 1 : 0) - (A.sch || 0)) * damp(s.scatto ? 26 : 9, dt)) * .3 + bob + sq + Math.sin(t * 1.7) * .003 * idle;

  const pel = B.bacino; pel.rotation.set(-lf * .45, py, pr - lr * .4); pel.position.set(hx, 1 + hy - A.drop, sq * .25); pel.updateMatrix();
  /* se una gamba non arriva a terra il bacino si abbassa, non è il piede a staccarsi */
  let drop = 0;
  if (s.ground) for (const f of q.feet) if (f.on) {
    aT.set(f.side * HR.hipX, HR.hipY, 0).applyMatrix4(pel.matrix); aL.copy(f.a).applyMatrix4(aI);
    const L = (HR.thigh + HR.shin) * .998, h2 = (aT.x - aL.x) ** 2 + (aT.z - aL.z) ** 2; drop = Math.max(drop, aT.y + A.drop - aL.y - Math.sqrt(Math.max(.04, L * L - h2)));
  }
  A.drop += (Math.min(.3, drop) - A.drop) * damp(drop > A.drop ? 34 : 9, dt); pel.position.y = 1 + hy - A.drop; pel.updateMatrix();
  q.feet.forEach((f, i) => { aW.set(f.side * .14, 0, -1); poseLeg(aI, aT.set(f.side * HR.hipX, HR.hipY, 0).applyMatrix4(pel.matrix), f, HR.thigh, HR.shin, aW, B['coscia' + i], B['stinco' + i], B['piede' + i], A.hip); });

  /* busto: contrasta il bacino nella corsa, si gira verso la mira quando spari */
  A.twist += ((clamp(wrap(s.yaw - A.hip), -1.5, 1.5) + .2) * A.aim - A.twist) * damp(20, dt);
  const pit = s.pitch * A.aim, br = Math.sin(t * 1.7) * .012 * idle;
  B.vita.rotation.set(-lf * .35, A.twist * .35 - py * .8, -pr * .6 - lr * .2);
  B.torace.rotation.set(-A.dn * .5 - lf * .3 * (1 - A.aim * .6) + pit * .45 + br + sq * .5 + A.rec * .05 + A.shock * .42, A.twist * .65 - py * 1.1 + A.shock * A.hurtX * .6, -pr * .5 - lr * .25 + A.shock * A.hurtX * .25);
  B.vita.updateMatrix(); B.torace.updateMatrix();

  /* testa: guarda dove guardi tu, finché il collo lo permette */
  const cy = A.hip + py + B.vita.rotation.y + B.torace.rotation.y, hd = wrap(s.yaw - cy);
  A.headY += ((Math.abs(hd) > 2.2 ? 0 : clamp(hd, -1.1, 1.1)) - A.headY) * damp(11, dt); A.headP += (s.pitch * .75 - pit * .45 + lf * .7 - A.headP) * damp(12, dt);
  B.testa.rotation.set(A.headP - A.dn * .5 + Math.sin(t * .9) * .02 * idle, A.headY + Math.sin(t * .43) * .06 * idle, lr * .3);

  /* braccia, nello spazio del torace */
  aM.multiplyMatrices(g.matrix, pel.matrix).multiply(B.vita.matrix).multiply(B.torace.matrix); aN.set(HR.shX, HR.shY, 0);
  aD.copy(s.aim).applyMatrix4(aM.invert()).sub(aN).normalize();
  const w = A.aim, sw = Math.cos(a) * mv, L = HR.arm, fly = A.air * (1 - w);
  // destra: il cannone
  let th = lerp(.12, .2, run) + sw * lerp(.24, .5, run) + fly * .5, be = lerp(.5, 1.15, run) + Math.max(0, sw) * .25 * run + fly * .2, ab = .15 + fly * .55;
  aU.set(Math.sin(ab), -Math.cos(th) * Math.cos(ab), -Math.sin(th) * Math.cos(ab)); aF.set(-.06, -Math.cos(th + be), -Math.sin(th + be)).normalize();
  aW.set(.34, -.78, .12).addScaledVector(aD, .45 - A.rec * .55).normalize(); aU.lerp(aW, w).normalize(); aF.lerp(aW.copy(aD).addScaledVector(UPV, A.rec * .16), w).normalize();
  aE.copy(aN).addScaledVector(aU, L); boneTo(B.omero1, aN, aE, aW.set(1, .1, 0)); aP.copy(aE).add(aF); boneTo(B.braccio1, aE, aP, RAIL);
  // punto in cui la mano sinistra sostiene il cannone
  aR.copy(aE).addScaledVector(aF, .25); aR.y -= .1; aR.x -= .05;
  // sinistra: oscilla, oppure sostiene
  aS.set(-HR.shX, HR.shY, 0); th = lerp(.06, .1, run) - sw * lerp(.36, .85, run) + fly * .4; be = lerp(.28, 1.45, run) + Math.max(0, -sw) * .3 * run + fly * .5; ab = .14 + fly * .8;
  aU.set(-Math.sin(ab), -Math.cos(th) * Math.cos(ab), -Math.sin(th) * Math.cos(ab)); aF.set(.14, -Math.cos(th + be), -Math.sin(th + be)).normalize();
  const hold = w * (1 - A.air * .5);
  aP.copy(aR); knee(aE, aS, aP, L, L + .05, aW.set(-.7, -.7, .15)); aW.subVectors(aE, aS).normalize(); aU.lerp(aW, hold).normalize();
  aE.copy(aS).addScaledVector(aU, L); aW.subVectors(aR, aE).normalize(); aF.lerp(aW, hold).normalize();
  boneTo(B.omero0, aS, aE, aW.set(-1, .1, 0)); aP.copy(aE).add(aF); boneTo(B.braccio0, aE, aP, RAIL);

  g.updateMatrixWorld(true); s.muzzle.set(0, .57, 0).applyMatrix4(B.braccio1.matrixWorld);
}
const UPV = V(0, 1, 0);
