// Sotto terra: la grotta, la sala della Matriarca, l'esploratrice, i ragni che la abitano

/* ---------- la grotta ---------- */
const cave = new T.Scene(); cave.background = new T.Color(0x04100f); cave.fog = new T.FogExp2(0x082322, .036); cave.dustC = 0x5f8a80; cave.torch = 130;
cave.environment = envMap(0x0d3b3c, 0x050a0c, [[COL.acid, 4, 0, -8, -14, 3], [COL.coral, 5, -13, 3, 2, 2], [0x9ffcf0, 6, 5, 15, 3, 2]]);
const DOOR = -64, HALL = -87, END = -114;                                                          // parete della membrana, centro della sala, fine della grotta
const hall = z => smooth(-z, 65, 75) * (1 - smooth(-z, 101, 113));                                 // 1 nella sala della Matriarca
let mondo = 1;                                                                                    // 1 le caverne, 2 Nivalis: le misure del secondo pianeta stanno in nivalis.js
const cR = z => mondo > 1 ? NIV.largo(z) : lerp(10 + Math.sin(z * .13) * 1.8 + Math.sin(z * .31 + 1) * .8, 19, hall(z)) * (1 - .8 * smooth(-z, 104, 114));   // mezza larghezza
const pool = z => mondo > 1 ? 0 : smooth(z, -36, -34) * (1 - smooth(z, -22, -20));                                 // lago acido
const floor0 = (x, z) => mondo > 1 ? NIV.terra(x, z) : (nz(x * .035, .2, z * .035) - .5) * .7 + Math.pow(Math.abs(x) / cR(z), 4) * 1.6 - pool(z) * 3;
const roof = (x, z) => mondo > 1 ? 60 : 3 + Math.sqrt(Math.max(0, 1 - (x / cR(z)) ** 2)) * cR(z) * .72;
const roof0 = (x, z) => { if (mondo > 1) return 60; const c = clamp(x / cR(z), -.98, .98), s = Math.sqrt(1 - c * c), y = roof(x, z); return y + s * (nz(x * .05, y * .05, z * .05) - .5) * 4.6 * smooth(s, 0, .25); };   // con le ondulazioni della roccia
/* le stanze laterali: gallerie lungo x che partono dalla parete. u = metri dall'imbocco, L lunghezza, W mezza larghezza, base quota del pavimento, sale quanto si alza il fondo.
   lato: -1 a sinistra, 1 a destra. riva: da dove il pavimento è asciutto */
