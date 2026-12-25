// Forme: primitive, tubi organici, fusione di pezzi, corpi con scheletro

const G = {
  box: (x, y, z) => new T.BoxGeometry(x, y, z),
  cyl: (a, b, h, s = 20) => new T.CylinderGeometry(a, b, h, s),
  ball: (r, d = 3) => new T.IcosahedronGeometry(r, d),
  sph: (r, w = 14, h = 10) => new T.SphereGeometry(r, w, h),
  cone: (r, h, s = 7) => new T.ConeGeometry(r, h, s),
  cap: (r, h, a = 4, b = 12) => new T.CapsuleGeometry(r, h, a, b),
  tor: (r, t, a = 8, b = 26, arc = Math.PI * 2) => new T.TorusGeometry(r, t, a, b, arc)
};
const M = {
  bone: mat(COL.bone, { kind: 'metal', metalness: .35 }), cobalt: mat(COL.cobalt, { kind: 'metal', metalness: .55 }), dark: mat(0x1b2329, { kind: 'metal', metalness: .8 }),
  coral: glow(COL.coral, 2.2), acid: glow(COL.acid, 1.8), ice: glow(COL.ice, 2.4), bolt: glow(COL.ice, 5), hot: glow(COL.coral, 6), maw: glow(0xff2a10, 1.5),
  crystal: mat(COL.crystal, { emissive: 0x0b6f80, emissiveIntensity: .8, roughness: .12, metalness: .2, flatShading: true }),
  flesh: mat(0xffffff, { kind: 'flesh', vertexColors: true, metalness: .15 })
};

function add(p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o;
}
/* tante copie della stessa forma: [x, y, z, larghezza, altezza, rx, ry] */
function scatter(p, g, m, list) {
  const o = new T.InstancedMesh(g, m, list.length), d = new T.Object3D();
  list.forEach((a, i) => { d.position.set(a[0], a[1], a[2]); d.scale.set(a[3], a[4] ?? a[3], a[3]); d.rotation.set(a[5] || 0, a[6] || 0, 0); d.updateMatrix(); o.setMatrixAt(i, d.matrix); });
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; p.add(o); return o;
}

/* tubo organico lungo una curva: punti [x, y, z, raggio]. L'attributo lt ricorda a che punto della curva siamo (0..1) */
function loft(pts, seg = 20, sides = 10) {
  const c = new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2]))), f = c.computeFrenetFrames(seg), P = [], I = [], L = [], n = pts.length - 1;
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, o = c.getPoint(t), k = Math.min(n - 1, Math.floor(t * n)), r = lerp(pts[k][3], pts[k + 1][3], smooth(t * n - k, 0, 1)), N = f.normals[i], B = f.binormals[i];
    for (let j = 0; j <= sides; j++) {
      const a = (j % sides) / sides * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r;
      P.push(o.x + N.x * x + B.x * y, o.y + N.y * x + B.y * y, o.z + N.z * x + B.z * y); L.push(t);
      if (i < seg && j < sides) { const q = i * (sides + 1) + j; I.push(q, q + 1, q + sides + 1, q + 1, q + sides + 2, q + sides + 1); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('lt', new T.Float32BufferAttribute(L, 1)); g.setIndex(I); g.computeVertexNormals();
  // chiude la cucitura fra primo e ultimo lato
  const q = g.attributes.normal, u = V(0, 0, 0), v = V(0, 0, 0);
  for (let i = 0; i <= seg; i++) { const a = i * (sides + 1), b = a + sides; u.fromBufferAttribute(q, a).add(v.fromBufferAttribute(q, b)).normalize(); q.setXYZ(a, u.x, u.y, u.z); q.setXYZ(b, u.x, u.y, u.z); }
  return g;
}

/* fonde più pezzi colorati in una geometria ferma: [geometria, colore, x, y, z, rx, ry, rz] */
function fuse(parts) {
  const P = [], N = [], C = [], c = new T.Color();
  for (const [g0, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of parts) {
    const g = (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z)), p = g.attributes.position;
    c.set(col); for (const v of p.array) P.push(v); for (const v of g.attributes.normal.array) N.push(v); for (let i = 0; i < p.count; i++) C.push(c.r, c.g, c.b);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}

/* Fonde i pezzi di un corpo animato in una sola geometria: ogni pezzo segue il suo osso.
   { g, b: indice osso, c: colore, at, rot, sc, glow, k: forza della luce, m: metallicità, w: t => [ossoA, ossoB, quanto B] } */
function forge(parts) {
  const P = [], N = [], C = [], X = [], S = [], W = [], I = [], c = new T.Color(), l = new T.Color(), mx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), O = [0, 0, 0];
  let base = 0;
  for (const p of parts) {
    const s = p.sc ?? 1, sv = Array.isArray(s) ? V(...s) : V(s, s, s), g = p.g.clone().applyMatrix4(mx.compose(V(...(p.at || O)), q.setFromEuler(e.set(...(p.rot || O))), sv));
    const pos = g.attributes.position, nor = g.attributes.normal, lt = g.attributes.lt, n = pos.count, flip = sv.x * sv.y * sv.z < 0;
    c.set(p.c); if (p.glow === undefined) l.setRGB(0, 0, 0); else l.set(p.glow).multiplyScalar(p.k ?? 1);
    for (let i = 0; i < n; i++) {
      P.push(pos.getX(i), pos.getY(i), pos.getZ(i)); N.push(nor.getX(i), nor.getY(i), nor.getZ(i)); C.push(c.r, c.g, c.b); X.push(l.r, l.g, l.b, p.m ?? 0);
      if (p.w) { const [a, b, k] = p.w(lt.getX(i)); S.push(a, b, 0, 0); W.push(1 - k, k, 0, 0); } else { S.push(p.b, 0, 0, 0); W.push(1, 0, 0, 0); }
    }
    const ix = g.index ? g.index.array : null, m = ix ? ix.length : n, at = i => base + (ix ? ix[i] : i);
    for (let i = 0; i < m; i += 3) flip ? I.push(at(i), at(i + 2), at(i + 1)) : I.push(at(i), at(i + 1), at(i + 2));
    base += n;
  }
  const g = new T.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n));
  f('position', P, 3); f('normal', N, 3); f('color', C, 3); f('aux', X, 4); f('skinWeight', W, 4); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(S, 4)); g.setIndex(I); return g;
}

/* Corpo con scheletro. ossa: [nome, genitore o null, perno].
   Con il perno i pezzi sono disegnati nella posizione di riposo; senza perno l'osso è libero (arti) e i pezzi partono dall'origine lungo +Y */
function rigged(geo, material, ossa, radius = 3) {
  const m = new T.SkinnedMesh(geo, material), B = {}, list = [], pin = {};
  for (const [name, parent, at] of ossa) {
    const b = new T.Bone(); b.name = name; B[name] = b; list.push(b);
    if (at) { const q = parent ? pin[parent] : [0, 0, 0]; pin[name] = at; b.position.set(at[0] - q[0], at[1] - q[1], at[2] - q[2]); b.home = b.position.clone(); } else b.matrixAutoUpdate = false;
    (parent ? B[parent] : m).add(b);
  }
  ossa.inv ??= ossa.map(([, , at]) => at ? new T.Matrix4().makeTranslation(-at[0], -at[1], -at[2]) : new T.Matrix4());
  m.bind(new T.Skeleton(list, ossa.inv), new T.Matrix4());
  m.boundingSphere = new T.Sphere(V(0, 1, 0), radius); m.castShadow = m.receiveShadow = true; m.B = B; return m;
}
