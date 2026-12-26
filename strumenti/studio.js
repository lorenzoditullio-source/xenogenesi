// La parte dello studio fotografico che gira dentro la pagina del gioco: luci, inquadratura, pose. La chiama strumenti/foto.js

module.exports = () => {
  const LATO = 384, CELLA = 192, tela = document.createElement('canvas'), penna = tela.getContext('2d'), v = new T.Vector3();
  tela.width = COLONNE * CELLA; tela.height = Math.ceil(FOTO.length / COLONNE) * CELLA; penna.imageSmoothingQuality = 'high';
  const fondo = softTex(x => { const g = x.createRadialGradient(64, 52, 6, 64, 60, 92); g.addColorStop(0, '#5d7f7e'); g.addColorStop(.55, '#2c4c4d'); g.addColorStop(1, '#152f31'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }); fondo.colorSpace = T.SRGBColorSpace;
  const sc = new T.Scene(); sc.background = fondo; sc.environment = envMap(0x9fb4ba, 0x24323a, [[0xffdcb0, 14, -13, 11, 12, 4], [0x8fe0ff, 11, 14, 7, -9, 3]]);
  const luce = new T.DirectionalLight(0xffe6cc, 3.4), bordo = new T.DirectionalLight(0x8fdcff, 2.6), suolo = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .55 }));
  luce.castShadow = true; luce.shadow.mapSize.setScalar(2048); luce.shadow.bias = -.0006; luce.shadow.normalBias = .03; suolo.receiveShadow = true; sc.add(luce, luce.target, bordo, bordo.target, suolo, new T.HemisphereLight(0xcfe4ea, 0x2c3a40, .9));
  const cam = new T.PerspectiveCamera(22, 1, .05, 400);
  R.setPixelRatio(1); R.setSize(LATO, LATO, false); post.size(LATO, LATO); post.fin.vg.value = .25; post.fin.bl.value = .16; post.fin.hurt.value = 0; U.uVein.value = 0; U.uNest.value.set(999, 999); U.uT.value = 1.3; cave.hidden = land.hidden = false;

  /* i vertici in vista, per riempire bene il riquadro */
  const punti = (o, escludi) => { const l = []; o.updateMatrixWorld(true); o.traverseVisible(m => { if (!m.isMesh || m.material.transparent || escludi?.includes(m)) return; const n = m.geometry.attributes.position.count, k = Math.max(1, Math.floor(n / 500)); for (let i = 0; i < n; i += k) l.push(m.getVertexPosition(i, new T.Vector3()).applyMatrix4(m.matrixWorld)); }); return l; };
  /* o: oggetto   giro, alza: da dove si guarda   pieno: quanta parte del riquadro occupa   su: di quanto sta sopra il centro   taglio: solo i vertici che passano la prova contano per l'inquadratura */
  function scatta(chiave, { o, giro = -.62, alza = .42, pieno = .84, su = .05, taglio = () => true, terra = true, luceK = 1, dopo }) {
    const i = FOTO.indexOf(chiave); if (i < 0) throw new Error('manca nell’elenco: ' + chiave); sc.add(o); suolo.visible = terra; const p = punti(o).filter(taglio), d = new T.Vector3(Math.sin(giro) * Math.cos(alza), Math.sin(alza), Math.cos(giro) * Math.cos(alza)), c = new T.Box3().setFromPoints(p).getCenter(new T.Vector3()); let dist = 60;
    for (let k = 0; k < 12; k++) {
      cam.position.copy(c).addScaledVector(d, dist); cam.lookAt(c); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q of p) { v.copy(q).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const m = Math.tan(cam.fov * Math.PI / 360) * dist; c.addScaledVector(v.setFromMatrixColumn(cam.matrixWorld, 0), (x0 + x1) / 2 * m).addScaledVector(v.setFromMatrixColumn(cam.matrixWorld, 1), ((y0 + y1) / 2 - su * 2) * m); dist *= Math.max(x1 - x0, y1 - y0) / 2 / pieno;
    }
    cam.position.copy(c).addScaledVector(d, dist); cam.lookAt(c); cam.near = dist * .1; cam.far = dist * 6; cam.updateProjectionMatrix();
    const q = dist * .32, sx = new T.Vector3(d.z, 0, -d.x).normalize(); luce.intensity = 2.7 * luceK; luce.target.position.copy(c); luce.position.copy(c).addScaledVector(d, dist * .45).addScaledVector(sx, -dist * .42); luce.position.y += dist * .5; bordo.target.position.copy(c); bordo.position.copy(c).addScaledVector(d, -dist * .5).addScaledVector(sx, dist * .6); bordo.position.y += dist * .35;
    Object.assign(luce.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: dist * .05, far: dist * 2 }); luce.shadow.camera.updateProjectionMatrix();
    post.fin.ex.value = 1; post.render(sc, cam); penna.drawImage(R.domElement, 0, 0, LATO, LATO, i % COLONNE * CELLA, Math.floor(i / COLONNE) * CELLA, CELLA, CELLA); sc.remove(o); dopo?.();
  }
  /* gli edifici, a ogni livello: la torretta guarda di lato, il radar mostra la parabola */
  for (const k in EDIFICI) for (let l = 1; l <= MASSIMO; l++) { const o = build[k](l); if (o.head) o.head.rotation.y = 1.45; if (k == 'radar') o.spin.rotation.y = 1.9; if (o.alone) o.alone.forEach(q => q.visible = false); scatta(k + l, { o, alza: k == 'hub' ? .5 : .4 }); }

  /* ---------- truppe e armi dei soldati ---------- */
  const X = Math.PI / 2, B = COL.bone, K = COL.cobalt, D = 0x1b2329, S = 0x5b6970, gruppo = (...l) => { const g = new T.Group(); g.add(...l); return g; };
  /* pezzi fusi come negli edifici, più quelli accesi con un colore a scelta: [forma, colore, forza, x, y, z, rx, ry, rz] */
  let numero = 0; const oggetto = (pezzi, luci = []) => { const g = fondi('foto' + numero++, () => pezzi); for (const [f, c, k, ...o] of luci) add(g, f, glow(c, k), ...o).castShadow = false; return g; };
  const truppa = (tipo, a, mira = true) => { const g = makeUnit(tipo), u = { g, x: 0, z: 0, vx: 0, vz: 0, face: mira ? 0 : null, out: V(0, 0, 0), dead: 0, hit: 0 }; if (a) arma(u, a); for (let i = 0; i < 90; i++) animUnit(u, 1 / 60, 1, () => 0); g.ring.visible = false; return Object.assign(g, { bocca: u.out.clone() }); };
  scatta('fante', { o: truppa('fante'), giro: 2.45, alza: .16, pieno: .88 }); scatta('medico', { o: truppa('medico'), giro: 2.55, alza: .16, pieno: .88 }); scatta('camminatore', { o: truppa('camminatore'), giro: 2.4, alza: .14, pieno: .88 });
  { const l = [[0, -.5], [-1.15, .5], [1.15, .6]].map(([x, z]) => { const g = truppa('fante', '', false); g.position.x += x; g.position.z += z; return g; }); scatta('squadra', { o: gruppo(...l), giro: 2.7, alza: .3, pieno: .86 }); }
  const vicino = q => q.y > 1.3;
  for (const k in DOTAZIONI) {
    const g = truppa('fante', k), o = gruppo(g), { x, y, z } = g.bocca, d = DOTAZIONI[k].tinta;
    if (k == 'fucile') add(o, G.cap(.022, .5), glow(COL.ice, 4), x, y, z - .5, X); if (k == 'precisione') add(o, G.cyl(.014, .014, 3, 8), glow(d, 5), x, y + .01, z - 2, X);
    if (k == 'fiamme') for (let i = 0; i < 11; i++) { const e = new T.Sprite(new T.SpriteMaterial({ map: puff, color: new T.Color(i > 7 ? 0xff5a18 : 0xffb040).multiplyScalar(i > 7 ? 1.2 : 2), transparent: true, blending: 2, depthWrite: false })); e.position.set(x, y + Math.sin(i * 1.7) * .02 * i, z - .22 - i * .12); e.scale.setScalar(.16 + i * .07); o.add(e); }
    if (k == 'razzi') { add(o, G.cyl(.06, .06, .34, 10), M.bone, .34, 1.8, -1.5, X); add(o, G.cone(.06, .16, 10), M.coral, .34, 1.8, -1.75, -X); for (let i = 0; i < 6; i++) { const e = new T.Sprite(new T.SpriteMaterial({ map: puff, color: new T.Color(0xffa040).multiplyScalar(2 - i * .25), transparent: true, blending: 2, depthWrite: false })); e.position.set(.34, 1.8, -1.28 + i * .07); e.scale.setScalar(.2 + i * .03); o.add(e); } }
    scatta(k, { o, giro: 2.02, alza: .2, pieno: .98, su: -.02, taglio: q => vicino(q) && q.z > -1.42, terra: false });
  }

  /* ---------- armi dell'esploratrice: il braccio in primo piano ---------- */
  cave.remove(hero); const posa = { p: V(0, 0, 0), v: V(0, 0, 0), ground: true, yaw: 0, pitch: 0, aim: V(.1, 1.45, -30), floor: () => 0, muzzle: V(0, 0, 0), down: false }; hero.A.y = null; hero.A.hip = 0; hero.A.q.fresh = true;
  for (let i = 0; i < 120; i++) { hero.A.hold = 1; animHero(hero, 1 / 60, 1, posa); }
  for (const k in ARMI) {
    for (const q in pezziArma) pezziArma[q].visible = q == k; const o = gruppo(hero), { x, y, z } = posa.muzzle, d = ARMI[k].tinta, colpo = (f, dx, dy, dz, ry = 0, forza = 5) => { const m = add(o, f, glow(d, forza), x + dx, y + dy, z + dz); m.rotation.set(X, 0, -ry); m.castShadow = false; };
    if (k == 'raggio') colpo(G.cap(.03, .34), 0, 0, -.55); if (k == 'lancia') { colpo(G.cyl(.028, .028, 3, 10), 0, 0, -1.75, 0, 6); } if (k == 'granate') { add(o, G.ball(.1, 2), glow(d, 1.6), x, y + .1, z - .55); for (let i = 0; i < 4; i++) add(o, G.ball(.035 - i * .006, 1), glow(d, 1.6), x, y + .06 - i * .025, z - .4 + i * .08); }
    if (k == 'ventaglio') for (let i = -2; i <= 2; i++) colpo(G.cap(.022, .2), i * .13, (i % 2) * .05, -.5 - (2 - Math.abs(i)) * .06, i * .26);
    scatta(k, { o, giro: 2.25, alza: .2, pieno: .9, taglio: q => q.y > 1.22 && q.x > -.1 && q.z < .2 && q.z > z - .75, terra: false, luceK: 1.1 });
  }

  /* ---------- potenziamenti: oggetti fatti solo per la foto ---------- */
  const giro = (n, f, da = 0) => Array.from({ length: n }, (_, i) => { const a = da + i / n * TAU; return f(Math.sin(a), Math.cos(a), a, i); }).flat();
  scatta('potenza', { o: oggetto([[G.cyl(.8, .95, .42, 10), K, 0, .21, 0], [G.cyl(.95, .8, .42, 10), K, 0, 2.6, 0], [G.cyl(.5, .6, .2, 10), D, 0, 2.9, 0], ...giro(4, (x, z, a) => [[G.box(.2, 2.1, .16), B, x * .74, 1.4, z * .74, 0, a]])], [[G.cyl(.46, .46, 1.9, 20), COL.coral, 1.7, 0, 1.4, 0], [torus(.62, .05, 6, 32), COL.coral, 3, 0, 1.05, 0, X], [torus(.62, .05, 6, 32), COL.coral, 3, 0, 1.75, 0, X]]), giro: -.5, alza: .3, pieno: .82 });
  scatta('cadenza', { o: oggetto([...giro(6, (x, z) => [[G.cyl(.17, .17, 2.6, 14), D, x * .48, z * .48, -.5, X], [G.cyl(.21, .21, .2, 14), B, x * .48, z * .48, -1.72, X]]), [G.cyl(.82, .82, .3, 24), K, 0, 0, -1, X], [G.cyl(.92, .98, .7, 24), B, 0, 0, .75, X], [G.cyl(.7, .8, .4, 24), K, 0, 0, 1.25, X], [G.cyl(.1, .1, 2.6, 10), S, 0, 0, -.5, X]], [[torus(.84, .045, 6, 40), COL.ice, 3, 0, 0, .35], ...[0, 1, 2].map(i => [torus(1.22, .05, 6, 30, 1.25), COL.ice, 3, 0, 0, -1, 0, 0, i * TAU / 3])]), giro: 2.35, alza: .28, pieno: .84, terra: false });
  scatta('armatura', { o: oggetto([[G.sph(.72, 24, 14), B, 0, 2.05, 0], [G.sph(.72, 24, 14), B, 0, .75, 0], [G.cyl(.35, .45, .3, 14), K, 0, 2.8, 0], [torus(.75, .1, 8, 40), K, 0, 2.02, 0, X], [torus(.75, .1, 8, 40), K, 0, .8, 0, X], ...giro(5, (x, z, a) => [[G.box(.14, 1.2, .12), D, x * .72, 1.4, z * .72, 0, a]])], [[G.cyl(.66, .66, 1.2, 28), 0x3a6bff, 1.6, 0, 1.4, 0], [G.box(.12, .42, .04), 0xdff6ff, 3, -.36, 1.45, .66, 0, -.5], [G.box(.42, .12, .04), 0xdff6ff, 3, -.36, 1.45, .67, 0, -.5]]), giro: -.5, alza: .24, pieno: .8 });
  scatta('mira', { o: oggetto([[G.cyl(1.5, 1.5, .16, 40), B, 0, 1.9, 0, X], [G.cyl(1.14, 1.14, .18, 40), K, 0, 1.9, .02, X], [G.cyl(.78, .78, .2, 40), B, 0, 1.9, .04, X], [G.cyl(.42, .42, .22, 32), K, 0, 1.9, .06, X], [G.box(.16, 2.6, .12), D, -.7, .9, -.35, .24, 0, .2], [G.box(.16, 2.6, .12), D, .7, .9, -.35, .24, 0, -.2], [G.cyl(.045, .045, 1.5, 8), S, .16, 2.02, .75, X], ...[0, X].map(a => [G.box(.3, .02, .4), 0xff5638, .16, 2.02, 1.4, 0, 0, a])], [[G.ball(.13, 2), COL.coral, 2.4, .16, 2.02, .2]]), giro: .62, alza: .16, pieno: .86 });
  { const f = (k, z) => { const h = new T.Shape(); h.moveTo(0, 1.65 * k); h.bezierCurveTo(.5 * k, 1.4 * k, .9 * k, 1.36 * k, 1.28 * k, 1.4 * k); h.bezierCurveTo(1.34 * k, .3 * k, 1 * k, -.8 * k, 0, -1.55 * k); h.bezierCurveTo(-1 * k, -.8 * k, -1.34 * k, .3 * k, -1.28 * k, 1.4 * k); h.bezierCurveTo(-.9 * k, 1.36 * k, -.5 * k, 1.4 * k, 0, 1.65 * k); return [new T.ExtrudeGeometry(h, { depth: .16, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 3, curveSegments: 18 }), z]; }, [a, b, c] = [f(1, 0), f(.8, .22), f(.5, .42)];
    scatta('corazza', { o: oggetto([[a[0], K, 0, 0, a[1]], [b[0], B, 0, .02, b[1]], [c[0], K, 0, .1, c[1]], ...[-1, 1].flatMap(s => [[.88, .9], [.62, -.45]].map(([x, y]) => [G.cyl(.08, .08, .12, 10), S, s * x, y, .5, X]))], [-1, 1].flatMap(s => [[G.box(.13, .62, .06), COL.ice, 3, s * .19, .3, .7, 0, 0, s * .8], [G.box(.13, .5, .06), COL.ice, 3, s * .15, -.02, .7, 0, 0, s * .8]])), giro: .5, alza: .14, pieno: .84, terra: false }); }
  { const o = build.turret(3); o.head.rotation.y = 0; scatta('torrette', { o, giro: 2.3, alza: .3, pieno: .92, su: -.03, taglio: q => q.y > 1.9 }); }

  /* ---------- poteri ---------- */
  { const o = new T.Group(), y = 8.4, m = colonna.material.clone(); m.uniforms.o.value = .55; o.add(oggetto([[G.cyl(.75, .75, 1.7, 12), B, 0, y, 0], [G.cyl(.85, .85, .22, 12), K, 0, y + .5, 0], [G.cyl(.85, .6, .5, 12), K, 0, y - 1, 0], [G.cyl(.09, .09, 5.4, 8), S, 0, y + .1, 0, 0, 0, X], ...[-1, 1].flatMap(s => [[G.box(2.3, .07, 1.5), 0x1c3a9c, s * 2.4, y + .1, 0, .35], ...[-.7, 0, .7].map(x => [G.box(.06, .1, 1.55), B, s * 2.4 + x, y + .12, 0, .35])]), [G.box(.08, .1, 4), D, 0, .05, 0]], [[G.cyl(.4, .4, .1, 16), COL.coral, 5, 0, y - 1.28, 0], [torus(1.7, .07, 6, 44), COL.coral, 3, 0, .12, 0, X], [torus(2.4, .05, 6, 48), COL.coral, 2, 0, .1, 0, X]]));
    const c = add(o, new T.CylinderGeometry(.62, .62, y - 1.2, 24, 1, true), m, 0, (y - 1.2) / 2, 0); c.castShadow = c.receiveShadow = false; const e = new T.Sprite(new T.SpriteMaterial({ map: puff, color: new T.Color(3, 1.3, .6), transparent: true, blending: 2, depthWrite: false })); e.position.y = .6; e.scale.setScalar(4.6); o.add(e); scatta('orbita', { o, giro: -.5, alza: .24, pieno: .9, su: 0 }); }
  capsula.visible = true; capsula.position.set(0, 0, 0); capsula.scale.setScalar(1); scatta('rinforzi', { o: capsula, giro: .55, alza: .26 });
  { const m = cupola.material.clone(); m.uniforms.o.value = 1.25; const o = gruppo(build.hub(1)), c = add(o, new T.SphereGeometry(8.6, 48, 20, 0, TAU, 0, X), m); c.castShadow = c.receiveShadow = false; const a = add(o, torus(8.6, .09, 6, 80), M.ice, 0, .1, 0, X); a.castShadow = false; scatta('scudo', { o, giro: -.5, alza: .3, pieno: .92, su: .1 }); }

  /* ---------- reliquia e ragni ---------- */
  relic.visible = true; relic.position.set(0, 0, 0); relic.rotation.set(0, .4, 0); scatta('reliquia', { o: relic, giro: -.5, alza: .3, pieno: .76, su: 0, terra: false });
  for (const [k, g, a] of [['straziatore', 2.45, .3], ['corrosivo', .75, .42], ['covatrice', .8, .42], ['piccolo', 2.5, .32], ['colosso', 2.5, .24], ['titano', 2.55, .2]]) { const c = spawnSpider(sc, k, 0, 0, 0); c.rage = 1; for (let i = 0; i < 40; i++) animSpider(c, 1 / 60, 1); scatta(k, { o: c.m, giro: g, alza: a, pieno: .9, su: .03, luceK: 1.5 }); }
  post.fin.vg.value = .25;
  window.studio = { scatta, tela, sc, punti }; return true;
};