const STANZE = [
  { nome: 'cripta', s: -1, z0: -53, L: 23, W: 6.5, base: 0, alta: 3.5, sale: 0, riva: 1, membrana: true, lampade: { 1: [COL.coral, 150, 8, 4, -1], 2: [0xff8a50, 170, 17, 4.5, 1] }, tana: [['straziatore', 9, -2, 'soffitto'], ['covatrice', 13, 1.5, 'terra'], ['straziatore', 16, -3, 'terra']] },
  { nome: 'galleria', s: 1, z0: -40, L: 24, W: 6, base: 4.4, alta: 3.6, sale: 0, riva: 1, lampade: { 1: [0x7fd8ff, 170, 7, 4, 1], 2: [COL.ice, 200, 17, 5.5, -2] }, tana: [['corrosivo', 10, 0, 'soffitto'], ['straziatore', 12.5, -2.5, 'terra'], ['corrosivo', 14.5, 2.5, 'terra']] },
  { nome: 'fondo', s: -1, z0: -28, L: 25, W: 6, base: -1.9, alta: 4.7, sale: 1.9, riva: 13, lampade: { 1: [COL.acid, 170, 6, 2, 0], 2: [0x8ff0ff, 170, 18, 5, 0] }, tana: [['corrosivo', 15.5, -2, 'terra'], ['straziatore', 17, 2.5, 'soffitto'], ['straziatore', 19, -2.5, 'terra']] },
  /* le due caverne enormi: il loro arredo è in paesaggi.js */
  { nome: 'foresta', grande: true, s: 1, z0: -5, L: 62, W: 15, base: 0, alta: 4.4, sale: 0, riva: 6, lampade: { 1: [0x58e0c0, 230, 16, 10, 2], 2: [0xff9a4a, 240, 33, 11, 3], 4: [0x7a8cff, 300, 52, 9, 0] }, tana: [['straziatore', 17, 6, 'terra'], ['corrosivo', 25, -7, 'terra'], ['straziatore', 33, 5, 'terra'], ['covatrice', 42, -5, 'terra'], ['corrosivo', 49, 4, 'terra']] },
  { nome: 'necropoli', grande: true, s: -1, z0: -7, L: 62, W: 14, base: 0, alta: 4.4, sale: 0, riva: 6, membrana: true, lampade: { 1: [COL.ice, 420, 16, 8, 0], 2: [0x6f9cff, 420, 34, 9, 0], 4: [0xffc27a, 460, 53, 7, 0] }, tana: [['straziatore', 16, -6, 'terra'], ['straziatore', 23, 6, 'terra'], ['covatrice', 31, 0, 'terra'], ['straziatore', 39, -6, 'terra'], ['corrosivo', 46, 6, 'terra'], ['colosso', 50, -2, 'terra']] },
];
STANZE.forEach((q, n) => {
  q.n = n; q.x0 = 0; for (let d = -2.2; d <= 2.2; d += .4) q.x0 = Math.max(q.x0, cR(q.z0 + d) * .76); if (q.membrana || q.grande) q.base = floor0(q.s * q.x0, q.z0);
  const g = q.grande, [a, b, f, h] = g ? [4, 17, 14, 1] : [2, 9, 5, 1.2];                          // dove si allarga, quanto prima della fine si stringe, altezza rispetto alla larghezza
  q.w = u => lerp(2.6, q.W, smooth(u, a, b)) * (1 - .8 * smooth(u, q.L - f, q.L)); q.h = u => lerp(q.alta, q.W * h, smooth(u, a, b)) * (1 - .5 * smooth(u, q.L - f, q.L));
  q.floor = (u, d) => q.base + q.sale * smooth(u, 8, 13) + (nz(u * .06, .3, d * .06 + n * .3) - .5) * .5 * smooth(u, .5, 3) + (g ? (nz(u * .02, .7, d * .02 + n * .3) - .5) * 3 * smooth(u, 6, 16) : 0) + Math.min(1, Math.abs(d) / q.w(u)) ** 4 * 1.1;
  q.roof = (u, d) => { const c = Math.min(.98, Math.abs(d) / q.w(u)); return q.base + q.h(u) * (.35 + .65 * Math.sqrt(1 - c * c)) + (nz(u * .07, .6, d * .07 + n * .3) - .5) * 1.6 * smooth(u, 2.5, 6); };
  q.aria = (x, y, z, m = 0) => { const u = x * q.s - q.x0, d = z - q.z0; return u > m && u < q.L - m && Math.abs(d) < q.w(u) * (1 - .1 * m) && y > q.floor(u, d) + m * .3 && y < q.roof(u, d) - m * .35; };
});
const stanza = (x, z) => { if (mondo > 1) return null; for (const q of STANZE) { const u = x * q.s - q.x0; if (u > 0 && u < q.L && Math.abs(z - q.z0) <= q.w(u)) return q; } return null; };
const floorH = (x, z) => { const q = stanza(x, z); return q ? q.floor(x * q.s - q.x0, z - q.z0) : floor0(x, z); }, roofH = (x, z) => { const q = stanza(x, z); return q ? q.roof(x * q.s - q.x0, z - q.z0) : roof0(x, z); };
const imbocco = (x, z, m) => { if (mondo > 1) return false; for (const q of STANZE) if (x * q.s > 3 && Math.abs(z - q.z0) < m) return true; return false; };   // davanti a un imbocco: niente funghi o rocce in mezzo
{
  const p = [], c = [], idx = [], buchi = [], A = coarse ? 72 : 110, N = coarse ? 160 : 283, st = (14 - END) / N, a1 = new T.Color(0x2f5450), a2 = new T.Color(0x5a3340), t = new T.Color();
  for (let j = 0; j <= N; j++) for (let i = 0; i <= A; i++) {
    const z = 14 - j * st, a = (i % A) / A * Math.PI * 2, s = Math.sin(a), up = s > 0, x0 = Math.cos(a) * cR(z), y0 = up ? roof(x0, z) : floor0(x0, z), n = (nz(x0 * .05, y0 * .05, z * .05) - .5) * 4.6 * smooth(Math.abs(s), 0, .25) * (up ? 1 : 0), k = nz(x0 * .03 + .4, y0 * .03, z * .03);
    p.push(x0 + Math.cos(a) * n * .8, y0 + s * n, z); buchi.push(STANZE.some(q => q.aria(p[p.length - 3], y0 + s * n, z))); t.copy(a1).lerp(a2, smooth(k, .4, .65)); c.push(t.r, t.g, t.b);
    if (i < A && j < N) { const q = j * (A + 1) + i; idx.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1); }
  }
  for (let i = idx.length - 3; i >= 0; i -= 3) if (buchi[idx[i]] || buchi[idx[i + 1]] || buchi[idx[i + 2]]) idx.splice(i, 3);   // gli imbocchi delle stanze
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
  add(cave, g, mat(0xffffff, { vertexColors: true, side: 2, kind: 'rock' })).castShadow = false;
  // stalattiti, funghi, uova, ragnatele di carne
  const spike = loft([[0, -.5, 0, 1], [.05, -.3, .02, .62], [-.03, 0, .04, .34], [.03, .3, -.02, .14], [0, .5, 0, .01]], 14, 9), top = [], bot = [], stem = [], cap = [], egg = [];
  for (let i = 0; i < 120; i++) { const z = 8 - rnd() * 86, x = (rnd() * 2 - 1) * cR(z) * .85, h = 1 + rnd() ** 2 * 5, y = rnd() * 6; if (!imbocco(x, z, 3.2)) top.push([x, roof(x, z) - h * .3, z, .3 + h * .13, h, Math.PI, y]); }
  for (let i = 0; i < 80; i++) { const z = 6 - rnd() * 82, s = rnd() < .5 ? -1 : 1, x = s * cR(z) * (.8 + rnd() * .16), h = 1 + rnd() * 3.4, y = rnd() * 6; if (!imbocco(x, z, 4)) bot.push([x, floor0(x, z) + h * .35, z, .35 + h * .17, h, 0, y]); }
  for (let i = 0; i < 80; i++) { const z = 5 - rnd() * 66; if (pool(z) > 0) continue; const s = rnd() < .5 ? -1 : 1, x = s * cR(z) * (.62 + rnd() * .22), h = .3 + rnd() ** 2 * 1.9, y = floor0(x, z), l = z < -42 ? [x * .95, y + .3, z, .3 + rnd() * .25, .5 + rnd() * .4] : null; if (imbocco(x, z, 4)) continue; if (l) egg.push(l); else { stem.push([x, y + h / 2, z, .5 + h * .5, h]); cap.push([x, y + h, z, .15 + h * .3, .2 + h * .25]); } }
  const pale = mat(0x3f7a76, { kind: 'rock' }); scatter(cave, spike, pale, top); scatter(cave, spike, pale, bot);
  scatter(cave, loft([[.06, -.5, 0, .12], [-.04, 0, 0, .06], [0, .5, 0, .05]], 8, 7), mat(0x9a7f78), stem); scatter(cave, new T.SphereGeometry(1, 20, 8, 0, 7, 0, 1.75), mat(0x9c2a1c, { emissive: COL.coral, emissiveIntensity: .75, roughness: .35, side: 2 }), cap);
  scatter(cave, G.ball(1), mat(0x4a1820, { kind: 'flesh', rim: 0xff3018 }), egg);
  const web = []; for (let i = 0; i < 26; i++) { const z = -42 - rnd() * 34, s = i % 2 ? 1 : -1, x = s * cR(z) * .8, dt = [rnd(), rnd(), rnd(), rnd()]; if (!imbocco(x, z, 4.5)) web.push([loft([[x, floorH(x, z), z, .22], [x * .92, 2.5, z + dt[0] - .5, .1], [x * .6, roof(x * .6, z) - 1 - dt[1], z + dt[2] * 3 - 1.5, .09], [-x * .25, roof(x * .2, z), z + dt[3] * 5 - 2.5, .16]], 18, 6), 0x3a1520]); } add(cave, fuse(web), M.flesh);

  /* la sala: costole di carne, uova a grappoli, bozzoli appesi, cuore del nido in fondo. Ha i suoi numeri a caso, così il resto non cambia */
  let q = 5; const r = () => (q = q * 16807 % 2147483647) / 2147483647, ribs = [], eggs = [], teeth = [], sacs = []; r();
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, z = -69 - (i >> 1) * 6.3, R = cR(z); ribs.push([loft([[s * R * .8, floorH(s * R * .8, z) - .4, z + 1, .75], [s * R * .93, 4.5, z, .55], [s * R * .84, 9, z - .6, .45], [s * R * .5, roof(R * .5, z) - .7, z - 1.2, .36], [s * R * .08, roof(0, z) - .3, z - 2, .2]], 30, 9), i % 4 > 1 ? 0x3a1520 : 0x52262a]); }
  for (let i = 0; i < 17; i++) { const a = i / 17 * Math.PI * 2 + .2, z0 = HALL + Math.cos(a) * 16.5, s = Math.sin(a) < 0 ? -1 : 1; if (Math.cos(a) > .8) continue; for (let j = 0; j < 6; j++) { const z = z0 + r() * 3 - 1.5, x = Math.abs(Math.sin(a)) < .3 ? (r() * 2 - 1) * 7 : s * cR(z) * (.8 + r() * .1), h = .55 + r() * .75; eggs.push([x, floorH(x, z) + h * .55, z, h * .72, h]); } }
  for (let i = 0; i < 54; i++) { const z = -67 - r() * 38, x = (r() * 2 - 1) * cR(z) * .8, h = 1.5 + r() * r() * 5; teeth.push([x, roof(x, z) - h * .3, z, .35 + h * .13, h, Math.PI, r() * 6]); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + .5, z = HALL + Math.cos(a) * 12.5, x = Math.sin(a) * 11, y = 6.4 + r() * 2.4; sacs.push([loft([[x, roof(x, z), z, .05], [x + .1, y + 1.7, z, .06], [x, y + 1.1, z, .3], [x + .05, y, z + .05, .52], [x, y - 1.2, z, .4], [x, y - 1.9, z, .04]], 20, 9), 0x8a6a5c]); }
  add(cave, fuse(ribs), M.flesh); scatter(cave, spike, pale, teeth); scatter(cave, G.ball(1), mat(0x5c1c1e, { kind: 'flesh', rim: 0xff4020, emissive: 0xff3a14, emissiveIntensity: .12 }), eggs); add(cave, fuse(sacs), mat(0xffffff, { kind: 'flesh', vertexColors: true, rim: 0xff7a50 }));
}
const acid = add(cave, new T.PlaneGeometry(26, 17, 60, 40), mat(0x26380a, { kind: 'acid' }), 0, -1, -28, -Math.PI / 2); acid.castShadow = false;
const beamsC = [[-3, -4, 1.9], [4, -13, 1.4], [-2.5, -39, 1.6], [3.5, -52, 1.3]].map(([x, z, r]) => {
  const h = roof(x, z), o = add(cave, new T.CylinderGeometry(r * .35, r * 1.5, h, 24, 1, true), new T.ShaderMaterial({ uniforms: { o: { value: .3 } }, transparent: true, blending: 2, depthWrite: false, side: 2, vertexShader: 'varying vec3 n,p;varying float h;void main(){vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;n=normalMatrix*normal;h=uv.y;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 n,p;varying float h;uniform float o;void main(){float e=pow(abs(dot(normalize(n),normalize(p))),3.);gl_FragColor=vec4(vec3(.3,.75,.68)*e*h*h*o*smoothstep(2.,9.,length(p)),1.);}' }), x, h / 2, z, 0, 0, .12);
  o.castShadow = o.receiveShadow = false; return o;
});
const mist = Array.from({ length: coarse ? 14 : 30 }, () => { const z = 4 - rnd() * 76, p = pool(z) > 0, o = new T.Sprite(new T.SpriteMaterial({ map: puff, color: p ? 0x9fc040 : 0x2f7570, transparent: true, opacity: p ? .16 : .13, depthWrite: false })); o.position.set(rnd() * 14 - 7, .5 + rnd() * 1.4, z); o.scale.set(7 + rnd() * 6, 2.5 + rnd() * 2, 1); o.x0 = o.position.x; cave.add(o); return o; });
/* colonne sul lago e piedistallo della reliquia: { x, z, top quota, r raggio } */
const plats = [[-2, -22.6, .3], [1.6, -26.4, .7], [-1.4, -30.2, 1], [1, -33.8, .5]].map(([x, z, top], i) => { add(cave, loft([[0, -2.5, 0, 1.2], [.1, -1, 0, 1.25], [0, 1.6, 0, 1.6], [0, 2.4, 0, 1.95], [0, 2.5, 0, 1.75], [0, 2.51, 0, .01]], 24, 14), mat(0x4a7a74, { kind: 'rock' }), x, top - 2.5, z, 0, i); return { x, z, top, r: 1.75 }; });
const altar = { x: 0, z: -47, top: 1.1, r: 2 }; plats.push(altar); add(cave, G.cyl(1.7, 2.3, 1.4, 8), M.bone, 0, .4, -47); add(cave, G.tor(1.75, .1, 5, 24), M.cobalt, 0, 1.08, -47, 1.57);
const relic = new T.Group(); relic.position.set(0, 2.5, -47); cave.add(relic); add(relic, new T.OctahedronGeometry(.5), M.ice); const halo = add(relic, G.tor(.85, .06, 5, 24), M.coral);
const door = new T.Group(); door.position.set(0, 2.7, -64); cave.add(door); add(door, G.tor(3.1, .6, 14, 40), mat(0x5a3a3a, { kind: 'flesh', rim: 0xff4020 })); add(door, new T.RingGeometry(3.3, 16, 24), mat(0x24504f, { side: 2, kind: 'rock' }), 0, 0, -.2);
const membrane = add(door, new T.SphereGeometry(3.05, 24, 9, 0, 7, 0, 1.57), mat(0x8a1f18, { side: 2, kind: 'flesh', rim: 0xff4020, emissive: COL.coral, emissiveIntensity: .25 }), 0, 0, -.2, 1.57); membrane.scale.set(1, .35, 1);
const heart = add(cave, G.ball(4.2, 4), mat(0x7a1c14, { kind: 'flesh', rim: 0xff5a28, emissive: 0xff4418, emissiveIntensity: .55 }), 0, 4.2, -110); heart.castShadow = false;   // il cuore del nido
/* luci */
cave.add(new T.HemisphereLight(0x63b5ac, 0x4a2838, 1.25));
const torch = new T.SpotLight(0xf4ffe8, 130, 46, .5, .7, 1.1); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.shadow.bias = -.002; torch.shadow.camera.near = .4; cave.add(torch, torch.target);
const flash = new T.PointLight(COL.ice, 0, 14); cave.add(flash);
const fill = new T.PointLight(0xbfe6ff, 7, 7, 1.6); cave.add(fill);
const blob = add(cave, new T.PlaneGeometry(1.7, 1.7), new T.MeshBasicMaterial({ map: puff, color: 0, transparent: true, opacity: .75, depthWrite: false }), 0, 0, 0, -Math.PI / 2); blob.castShadow = false;
/* lampade: colore, forza, x, y, z. Quando entri nella sala tre di loro, ormai lontane, si spostano accanto alla Matriarca */
const LAMPS = [[COL.acid, 130, 0, 1.5, -28], [COL.coral, 80, -6, 3, -9], [COL.coral, 90, 6, 4, -41], [COL.ice, 60, 0, 3.6, -47], [COL.coral, 70, 0, 3, -60]], HLAMPS = { 1: [0x58d8c8, 260, -13, 7, -79], 2: [COL.coral, 320, 13, 8, -93], 4: [COL.coral, 420, 0, 9, -103] };
const lampsC = LAMPS.map(([c, i, x, y, z]) => { const l = new T.PointLight(c, i, 28); l.position.set(x, y, z); l.i0 = i * .8; cave.add(l); return l; }), dawn = new T.Color(0xbfeaff);
function lightHall(on, q = null) {
  if (on == cave.hall && q == cave.q) return; cave.hall = on; cave.q = q;
  for (const i in HLAMPS) { const l = lampsC[i], r = q?.lampade[i], [c, k, x, y, z] = r || (on ? HLAMPS : LAMPS)[i]; l.color.set(c); r ? l.position.set(q.s * (q.x0 + x), q.base + y, q.z0 + z) : l.position.set(x, y, z); l.i0 = k * .8; }
}
const dust = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 1200 }, (_, i) => i % 3 == 0 ? rnd() * 18 - 9 : i % 3 == 1 ? rnd() * 8 : 8 - rnd() * 76), 3)), new T.PointsMaterial({ color: 0xbfe8dc, size: .035, transparent: true, opacity: .8 })); cave.add(dust);

/* quota su cui si cammina, colonne comprese */
const standH = (x, z, y) => { let g = floorH(x, z); if (H.tuta && pool(z) > 0) g = Math.max(g, -1.9);   // con la tuta si guada
  for (const q of mondo > 1 ? NIV.plats : plats) if (!q.alto && Math.abs(x - q.x) < q.r && Math.hypot(x - q.x, z - q.z) < q.r && y > q.top - .45) g = Math.max(g, q.top); return g; };
makeFx(cave); makePools(cave, (x, z) => floorH(x, z));

/* ---------- l'esploratrice ---------- */
const LAGO = -1.1, RUN = 6.5, LEAP = 8.6, TANKS = 6;
const H = { p: V(0, 0, 0), v: V(0, 0, 0), yaw: 0, pitch: -.08, hp: TANKS, ground: true, hurt: 0, cd: 0, relic: false, open: 0, seen: new Set(), dark: 0, air: 0, buf: 0, held: false, down: 0, burn: 0, rampino: false, tuta: false, caldo: false, corrente: false, strappata: false, celle: 0, stivali: false, spore: false, doppio: false, quiete: 0, q: null, gancio: null, tiro: false, lento: 0 };   // caldo: la reliquia è accesa e il raggio brucia le membrane; corrente: gli anelli del rampino sono accesi; strappata: la tuta c'è ma va ricucita; stivali: secondo salto, doppio: già usato; spore: l'energia torna da sola dopo un po' di quiete; lento: secondi che restano nella ragnatela
const massimo = () => TANKS + H.celle + AR.liv.armatura;   // celle di energia, comprese quelle trovate
const hero = makeHero(); cave.add(hero); monta(hero);
const stats = { t: 0, waves: 0, kills: 0, lost: 0, falls: 0 };   // per il riepilogo finale
let gate = 0;   // membrana: 0 chiusa, 1 aperta. H.open dice se l'hai già bruciata, durante lo scontro si richiude
function stepGate(dt) {
  if (H.open > 0 && H.open < 1 && (H.open = Math.min(1, H.open + dt * 1.2)) == 1) say('Oltre la membrana è tutto buio. Qualcosa respira.', 6);
  const goal = H.open > 0 && (!Q.on || H.down > 0 && !inPiedi() || inPiedi() && (H.down > 0 ? AL.p.z : Math.max(H.p.z, AL.p.z)) > DOOR - 1.5) ? 1 : 0, was = gate; gate += clamp(goal - gate, -dt * 3, dt * 1.3); const k = 1 - gate;
  if (was == 1 && gate < 1 || was == 0 && gate > 0) { noise(.5, .5, 500, 140, 3, 'lowpass'); clicks(.3, .7); }
  membrane.visible = k > .02; membrane.scale.set(k, .35 * (.5 + .5 * k), k);
}
const cam = new T.PerspectiveCamera(60, 1, .1, 220), eye = { x: 0, y: 0, z: 0, arm: 1, far: 0, p: V(0, 0, 0), dip: new Spring(150, 17), fov: 0, roll: 0 };
let shake = 0; cave.ear = H.p; cave.earR = 26;
const pose = {
  p: H.p, v: H.v, ground: true, yaw: 0, pitch: 0, down: false, aim: V(0, 0, 0), muzzle: V(0, 0, 0), floor: (x, z, y) => clamp(standH(x, z, y), y - .4, y + .4),
  onLand(k) { noise(.16, .1 + k * .035, 240, 60, 1, 'lowpass'); eye.dip.v -= k * .16; const n = k > 4 ? 4 : 2; for (let i = 0; i < n; i++) { const a = i / n * TAU + 1; puffAt(cave, H.p.x + Math.cos(a) * .35, H.p.y + .1, H.p.z + Math.sin(a) * .35, { c: cave.dustC, size: .5, grow: 2.6, life: .55, o: .3, vx: Math.cos(a) * 1.3, vz: Math.sin(a) * 1.3, vy: .2 }); } }
};
hero.A.q.onStep = (f, sp) => { if (cave.hidden) return; const k = clamp(sp / RUN, .25, 1); noise(.07, .2 * k, 340, 120, 1, 'lowpass'); noise(.03, .05 * k, 2400, 1500, 2); if (sp > 4) puffAt(cave, f.a.x, f.plant.y + .06, f.a.z, { c: cave.dustC, size: .3, grow: 2.4, life: .4, o: .2, vy: .3 }); };

const jump = () => { H.buf = .13; H.held = true; };
/* n celle perse; x, z da dove arriva il colpo */
function hurt(n, x, z) {
  if (DU.finto) { grida({ e: 'colpo', n, x, z, i: DU.chi?.id }); return true; }
  if (H.hurt > 0 || H.down > 0 || occupato()) return false; if (x !== undefined && SC.salvo > 0) { evitato(); return false; } n *= liv().danni * duro();
  H.quiete = 0; H.hp = Math.max(ultimaCella(), H.hp - n); H.hurt = n < 1 ? .8 : 1.1; shake = Math.max(shake, .3 + n * .35); noise(.3, .5 + n * .4, 500, 60, 1, 'lowpass'); hero.A.hurt = 1; hero.A.hurtX = 0;
  if (x !== undefined) { const dx = H.p.x - x, dz = H.p.z - z, d = Math.hypot(dx, dz) || 1; H.v.x += dx / d * 5 * n; H.v.z += dz / d * 5 * n; hero.A.hurtX = clamp((dx * Math.cos(H.yaw) - dz * Math.sin(H.yaw)) / d, -1, 1); }
  if (H.hp <= 0) { H.down = inPiedi() ? aTerra() : 1.7; firing = false; tone(1.4, .25, 300, 40); }
  tanks(); return true;
}
function heal(n) { H.hp = Math.min(massimo(), H.hp + n); tanks(); }
function respawn() {
  if (SF.on) return chiudiSfida(); const nessuno = nessunaInPiedi();   // in due i ragni tornano al loro posto solo se siete cadute tutte e due
  if (mondo > 1) return NIV.rinasci();
  const porta = H.open >= 1 && H.p.z < -36, z = porta ? DOOR + 5.5 : 0; stats.falls++;   // bruciata la membrana si riparte da lì
  H.hp = massimo(); H.tiro = false; H.down = 0; H.hurt = 1; H.p.set(0, porta ? floorH(0, z) : 0, z); H.v.set(0, 0, 0); H.ground = true; H.yaw = 0; hero.A.y = null; hero.A.q.fresh = true;
  if (nessuno) for (let i = bugs.length; i--;) { const b = bugs[i]; if (b.mother || b.scorta) { releaseSpider(b); bugs.splice(i, 1); continue; } if (b.st == 'agguato') continue; if (porta && !b.q && b.hz < -50) b.hz = -48; Object.assign(b, { x: b.hx, z: b.hz, st: 'terra', air: false, roll: 0, vx: 0, vy: 0, vz: 0, act: '', rage: 0, look: null, surf: walkS }); b.y = floorH(b.x, b.z); if (b.s.figli) b.brood = b.s.figli.dopo; replant(b); }
  if (nessuno) restQueen(); say(!porta ? 'Armatura esaurita. Riparti dal pozzo.' : queen?.phase > 1 && !Q.won ? 'Armatura esaurita. La Matriarca resta ferita: riparti dalla membrana.' : 'Armatura esaurita. Riparti dalla membrana.'); tanks();
}

const wish = V(0, 0, 0), keys = {}, stick = { x: 0, y: 0 }; let firing = false;
function stepHero(dt, t) {
  wish.set((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x, 0, (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + stick.y);
  if (occupato()) { wish.set(0, 0, 0); firing = false; H.buf = 0; } if (wish.length() > 1) wish.normalize(); wish.applyAxisAngle(UPV, H.yaw); if (H.down > 0) { wish.set(0, 0, 0); if ((H.down -= dt) <= 0) respawn(); }
  const k = damp(H.ground ? wish.lengthSq() > .01 ? 12 : 15 : 4.5, dt); H.lento = Math.max(0, H.lento - dt); const passo = (mondo == 1 && H.p.y < LAGO ? RUN * .62 : H.ground ? RUN * andatura() : RUN) * (H.lento > 0 ? .42 : 1); H.v.x += (wish.x * passo - H.v.x) * k; H.v.z += (wish.z * passo - H.v.z) * k;

  stepSchivata(dt);

  /* salto: più alto se tieni premuto; vale anche un attimo prima di toccare terra o dopo aver lasciato il bordo */
  H.buf -= dt; H.air = H.ground ? 0 : H.air + dt;
  if (H.buf > 0 && H.air < .1 && !H.down) { if (SC.t > 0) { SC.t = 0; H.v.x = SC.x * RUN; H.v.z = SC.z * RUN; } const vv = Math.hypot(H.v.x, H.v.z); if (vv > RUN) { H.v.x *= RUN / vv; H.v.z *= RUN / vv; } H.v.y = LEAP; H.ground = false; H.air = .2; H.buf = 0; noise(.18, .16, 300, 900, 1.5); puffAt(cave, H.p.x, H.p.y + .1, H.p.z, { c: cave.dustC, size: .7, grow: 2.4, life: .45, o: .25, vy: .1 }); }
  else if (H.buf > 0 && H.stivali && !H.doppio && !H.ground && !H.tiro && !H.down) { H.v.y = 7.2; H.doppio = true; H.buf = 0; noise(.22, .18, 500, 1500, 2); burst(cave, H.p, { n: 12, c: COL.ice, k: 3, sp: 3, up: 0, size: .05, life: .4 }); puffAt(cave, H.p.x, H.p.y, H.p.z, { c: COL.ice, size: .9, grow: 2.2, life: .3, o: .5, vy: -1, add: true }); }
  if (H.ground || H.tiro) H.doppio = false; if (H.spore && (H.quiete += dt) > 8 && H.hp < massimo() && !H.down) { H.quiete = 4; heal(.5); tone(.3, .05, 700, 900, 'sine'); }
  const da = stanza(H.p.x, H.p.z); let gy;
  if (H.tiro) { stepTiro(dt); gy = standH(H.p.x, H.p.z, H.p.y); } else {
  if (!H.ground) H.v.y -= 21 * (H.v.y < 0 ? 1.2 : H.held ? 1 : 2) * dt;
  const was = H.ground, z0 = H.p.z, lo = DOOR - 2.4, hi = DOOR + 1.7; H.p.addScaledVector(H.v, dt);

  /* pareti, foro della membrana, colonne */
  if (mondo == 1 && H.p.z > lo && H.p.z < hi) {
    if (z0 > lo && z0 < hi) H.p.x = clamp(H.p.x, -1.8, 1.8); else if (gate < .6 || Math.abs(H.p.x) > 1.8) { H.p.z = z0 <= lo ? lo : hi; H.v.z = 0; }
  }
  H.p.z = clamp(H.p.z, mondo > 1 ? NIV.fine() : -101, 8); if (!nellaStanza(da)) { const lim = cR(H.p.z) * .76; if (Math.abs(H.p.x) > lim) { H.p.x = clamp(H.p.x, -lim, lim); H.v.x *= .5; } }
  for (const q of mondo > 1 ? NIV.plats : plats) { const dx = H.p.x - q.x, dz = H.p.z - q.z, d = Math.hypot(dx, dz); if (d < q.r && H.p.y <= q.top - .45) { H.p.x = q.x + dx / (d || 1) * q.r; H.p.z = q.z + dz / (d || 1) * q.r; } }
  gy = standH(H.p.x, H.p.z, H.p.y); H.ground = H.v.y <= 0 && (H.p.y <= gy || was && H.p.y - gy < .4); if (H.ground) { H.p.y = gy; pose.vy = H.v.y; H.v.y = 0; }
  }
  H.q = stanza(H.p.x, H.p.z); stepStanze(dt, t); stepRitmo(dt, t);

  /* acido: lago e pozze */
  if (mondo == 1 && H.p.y < -1.3 && !H.tuta) { burst(cave, H.p, { n: 30, c: COL.acid, k: 1.2, sp: 4, up: 7, size: .1, life: .8 }); H.hurt = 0; H.p.set(0, .3, H.p.z < -34 ? -37 : -18.5); H.v.set(0, 0, 0); hero.A.y = null; hero.A.q.fresh = true; hurt(1); say('L’acido corrode. Salta da una colonna all’altra.'); }
  const wet = (!Q.won || mondo > 1 || SF.on) && !H.tuta && inPool(cave, H.p.x, H.p.z); if (wet && H.p.y - floorH(H.p.x, H.p.z) < .3 && hurt(.5)) { noise(.8, .3, 4800, 2600, .8, 'highpass'); say('La pozza acida brucia: esci in fretta.', 2.5); }
  if (wet && H.ground && Math.random() < dt * 14) puffAt(cave, H.p.x + (Math.random() - .5) * .5, H.p.y + .1, H.p.z + (Math.random() - .5) * .5, { c: 0xb8dc50, size: .4, grow: 2.5, life: .7, o: .3, vy: 1.4 });

  H.hurt -= dt; H.cd -= dt; if (firing) shoot();
  const cp = Math.cos(H.pitch); Object.assign(pose, { ground: H.ground, yaw: H.yaw, pitch: H.pitch, down: H.down > 0, scatto: SC.t > 0 }); pose.aim.set(cam.position.x - Math.sin(H.yaw) * cp * 24, cam.position.y + Math.sin(H.pitch) * 24, cam.position.z - Math.cos(H.yaw) * cp * 24);
  animHero(hero, dt, t, pose); hero.material.u.uHit.value = H.hurt > 0 ? .35 + .35 * Math.sin(t * 34) : 0; if (mondo == 1) H.seen.add(Math.floor((8 - H.p.z) / 9));
  blob.position.set(H.p.x, Math.max(gy, -.95) + .04, H.p.z); blob.material.opacity = .75 * clamp(1 - (H.p.y - gy) * .3, .2, 1);
}

/* telecamera: segue con un filo di ritardo, si abbassa all'atterraggio, si apre in corsa */
const cV = V(0, 0, 0), cX = V(1, 0, 0);
function stepCamera(dt) {
  const sp = Math.hypot(H.v.x, H.v.z), base = cam.aspect < 1 ? 74 : 62;
  if (eye.p.distanceToSquared(H.p) > 2) { eye.x = H.p.x; eye.y = H.p.y; eye.z = H.p.z; eye.p.copy(H.p); }   // dopo uno spostamento improvviso riparte da lì
  eye.x = chase(eye.x, eye.p.x, H.p.x, 18, dt); eye.z = chase(eye.z, eye.p.z, H.p.z, 18, dt); eye.y = clamp(chase(eye.y, eye.p.y, H.p.y, H.ground ? 11 : 5, dt), H.p.y - 1.1, H.p.y + .8); eye.p.copy(H.p);
  const dip = eye.dip.step(0, dt); eye.fov += ((calm ? 0 : clamp(sp / RUN, 0, 1) * 3.5) - eye.fov) * damp(5, dt); eye.roll += ((calm ? 0 : (Math.cos(H.yaw) * H.v.x - Math.sin(H.yaw) * H.v.z) / RUN * -.012) - eye.roll) * damp(6, dt);
  eye.far += ((Q.on ? 1 : 0) - eye.far) * damp(1.5, dt); cV.set(.95, .35 * eye.far, 4.6 + 1.3 * eye.far).applyAxisAngle(cX, H.pitch).applyAxisAngle(UPV, H.yaw);
  /* la parete della membrana: la telecamera si avvicina invece di finirci dietro, a meno che guardi attraverso il foro */
  const W = DOOR + (H.p.z < DOOR ? -.7 : .6); let arm = 1; if (mondo == 1 && (eye.z - W) * (eye.z + cV.z - W) < 0) { const q = (W - eye.z) / cV.z; if (gate < .9 || Math.hypot(eye.x + cV.x * q, eye.y + 2.05 + cV.y * q - 2.7) > 2.5) arm = q; }
  eye.arm = arm < eye.arm ? arm : eye.arm + (arm - eye.arm) * damp(5, dt); cV.multiplyScalar(eye.arm); cV.y += (1 - eye.arm) * .5;
  if (H.q || Math.abs(H.p.x) > 5 && imbocco(H.p.x, H.p.z, 3)) return camStanza(base, dip, dt);
  const x0 = eye.x + cV.x, z = clamp(eye.z + cV.z, mondo > 1 ? NIV.fine() - 5 : -106, 12.5), L = cR(z) * .84, x = clamp(x0, -L, L);
  cam.position.set(x, clamp(eye.y + 2.05 + cV.y + (calm ? 0 : dip), Math.max(floorH(x, z), -.8) + .4, roof(x, z) - 1), z); cam.rotation.set(H.pitch, H.yaw, eye.roll, 'YXZ'); cam.fov = base + eye.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

/* ---------- colpi ---------- */
const boltG = G.cyl(.055, .055, .95, 6).rotateX(Math.PI / 2), granG = G.ball(.17, 1), bolts = Array.from({ length: 30 }, () => { const o = add(cave, boltG, M.bolt); o.castShadow = o.visible = false; return { o, v: V(0, 0, 0), t: 0, a: null, presi: new Set() }; });   // a: l'arma da cui è partito, presi: i ragni già attraversati
const tinte = Object.fromEntries(Object.entries(ARMI).map(([k, a]) => [k, k == 'raggio' ? M.bolt : glow(a.tinta, 4)]));
const bA = V(0, 0, 0), bB = V(0, 0, 0), bC = V(0, 0, 0), bD = V(0, 0, 0);
const mid = (b, out) => out.set(b.x, b.y + b.h, b.z), girth = b => b.S * .92 + .2;
function shoot() {
  if (H.cd > 0 || H.down > 0) return; if (!bolts.some(q => !q.o.visible)) return; let w = armaOra(); if (w.carica) { H.serie = (H.serie || 0) + 1; if (H.serie % w.carica.quanti == 0) w = w.carica; else w = ARMI[AR.arma]; } H.cd = w.ogni * ritmo(); const hot = H.caldo, c = hot ? COL.coral : w.tinta;
  if (w.peso || w.piena) { tone(.2, .22, 260, 70, 'square'); noise(.16, .4, 700, 160); } else if (w.passa) { tone(.4, .2, hot ? 900 : 1900, 120, 'sawtooth'); noise(.3, .4, 5200, 500); } else if (w.colpi > 1) { noise(.26, .7, 1500, 160); tone(.14, .2, 300, 60, 'square'); } else { tone(.16, .2, hot ? 520 : 1300, 90, 'square'); noise(.12, .35, 2400, 300); } const near = hero.A.aim > .8; hero.A.hold = 1.3; hero.A.rec = 1;
  /* mira: il punto sotto il mirino, con un piccolo aiuto se un ragno è vicino alla linea di tiro */
  cam.getWorldDirection(bD); bA.copy(cam.position).addScaledVector(bD, 30); let best = coarse ? .17 : .04;
  const prova = (p, r, bonus = 0) => { bC.copy(p).sub(cam.position); const d = bC.length(), a = Math.acos(clamp(bC.dot(bD) / d, -1, 1)) - Math.asin(Math.min(.9, r * .8 / d)); if (d > 3 && d < 38 && a - bonus < best) { best = Math.max(a, 0) - bonus; if (a <= 0) bA.copy(cam.position).addScaledVector(bD, d); else bA.copy(p); } };
  for (const q of bugs) if (q.m.visible && q.st != 'agguato') prova(mid(q, bB), girth(q)); aimQueen(prova);
  if (near) bB.copy(pose.muzzle); else bB.set(.32, 1.42, -.85).applyAxisAngle(UPV, H.yaw).add(H.p);
  for (let i = 0; i < w.colpi; i++) {
    const b = bolts.find(q => !q.o.visible); if (!b) break; b.a = w; b.salti = w.salta || 0; b.presi.clear(); b.o.geometry = w.peso || w.piena ? granG : boltG; b.o.material = hot ? M.hot : tinte[AR.arma]; b.o.scale.set(w.passa ? 1.7 : w.piena ? 1.5 : 1, w.passa ? 1.7 : w.piena ? 1.5 : 1, w.passa ? 3 : w.peso ? 1 : w.colpi > 1 ? .5 : 1); b.o.position.copy(bB); b.v.subVectors(bA, bB); const T0 = b.v.length() / w.vel; b.v.normalize().multiplyScalar(w.vel); b.t = w.vita;
    if (i) { const g = i * 1.047, s = w.largo * w.vel * (.55 + .45 * Math.random()); bC.set(Math.cos(H.yaw), 0, -Math.sin(H.yaw)); b.v.addScaledVector(bC, Math.cos(g) * s); b.v.y += Math.sin(g) * s; }
    if (w.peso) b.v.y += w.peso * Math.min(T0, 1.2) / 2; b.o.lookAt(bC.copy(bB).add(b.v)); b.o.visible = true;
  }
  if (insieme()) grida({ e: 'sparo', a: AR.arma, c: +hot, p: tondo3(bB), v: tondo3(bC.subVectors(bA, bB).normalize()) });
  flash.color.set(c); flash.intensity = 60; flash.position.copy(bB); puffAt(cave, bB.x, bB.y, bB.z, { c, size: .75, grow: 1.5, life: .09, o: .9, vy: 0, add: true }); burst(cave, bB, { n: 3, c, k: 3, sp: 5, up: 1, size: .03, life: .16, g: 0, dir: bC.subVectors(bA, bB).normalize() }); shake = Math.max(shake, AR.arma == 'raggio' && !w.piena ? .05 : .2);
}
/* la granata scoppia: chi è al centro prende il colpo pieno, sul bordo la metà */
const sP = V(0, 0, 0);
function scoppia(p, w, n, c) {
  sP.copy(p); if (w.brace) brace(cave, sP.x, sP.z, w.brace, forza('potenza') * (H.caldo ? 2 : 1)); if (w.brina) for (let i = 0; i < 9; i++) puffAt(cave, sP.x + Math.sin(i * .7) * 2, sP.y + .4, sP.z + Math.cos(i * .7) * 2, { c: 0xcfeeff, size: 2, grow: 2, life: 1.2, o: .4, vy: .4 }); noise(.6, .9, 700, 50, 1, 'lowpass'); tone(.4, .25, 120, 34, 'square'); shake = Math.max(shake, w.peso ? .5 : .2); burst(cave, sP, { n: 30, c, k: 2.4, sp: 8, up: 5, size: .1, life: .6 }); puffAt(cave, sP.x, sP.y + .3, sP.z, { c, size: w.scoppio, grow: 1.5, life: .28, o: .9, vy: 0, add: true }); puffAt(cave, sP.x, sP.y + .5, sP.z, { c: cave.dustC, size: 2, grow: 2.4, life: .9, o: .35, vy: .6 });
  const q = stanza(sP.x, sP.z); for (let i = bugs.length; i--;) { const b = bugs[i]; if (!b?.m.visible || b.st == 'agguato') continue; const dx = b.x - sP.x, dz = b.z - sP.z, d = Math.max(0, Math.hypot(dx, b.y + b.h - sP.y, dz) - girth(b)); if (d < (b.q == q ? w.scoppio : .5)) { const l = Math.hypot(dx, dz) || 1; if (w.brina) rallenta(b, w.brina[1], w.brina[0]); strike(b, n * (1 - .5 * d / w.scoppio), dx / l, dz / l); } }
}
function stepBolts(dt) {
  /* un colpo può abbatterne più d’uno, con la scossa o quando cade il Guardiano: l’elenco si accorcia mentre lo si scorre */
  for (const b of bolts) if (b.o.visible) {
    const p = b.o.position; bA.copy(p); b.t -= dt; const w = b.a, n = w.danno * forza('potenza') * (H.caldo ? 2 : 1); if (w.peso) { b.v.y -= w.peso * dt; b.o.rotation.x += dt * 9; } p.addScaledVector(b.v, dt); const qs = stanza(p.x, p.z); let hit = p.y < standH(p.x, p.z, p.y + .5) || !(qs?.aria(p.x, p.y, p.z) || p.y < roof(p.x, p.z) && Math.abs(p.x) < cR(p.z)), col = H.caldo ? COL.coral : w.tinta;
    bD.subVectors(p, bA); const l2 = bD.lengthSq() || 1;
    for (let i = bugs.length; i--;) { const q = bugs[i]; if (!q?.m.visible || q.st == 'agguato' || b.presi.has(q)) continue;
      mid(q, bC); const k = clamp(bB.subVectors(bC, bA).dot(bD) / l2, 0, 1); bB.copy(bA).addScaledVector(bD, k); if (bB.distanceTo(bC) > girth(q)) continue;
      if (w.passa) b.presi.add(q); else { hit = true; p.copy(bB); } const L = b.v.length(); const ux = b.v.x / L, uz = b.v.z / L; if (!w.scoppio) { const altri = n * (b.salti < (w.salta || 0) ? .7 : 1); strike(q, altri, ux, uz); if (w.salta) b.presi.add(q); if (dopoIlColpo(b, q, n, ux, uz)) hit = false; } burst(cave, bB, { n: 9, c: q.s.pozza ? 0x8fc41a : 0x8a1420, k: 1, sp: 3.5, up: 3, size: .06, life: .5 }); if (hit || w.salta) break;
    }
    if (!hit && hitQueen(bA, bD, l2, p, n)) { if (w.scoppio) scoppia(p, w, n, col); b.o.visible = false; continue; }
    if (qs && qs.porta < .5 && qs.aria(p.x, p.y, p.z)) { hit = true; if (!qs.aperta) { if (H.caldo) { qs.aperta = 1; noise(.5, .5, 500, 140, 3, 'lowpass'); clicks(.3, .7); } else say(H.relic ? 'La membrana assorbe i colpi. Porta la reliquia alla colonia: scalderà il tuo raggio.' : 'La membrana assorbe i colpi. Serve un raggio più caldo.'); } }
    if (mondo > 1) { if (!PN.aperto && p.z < NIV.MURO + 1) { hit = true; if (bA.z > NIV.MURO) tell('muro', 'Il muro di ghiaccio non cede ai colpi. Servono i tre fari.'); } } else if ((bA.z - DOOR - .3) * (p.z - DOOR - .3) <= 0) {   // parete della membrana
      const foro = Math.hypot(p.x, p.y - 2.7) < 3.1; if (!foro || gate < .5) hit = true;
      if (foro && !H.open && bA.z > DOOR) say(H.caldo ? 'La grande membrana è troppo spessa. Dalla colonia, punta il raggio orbitale sul pozzo.' : 'La grande membrana assorbe i colpi. Servirà molto più calore di così.');
    }
    if (w.scoppio && (hit || w.peso && b.t < 0)) { scoppia(p, w, n, col); } if (hit) { burst(cave, p, { n: 6, c: col, k: 3, sp: 4, up: 3, size: .04, life: .3 }); puffAt(cave, p.x, p.y, p.z, { c: col, size: .8, grow: 1.6, life: .14, o: .8, vy: 0, add: true }); flash.color.set(col); flash.position.copy(p); flash.intensity = 50; }
    if (hit || b.t < 0) b.o.visible = false;
  }
}

/* ---------- energia lasciata dai ragni ---------- */
const orbs = Array.from({ length: 14 }, () => { const g = new T.Group(); add(g, G.ball(.13, 2), M.ice).castShadow = false; g.ring = add(g, G.tor(.24, .018, 5, 22), M.ice); g.ring.castShadow = false; g.visible = false; cave.add(g); return { g, v: V(0, 0, 0), t: 0, val: 1 }; });
function dropOrb(x, y, z, val) { const o = orbs.find(q => !q.g.visible); if (!o) return null; o.g.visible = true; o.g.position.set(x, y, z); o.v.set(Math.random() * 2 - 1, 4, Math.random() * 2 - 1); o.val = val; o.t = 16; o.g.scale.setScalar(.55 + val * .45); return o; }
function stepOrbs(dt, t) {
  for (const o of orbs) if (o.g.visible) {
    const p = o.g.position; o.t -= dt; bA.set(H.p.x - p.x, H.p.y + 1.1 - p.y, H.p.z - p.z); const d = bA.length(), fl = Math.max(standH(p.x, p.z, p.y), -.9) + .75 + Math.sin(t * 2.4 + p.x) * .1;
    if (d < 3.6 && !H.down) o.v.addScaledVector(bA, dt * 34 / d).multiplyScalar(Math.exp(-3 * dt)); else { o.v.y += (p.y < fl ? (fl - p.y) * 30 : -12) * dt; o.v.multiplyScalar(Math.exp(-2.5 * dt)); }
    p.addScaledVector(o.v, dt); o.g.rotation.y = t * 3; o.g.ring.rotation.x = t * 2; if (d < .8 && !H.down) { heal(o.val); o.g.visible = false; tone(.12, .12, 620, 930, 'sine'); tone(.3, .1, 930, 1400, 'sine'); burst(cave, p, { n: 8, c: COL.ice, k: 3, sp: 2, up: 2, size: .03, life: .4, g: 0 }); } else if (o.t < 0) o.g.visible = false;
  }
}

/* ---------- i ragni della grotta ----------
   specie, x, z, stato: terra (vaga), soffitto (si lascia cadere), agguato (dopo la reliquia) */
const LAIR = [['straziatore', -3.5, -11, 'terra'], ['corrosivo', 2.5, -16, 'soffitto'], ['straziatore', -2, -41, 'soffitto'], ['covatrice', 3.5, -44, 'terra'], ['straziatore', -5, -49, 'agguato'], ['corrosivo', 5, -45, 'agguato'], ['straziatore', 0, -57, 'soffitto']];
const walkS = (x, z) => standH(x, z, 9), bugs = [], met = new Set();
function hatch(kind, x, y, z, yaw, st) { const b = spawnSpider(cave, kind, x, y, z, yaw, walkS); Object.assign(b, { st, hx: x, hz: z, t: 0, leap: 1.5 + Math.random() * 1.5, wt: 0, gx: x, gz: z, orbit: Math.random() < .5 ? -1 : 1, eye: V(0, 0, 0), surf0: walkS, q: stanza(x, z) }); bugs.push(b); return b; }
function fillLair() { for (const [k, x, z, st] of LAIR) { const b = hatch(k, x, 0, z, z * 1.7, st); if (st == 'soffitto') hang(b); else b.y = floorH(x, z); if (st == 'agguato') b.m.visible = false; } }
fillLair();
/* la grotta torna come all'inizio */
function resetCave() {
  cambiaMondo(1); resetNivalis();
  bugs.forEach(releaseSpider); bugs.length = 0; met.clear(); fillLair(); for (const o of bolts) o.o.visible = false; for (const o of orbs) o.g.visible = false; for (const q of cave.pools) { q.m.visible = false; q.now = 0; }
  resetSchivata(); resetRitmo(); resetGara(); resetMusica(); resetArsenale(); resetAvventura(); resetQueen(); Object.assign(H, { hp: TANKS, ground: true, yaw: 0, pitch: -.08, hurt: 0, cd: 0, relic: false, open: 0, dark: 0, air: 0, buf: 0, held: false, down: 0, burn: 0, rampino: false, tuta: false, caldo: false, corrente: false, strappata: false, celle: 0, stivali: false, spore: false, doppio: false, quiete: 0, q: null, gancio: null, tiro: false, lento: 0 }); resetStanze(); resetCasse(); H.p.set(0, 0, 0); H.v.set(0, 0, 0); H.seen.clear(); hero.A.y = null; hero.A.q.fresh = true;
  gate = 0; membrane.visible = true; membrane.scale.set(1, .35, 1); relic.visible = true; shake = 0; lightHall(false); cave.fog.density = .036; for (const k in stats) stats[k] = 0;
}
function hang(b) { b.st = 'soffitto'; b.roll = Math.PI; b.surf = roofH; b.y = roofH(b.x, b.z) - 2 * b.h; replant(b); }
function drop(b) { b.st = 'caduta'; b.air = true; b.vy = -1; b.surf = walkS; clicks(.5); }
function notice(b, scream = true) {
  b.st = 'caccia'; b.t = 0; b.rage = 1; if (scream) { act(b, 'urlo'); shriek(.8 * near01(b) + .1, b.s.leggero ? 2.4 : 1.1 / Math.sqrt(b.S)); shake = Math.max(shake, .3); }
  if (b.s.avviso && !met.has(b.kind)) { met.add(b.kind); say(b.s.avviso, 6); }
}
function strike(b, n, dx, dz) {
  if (b.dead) return; if (!grottaMia()) return colpoLontano(b, n, dx, dz); if (b.s.corazza && !(b.sciolto > 0)) { n *= b.s.corazza; tell('ghiaccio', 'La corazza di ghiaccio assorbe quasi tutto. Attira il Guardiano vicino a un braciere acceso.', 7); } if (b.scop > 0) n *= SCATTO.forte; b.hp -= n / liv().resistenza; flinch(b, dx, dz, b.s.leggero ? 2 : 1); if (!b.air) { b.vx += dx * 1.6 / b.S; b.vz += dz * 1.6 / b.S; }
  if (b.hp > 0) { if (b.st == 'terra') notice(b); else if (b.st == 'soffitto') drop(b); return; }
  soccombe(b);
}
function soccombe(b) {
  bugs.splice(bugs.indexOf(b), 1); stats.kills++; if (grottaMia()) { if (insieme()) grida({ e: 'morto', i: b.id }); else if (!b.mother) grida({ e: 'preda', k: b.kind }); } GU.prede++; premiale(b, 2); vantaggio(b); if (b.s.corazza) caduto(b); if (b.st == 'soffitto') { b.air = true; b.vy = 0; } b.vx = b.vz = 0; killSpider(b, .4 + near01(b)); burst(cave, mid(b, bC), { n: b.s.leggero ? 10 : 22, c: b.s.pozza ? 0x8fc41a : 0x7a1018, sp: 4, up: 5, size: .09, life: .7 }); if (b.s.premio) dropOrb(b.x, Math.max(b.y, floorH(b.x, b.z)) + .8, b.z, b.s.premio);
}
const desti = () => { let n = 0; for (const b of bugs) if (b.m.visible) n++; return n; };   // quelli che si vedono e si muovono
const bank = z => mondo > 1 ? NIV.settore(z) : z > -21 ? 0 : z > DOOR ? 1 : 2, BANKS = [[-19.7, 6], [-61, -36.4], [-101, DOOR - 2.5]], kids = m => { let n = 0; for (const b of bugs) if (b.mother == m) n++; return n; };
function stepBug(b, dt, t) {
  if (b.s.corazza) return stepGuardiano(b, dt, t);
  if (b.q?.grande) { const qui = b.m.visible = b.q == H.q; if (!qui) return; }   // chi abita le caverne enormi si muove solo quando ci sei
  if (b.rt > 0 && !b.air) { b.rt -= dt; if (Math.random() < dt * 7) puffAt(cave, b.x, b.y + b.h, b.z, { c: 0xcfeeff, size: b.S * 1.2, grow: 1.7, life: .8, o: .35, vy: .3 }); dt *= b.rk; }   // rallentato: per lui il tempo scorre piano
  const s = b.s, dx = H.p.x - b.x, dz = H.p.z - b.z, d = Math.hypot(dx, dz) || 1, same = b.q == H.q && (b.q || bank(H.p.z) == bank(b.z)) && !H.down, to = Math.atan2(-dx, -dz), off = Math.abs(wrap(to - b.yaw)); b.t += dt; b.cd -= dt; b.leap -= dt; b.scop = Math.max(0, (b.scop || 0) - dt);
  b.look = d < 20 && b.st != 'agguato' ? b.eye.set(H.p.x, H.p.y + 1.3, H.p.z) : null;
  if (b.st == 'agguato') { if (!H.relic || H.dark > 1.2) return; b.m.visible = true; b.x = b.hx; b.z = b.hz; b.roll = Math.PI; b.y = roofH(b.x, b.z) - 2 * b.h; replant(b); drop(b); shriek(1); return; }
  if (b.air) {                                         // caduta, balzo, espulsione dal sacco
    b.vy -= (b.st == 'balzo' ? 17 : 23) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.w *= Math.exp(-4 * dt); if (b.roll > 0) b.roll = Math.max(0, b.roll - dt * 6.5); if (b.st == 'caduta') b.yaw = wrap(turnTo(b.yaw, to, 5 * dt));
    if (b.st == 'balzo' && !b.done && Math.hypot(dx, dz, H.p.y + 1 - b.y - b.h) < b.S * 1.15 + .55) { b.done = true; if (hurt(s.danno, b.x, b.z)) { b.vx *= .1; b.vz *= .1; if (s.gelo) gela(s.gelo); } }
    const g = floorH(b.x, b.z); if (b.vy < 0 && b.y <= g) { const hard = b.st == 'caduta'; b.y = g; b.air = false; b.roll = 0; b.vx *= .3; b.vz *= .3; b.act = ''; thud(b); if (hard) { shake = Math.max(shake, .5); notice(b); } else { b.st = 'caccia'; b.t = -.25; b.combo = false; if (!b.done) scopri(b); } }
  } else if (b.st == 'terra') {                        // vaga vicino al nido
    if ((b.wt -= dt) < 0) { b.wt = 1.5 + Math.random() * 3.5; const a = Math.random() * TAU, r = Math.random() * 2.6; b.gx = b.hx + Math.cos(a) * r; b.gz = b.hz + Math.sin(a) * r; }
    const gx = b.gx - b.x, gz = b.gz - b.z, g = Math.hypot(gx, gz), k = g > .5 ? 1.1 / g : 0; steer(b, dt, gx * k, gz * k, k ? Math.atan2(-gx, -gz) : b.yaw, 2.2); if (d < s.vista * cautela() && same) notice(b);
  } else if (b.st == 'soffitto') {
    if (Math.abs(b.x - b.hx) > 2.4) b.orbit = Math.sign(b.hx - b.x); const f = b.orbit > 0 ? -Math.PI / 2 : Math.PI / 2, k = Math.sin(t * .7 + b.seed) > -.35 ? 1.3 : 0; steer(b, dt, b.orbit * k * (Math.abs(wrap(f - b.yaw)) < .5 ? 1 : .1), 0, f, 2.4); b.y = roofH(b.x, b.z) - 2 * b.h; if (d < 6.5 && same) drop(b);
  } else {                                             // caccia
    let wx = 0, wz = 0, face = to; const ux = dx / d, uz = dz / d, reach = b.S * (b.K.skull ? 2.25 : 1.75) + .45, free = !b.act && b.t > 0;
    if (free && same && (d < 24 || SF.on)) {   // nella sfida vengono avanti da qualunque distanza: un'ondata non resta in sospeso

      if (s.distanza) { const k = d < s.distanza - 1.5 ? -1 : d > s.distanza + 2 ? 1 : 0; if ((b.wt -= dt) < 0) { b.wt = 2 + Math.random() * 3; b.orbit *= -1; } wx = (ux * k - uz * b.orbit * .55) * s.velocita; wz = (uz * k + ux * b.orbit * .55) * s.velocita; }
      else if (d > reach * .75) { const w = Math.sin(t * (s.leggero ? 4 : 2.3) + b.seed) * (d > 3 ? .7 : .25) + (SC.branco > 1 && d > 3 ? b.orbit * .5 : 0), v = s.velocita * (.35 + .65 * Math.max(0, Math.cos(off))); wx = (ux - uz * w) * v; wz = (uz + ux * w) * v; }
    }
    steer(b, dt, wx, wz, b.act == 'colpo' && b.at > BITE.up ? b.yaw : face, s.leggero ? 9 : 4.6); if (s.affondo && b.act == 'colpo' && b.at > BITE.up - .16 && !b.done && d > reach * .7) { const v = s.affondo * cautela() / .2; b.vx = -Math.sin(b.yaw) * v; b.vz = -Math.cos(b.yaw) * v; } b.y = floorH(b.x, b.z);
    if (free && same) {
      if (d < reach + (s.affondo || 0) * cautela() && off < .7 && b.cd < 0) { act(b, 'colpo'); b.combo = !b.combo && Math.random() < (s.doppio || 0); b.cd = b.combo ? 0 : 1.25 + Math.random() * .6; noise(.35, .22 * near01(b), 900, 2600, 4); }
      else if (s.balzo && b.leap < 0 && d > reach + .5 && d < 6.8 && off < .4 && H.p.y - b.y < 2.5) { act(b, 'carica'); clicks(.35, s.leggero ? 1.9 : 1); }
    }
    if (b.act == 'colpo' && b.at > BITE.up + .05 && !b.done) { b.done = true; noise(.16, .35 * near01(b), 1800, 300, 1.5); if (d < reach + .35 && off < .95 && Math.abs(H.p.y - b.y) < 1.5 + b.S * .5 && hurt(s.danno, b.x, b.z)) { if (s.gelo) gela(s.gelo); } else scopri(b); }
    if (b.act == 'carica' && b.at > CROUCH) { const vy = s.leggero ? 3.9 : 4.7, T1 = 2 * vy / 17, v = Math.min(11, (d + .2) / T1); act(b, ''); Object.assign(b, { st: 'balzo', air: true, vy, vx: ux * v, vz: uz * v, leap: 2.4 + Math.random() * 1.8 }); shriek(.4 * near01(b), s.leggero ? 2.8 : 1.35); }
    if (s.tela && free && same && d < 19 && off < .5 && b.cd < 0) { b.cd = s.tela.ogni * (.8 + Math.random() * .4); tesse(b); }
    if (s.figli && same && d < 26) stepBrood(b, dt, kids(b), 14 - desti(), (k, x, y, z, a) => { const q = hatch(k, x, y, z, a, 'nascita'); q.q = b.q; contieni(q); q.rage = 1; return q; });
  }
  /* confini: riva del lago, pareti, piedistallo, esploratrice, altri ragni */
  contieni(b);
  if (!b.air && b.st != 'soffitto') { if (mondo == 1) push(b, altar.x, altar.z, 2.1 + b.S * .5, 1); push(b, H.p.x, H.p.z, b.S * 1.35 + .35, 1); for (const o of bugs) if (o != b && !o.air && o.roll == 0) push(b, o.x, o.z, (b.S + o.S) * .95); if (queen && queen.roll == 0) push(b, queen.x, queen.z, 3.2); }
  animSpider(b, dt, t);
}
/* dentro la sua stanza, o dalla sua parte della grotta */
function contieni(b) {
  if (mondo > 1) return NIV.contieni(b);
  if (b.q) { const q = b.q, u = clamp(b.x * q.s - q.x0, q.riva, q.L - 3.4), l = q.w(u) * .7; b.x = q.s * (q.x0 + u); b.z = clamp(b.z, q.z0 - l, q.z0 + l); } else { const lim = cR(b.z) * .8, k = BANKS[bank(b.hz)]; b.x = clamp(b.x, -lim, lim); b.z = clamp(b.z, k[0], k[1]); }
}
function push(a, x, z, r, k = .3) { const dx = a.x - x, dz = a.z - z, d = Math.hypot(dx, dz); if (d < r && d > .001) { a.x += dx / d * (r - d) * k; a.z += dz / d * (r - d) * k; } }

/* ---------- un passo della grotta ---------- */
cave.onSplash = c => { flash.color.set(COL.acid); flash.position.set(c.x, c.y + 1.2, c.z); flash.intensity = 160; const d = Math.hypot(H.p.x - c.x, H.p.z - c.z); shake = Math.max(shake, .6 * clamp(1.4 - d / 8, 0, 1)); };
const tV = V(0, 0, 0), RELIC = V(0, 1.1, -47);
function stepCave(dt, t) {
  if (Q.slow > 0) { Q.slow -= dt; dt *= .28; }   // il colpo finale, al rallentatore
  stepGate(dt); stepHero(dt, t); stepBolts(dt); for (const b of [...bugs]) if (!b.gone) muoviRagno(b, dt, t); stepQueen(dt, t); stepOrbs(dt, t); if (SF.on) stepSfida(dt); else { stepAvventura(dt, t); stepCasse(dt, t); } stepCamera(dt);
  if (mondo > 1) return stepNivalis(dt, t); stepPortale(dt, t); if (mondo > 1) return;   // appena passati di là non valgono più le regole della grotta
  if (Q.won && !SF.on && grottaMia() && bugs.length && Math.random() < dt * 7) strike(bugs[0], 1e9, 0, 0);   // senza la Matriarca lo sciame si spegne
  /* reliquia e membrana */
  relic.rotation.y = t; halo.rotation.x = t * 1.3; relic.position.y = 2.6 + Math.sin(t * 2) * .12;
  if (!H.relic && H.p.distanceTo(RELIC) < 1.5) { H.relic = true; H.dark = 2.6; tone(2.4, .3, 180, 38); relic.visible = false; burst(cave, relic.position, { n: 26, c: COL.ice, k: 3, sp: 4, up: 4, size: .08, life: .9, g: 6 }); say('Hai la reliquia dei Primi, ma è spenta: portala alla colonia. Qualcosa si è svegliato.', 6); evo(); }
  /* luci e atmosfera */
  H.dark = Math.max(0, H.dark - dt); const lit = H.dark > 0 ? (H.dark > .5 ? .03 : Math.random() < .5 ? .1 : 1) : 1; lightHall(H.p.z < DOOR - 2, H.q && H.p.x * H.q.s - H.q.x0 > 1.5 ? H.q : null); lampsC.forEach((l, i) => { const sala = cave.hall && i in HLAMPS; if (sala && Q.won) l.color.lerp(dawn, damp(.5, dt)); l.intensity = l.i0 * lit * (sala ? .03 + Q.lamp : 1) * (i == 3 && H.relic || cave.q && !cave.q.lampade[i] ? .22 : 1) * (.9 + .1 * Math.sin(t * 7 + i * 3) * Math.sin(t * 3.1 + i)); });
  cave.fog.density += ((cave.hall ? .021 : H.q?.grande ? .017 : .036) - cave.fog.density) * damp(1.2, dt); heart.scale.setScalar(1 + Math.sin(t * 2.6) * .03); heart.material.emissiveIntensity = Q.won ? .05 : .45 + .25 * Math.sin(t * 2.6);
  cave.torch += ((cave.hall ? 30 : 130) - cave.torch) * damp(3, dt); torch.intensity = (H.dark > .5 ? 9 : cave.torch) * (Math.sin(t * .9) > .985 ? .3 : 1); flash.intensity = Math.max(0, flash.intensity - dt * 900); fill.position.copy(cam.position); fill.position.y += .9;
  torch.position.set(-Math.sin(H.yaw) * .75 - Math.cos(H.yaw) * .25 + H.p.x, H.p.y + 1.75, -Math.cos(H.yaw) * .75 + Math.sin(H.yaw) * .25 + H.p.z); cam.getWorldDirection(tV); torch.target.position.copy(torch.position).addScaledVector(tV, 12); torch.target.position.y += .5;
  beamsC.forEach((o, i) => o.material.uniforms.o.value = (.3 + Math.sin(t * .7 + i) * .08) * lit); mist.forEach((o, i) => o.position.x = o.x0 + Math.sin(t * .15 + i) * 2); dust.position.y = Math.sin(t * .3) * .4; if (Math.random() < dt * .12) clicks(.18);
  const ap = acid.geometry.attributes.position; for (let i = 0; i < ap.count; i++) ap.setZ(i, Math.sin(t * 1.6 + ap.getX(i) + ap.getY(i) * 1.3) * .1); ap.needsUpdate = true;
}
