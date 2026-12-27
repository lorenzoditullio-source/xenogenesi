// Nivalis, il mondo dei Primi: canyon di ghiaccio, freddo, bracieri, fari, il Guardiano e il finale con Varga.
// Usa la stessa scena delle caverne: mondo dice quale dei due pianeti si vede e quali misure valgono

/* ---------- misure ---------- */
const CREPA = [-41, -57], ARENA = -150;                                                     // orli del crepaccio, centro della cittadella
const PN = { freddo: 0, fuochi: [], fari: [], onda: false, muro: 1, aperto: false, capo: null, vinto: false, finita: '', visto: false, campo: -1, restano: null, morso: 0, fiato: 0, dentro: 0, ricorda: 0 };   // fuochi: accesi, fari: da 0 a 1, onda: il radar della colonia li aiuta, si accendono prima e da più lontano, campo: ultimo braciere acceso, restano: chi abita ancora qui quando torni nelle caverne, ricorda: secondi prima di ripetere a che cosa serve il muro
/* x, z. Gli ultimi tre stanno nella cittadella: si spengono quando sciolgono il Guardiano */
const FUOCHI = [[4, -15], [-5, -35], [5, -62], [-3, -86], [4, -117], [-11, -143], [11, -150], [-4, -161]].map(([x, z], i) => ({ x, z, arena: i > 4, pausa: 0 }));
const FARI = [[-9, -76], [9, -96], [-9, -110]].map(([x, z]) => ({ x, z }));
const AGGUATI = [['brinato', 'brinato'], ['brinato', 'tessitrice', 'brinato'], ['brinato', 'tessitrice', 'brinato', 'brinato']];
const ABITANTI = [['brinato', -6, -14], ['brinato', -4, -25], ['brinato', 5, -31], ['tessitrice', -5, -70], ['brinato', 4, -76], ['tessitrice', 6, -90], ['brinato', -5, -101], ['brinato', 4, -106]];
const GELO = { tempo: 45, caldo: 7, scalda: .45, ogni: 3, danno: .5 };                       // secondi per congelarsi, raggio del calore, recupero al secondo, ogni quanto fa male e quanto
const VARGA = { x: 3.2, z: -168.5 }, SETTORI = [[-38.5, 5], [-121, -60], [-168, -128]];
const NIV = {
  MURO: -124,
  largo: z => lerp(24 + Math.sin(z * .07) * 3 + Math.sin(z * .19 + 1) * 1.6, 31, smooth(-z, 126, 138) * (1 - smooth(-z, 166, 182))),
  terra(x, z) {
    const a = Math.abs(x) / NIV.largo(z), o = (nz(x * .09, .7, .1) - .5) * 1.6, buca = smooth(z + o, CREPA[1] - .7, CREPA[1] + .7) * (1 - smooth(z + o, CREPA[0] - .7, CREPA[0] + .7)) * (1 - smooth(a, .86, 1));
    return (nz(x * .03, .2, z * .03) - .5) * 2 * (1 - smooth(-z, 126, 134)) + (nz(x * .13, .4, z * .13) - .5) * .35 + Math.min(1, a) ** 6 * 1.4 + smooth(a, .82, 1.25) * (9 + nz(x * .045, .5, z * .045) * 15) - buca * 17;
  },
  plats: [[-1.5, -43.8, .5, 1.85], [1.8, -47.3, .9, 1.85], [-1.4, -50.9, 1.2, 1.85], [1.3, -54.4, .7, 1.85]].map(([x, z, top, r]) => ({ x, z, top, r })),
  fine: () => PN.aperto ? -172 : NIV.MURO + 1.6,
  settore: z => z > -49 ? 0 : z > NIV.MURO ? 1 : 2,
  contieni(b) { const k = SETTORI[NIV.settore(b.hz)], l = NIV.largo(b.z) * .72; b.x = clamp(b.x, -l, l); b.z = clamp(b.z, k[0], k[1]); },
  /* accanto all'ultimo braciere acceso fuori dalla cittadella, altrimenti dove si arriva */
  campo() { const f = FUOCHI[PN.campo]; return f ? [f.x - Math.sign(f.x) * 1.9, f.z] : [0, 2]; },
  riparo() { const { x, z } = H.p; return H.down > 0 || PN.capo || z < CREPA[0] + 2 && z > CREPA[1] - 2 ? NIV.campo() : [x, z]; },
  rinasci() {
    const [x, z] = NIV.campo(); stats.falls++; Object.assign(H, { hp: massimo(), tiro: false, down: 0, hurt: 1, ground: true, yaw: 0, lento: 0 }); posa(x, z); PN.freddo = 0;
    const nessuno = nessunaInPiedi(); if (nessuno) for (let i = bugs.length; i--;) { const b = bugs[i]; if (b.mother || b.scorta) { releaseSpider(b); bugs.splice(i, 1); continue; } if (b == PN.capo) continue; Object.assign(b, { x: b.hx, z: b.hz, st: 'terra', air: false, roll: 0, vx: 0, vy: 0, vz: 0, act: '', rage: 0, look: null, filo: 0 }); b.y = walkS(b.x, b.z); replant(b); }
    const g = nessuno && PN.capo; if (g) { const t = g.s.vita / 6;   /* un terzo intero era un muro: a difficile ci si fermava sempre a un passo dalla fine */ g.hp = Math.ceil(g.hp / t) * t; bugs.splice(bugs.indexOf(g), 1); PN.vitaCapo = g.hp; releaseSpider(g); PN.capo = null; }
    if (nessuno) { for (const r of reti) r.o.visible = false; marks.forEach(m => m.o.visible = false); } say(g ? 'Armatura esaurita. Il Guardiano resta ferito: riparti dal braciere.' : 'Armatura esaurita. Riparti dall’ultimo braciere acceso.'); tanks();
  },
};
const acceso = f => PN.fuochi[FUOCHI.indexOf(f)];
function posa(x, z) { H.p.set(x, standH(x, z, 9), z); H.v.set(0, 0, 0); hero.A.y = null; hero.A.q.fresh = true; }
/* i bracieri fanno da ostacolo, i fari sono troppo alti per salirci */
for (const f of FUOCHI) NIV.plats.push({ x: f.x, z: f.z, r: .85, top: NIV.terra(f.x, f.z) + 1.05 }); for (const f of FARI) NIV.plats.push({ x: f.x, z: f.z, r: 1.15, top: 14 });

/* ---------- le due scene ---------- */
const grotta = new T.Group(), nivalis = new T.Group();
{
  const vivi = new Set([hero, blob, torch, torch.target, flash, fill, fune, cave.fx.m, ...lampsC, ...cave.fx.puffs.map(q => q.s), ...cave.pools.map(q => q.m), ...bolts.map(q => q.o), ...orbs.map(q => q.g), ...marks.map(q => q.o), ...waves.map(q => q.o), ...spits.map(q => q.o), ...bugs.map(b => b.m)]);
  for (const o of [...cave.children]) if (!vivi.has(o) && !o.isLight) grotta.add(o);
  cave.add(grotta, nivalis); nivalis.visible = false;
}
const ariaC = cave.environment; let ariaN = null;                                           // i riflessi di Nivalis si calcolano al primo arrivo: l'avvio resta veloce
const ARIA = {
  1: { sfondo: 0x04100f, nebbia: 0x082322, fitta: .036, polvere: 0x5f8a80, cielo: 0x63b5ac, suolo: 0x4a2838, luce: 1.25, riflessi: () => ariaC },
  2: { sfondo: 0x0a1a30, nebbia: 0x16324f, fitta: .0135, polvere: 0xdcecff, cielo: 0x86b0e8, suolo: 0x2c4468, luce: 1.15, riflessi: () => ariaN ??= envMap(0x24507a, 0x0a1626, [[0x6affc0, 3, -8, 12, -10, 3], [0xb48cff, 3, 10, 11, 4, 3], [0xe8f4ff, 9, 5, 15, 8, 1.5]]) },
};
const volta = cave.children.find(o => o.isHemisphereLight), luna = new T.DirectionalLight(0xbcd8ff, 1.5); luna.position.set(30, 46, 22); luna.visible = false; cave.add(luna);

/* ---------- il canyon ---------- */
const FIN = -200, ghiaccio = mat(0x9cd0ea, { emissive: 0x0c4468, emissiveIntensity: .45, roughness: .14, metalness: .15, flatShading: true }), pietra = mat(0x3a4c62, { kind: 'metal', metalness: .5 });
{
  const p = [], idx = [], A = coarse ? 76 : 120, N = coarse ? 170 : 260, st = (20 - FIN) / N;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= A; i++) { const z = 20 - j * st, u = i / A * 2 - 1, x = u * NIV.largo(z) * 1.55; p.push(x, NIV.terra(x, z) + (z > 9 ? smooth(z, 10, 17) * 13 : 0) + smooth(-z, 178, 190) * 16, z); if (i < A && j < N) { const q = j * (A + 1) + i; idx.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); add(nivalis, g, mat(0xffffff, { kind: 'neve', side: 2 })).castShadow = false;

  let q = 11; const r = () => (q = q * 16807 % 2147483647) / 2147483647, punta = loft([[0, -.5, 0, .9], [.06, -.2, .03, .62], [-.04, .15, 0, .34], [.02, .5, 0, .01]], 8, 6), aghi = [], monti = [], pezzi = []; r();
  for (let i = 0; i < 150; i++) { const z = 9 - r() * 183, s = i % 2 ? 1 : -1, x = s * NIV.largo(z) * (.8 + r() * .16), h = 1 + r() ** 2 * 6; if (z < CREPA[0] + 2 && z > CREPA[1] - 2) continue; aghi.push([x, NIV.terra(x, z) + h * .36, z, .28 + h * .16, h, (r() - .5) * .5, r() * 6]); }
  for (let i = 0; i < 46; i++) { const z = 24 - i * 5, s = i % 2 ? 1 : -1, x = s * (NIV.largo(z) * 1.5 + 6 + r() * 12), h = 26 + r() * 34; monti.push([x, h * .28, z, 9 + r() * 8, h, 0, r() * 6]); }
  scatter(nivalis, punta, ghiaccio, aghi); scatter(nivalis, punta, mat(0xffffff, { kind: 'neve' }), monti).castShadow = false;
  /* pilastri del crepaccio, archi e colonne dei Primi */
  for (const [i, c] of NIV.plats.slice(0, 4).entries()) add(nivalis, loft([[0, -17, 0, 2.6], [.3, -8, .1, 1.7], [-.1, -1.6, 0, 1.55], [0, -.35, 0, 1.95], [0, 0, 0, 1.85], [0, .01, 0, .01]], 26, 12), mat(0xffffff, { kind: 'neve' }), c.x, c.top, c.z, 0, i);
  for (const z of [-7, -61, -128]) for (const s of [-1, 1]) { const x = s * Math.min(12, NIV.largo(z) * .7), y = NIV.terra(x, z); pezzi.push([loft([[x, y - .6, z, 1], [x * 1.03, y + 4, z, .8], [x * .8, y + 8.4, z - .3, .62], [x * .38, y + 10.6, z, .5], [x * .1, y + 10.9, z, .34]], 30, 6), 0xffffff]); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .26, x = Math.sin(a) * 18.6, z = ARENA + Math.cos(a) * 19.5, h = 3.5 + (i * 7 % 5) * 1.5; if (Math.abs(x) < 7) continue; pezzi.push([G.cyl(.75, 1, h, 6), 0xffffff, x, NIV.terra(x, z) + h / 2 - .2, z], [G.box(2.2, .5, 2.2), 0xffffff, x, NIV.terra(x, z) + h, z, 0, a, i % 3 ? 0 : .3]); }
  add(nivalis, fuse(pezzi), pietra);
}
const muro = new T.Group(); nivalis.add(muro); muro.position.z = NIV.MURO;
{ let q = 3; const r = () => (q = q * 16807 % 2147483647) / 2147483647; r(); for (let i = -13; i <= 13; i++) { const x = i * 2.35, h = 9 + r() * 5; add(muro, G.cyl(.6, 1.75, h, 6), ghiaccio, x, NIV.terra(x, NIV.MURO) + h / 2 - 1, r() * .8 - .4, (r() - .5) * .12, r() * 3, (r() - .5) * .16); } }

/* bracieri e fari */
const fuoco = glow(0xff7a2c, 3.2), alone = (c, s) => { const o = new T.Sprite(new T.SpriteMaterial({ map: puff, color: new T.Color(c).multiplyScalar(1.7), transparent: true, opacity: .55, depthWrite: false, blending: 2 })); o.scale.set(s, s, 1); return o; };
const lingua = loft([[0, -.5, 0, .2], [.04, -.2, .02, .34], [-.05, .15, 0, .2], [.05, .5, 0, .01]], 12, 7);
for (const f of FUOCHI) {
  f.y = NIV.terra(f.x, f.z); f.g = new T.Group(); f.g.position.set(f.x, f.y, f.z); nivalis.add(f.g); add(f.g, G.cyl(.42, .72, .8, 6), pietra, 0, .35, 0); add(f.g, G.cyl(.85, .5, .34, 8), pietra, 0, .86, 0); add(f.g, G.tor(.8, .06, 5, 20), M.cobalt, 0, 1.03, 0, Math.PI / 2);
  f.fiamma = new T.Group(); f.fiamma.position.y = 1.5; f.g.add(f.fiamma); for (let i = 0; i < 3; i++) add(f.fiamma, lingua, fuoco, Math.sin(i * 2.1) * .2, i ? -.12 : .05, Math.cos(i * 2.1) * .2, 0, i * 2).castShadow = false; f.fiamma.add(alone(0xff8a3c, 4)); f.tinta = 0xff8436;
}
const SPENTO = new T.Color(0x1d3a44), ACCESO = new T.Color(0x5affd8);   // il cristallo dei fari e dei sigilli
const luceFaro = () => new T.ShaderMaterial({ uniforms: { o: { value: 0 } }, transparent: true, blending: 2, depthWrite: false, side: 2, vertexShader: 'varying vec3 n,p;varying float h;void main(){vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;n=normalMatrix*normal;h=uv.y;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 n,p;varying float h;uniform float o;void main(){float e=pow(abs(dot(normalize(n),normalize(p))),2.);gl_FragColor=vec4(vec3(.35,1.,.85)*e*(1.-h)*o*smoothstep(1.,6.,length(p)),1.);}' });
for (const f of FARI) {
  f.y = NIV.terra(f.x, f.z); f.g = new T.Group(); f.g.position.set(f.x, f.y, f.z); nivalis.add(f.g); f.tinta = 0x5affd8;
  add(f.g, G.cyl(.55, 1.2, 6, 5), pietra, 0, 2.7, 0); add(f.g, G.cyl(1.5, 1.7, .4, 5), pietra, 0, .1, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .63; add(f.g, G.box(.12, .9, .12), M.ice, Math.sin(a) * .88, 1.7, Math.cos(a) * .88).castShadow = false; }
  f.lente = add(f.g, new T.OctahedronGeometry(.75), mat(0x5affd8, { emissive: 0x5affd8, emissiveIntensity: .15 }), 0, 6.7, 0); f.cerchio = add(f.g, G.tor(3, .05, 4, 48), M.ice, 0, .25, 0, Math.PI / 2); f.cerchio.castShadow = false;
  f.raggio = add(f.g, new T.CylinderGeometry(1.7, .5, 90, 20, 1, true), luceFaro(), 0, 52, 0); f.raggio.castShadow = f.raggio.receiveShadow = false;
}
/* tre sigilli sul muro, uno per faro e con lo stesso cristallo. Quando un faro si accende un raggio sottile raggiunge il suo: così si vede da che cosa dipende il muro.
   k: a che punto è il raggio, da 0 a 1 */
const SIGILLI = [0, 4.7, -4.7].map((x, i) => {
  const f = FARI[i], y = NIV.terra(x, NIV.MURO + 2) + 5.2, g = new T.Group(); g.position.set(x, y, 1.9); muro.add(g); add(g, G.cyl(1.35, 1.6, .5, 6), pietra, 0, 0, -.45, Math.PI / 2);
  const o = add(g, new T.OctahedronGeometry(.9), mat(0x5affd8, { emissive: 0x5affd8, emissiveIntensity: .15 })), da = V(f.x, f.y + 6.7, f.z), via = V(x, y, NIV.MURO + 1.9).sub(da), L = via.length();
  const filo = add(nivalis, new T.CylinderGeometry(.07, .07, 1, 6, 1, true), new T.MeshBasicMaterial({ color: new T.Color(0x5affd8).multiplyScalar(1.6), transparent: true, opacity: 0, blending: 2, depthWrite: false, fog: false })); filo.castShadow = filo.receiveShadow = false; filo.quaternion.setFromUnitVectors(V(0, 1, 0), via.normalize());
  return { o, filo, da, via, L, k: 0 };
});
function fariAccesi() { let n = 0; for (const k of PN.fari) if (k >= 1) n++; return n; }
/* il Cuore, in fondo alla cittadella */
const cuore = new T.Group(); cuore.position.set(0, NIV.terra(0, -176) + 5.2, -176.5); nivalis.add(cuore);
const nucleo = add(cuore, G.ball(1.9, 1), mat(0x9fe8ff, { emissive: 0x4fd8ff, emissiveIntensity: 1.1, roughness: .1, flatShading: true })), anelli = [3, 3.8, 4.6].map((r, i) => add(cuore, G.tor(r, .14, 6, 48), i % 2 ? M.cobalt : pietra)); cuore.add(alone(0x4fd8ff, 9)); add(nivalis, G.cyl(2.4, 4.4, 2.4, 8), pietra, 0, NIV.terra(0, -176) + .4, -176.5);
/* Varga: la stessa armatura, consumata e color corallo */
const varga = makeHero(), posaV = { p: V(VARGA.x, NIV.terra(VARGA.x, VARGA.z), VARGA.z), v: V(0, 0, 0), ground: true, yaw: Math.PI, pitch: 0, down: false, aim: V(VARGA.x, 1.4, -150), muzzle: V(0, 0, 0), vy: 0, floor: (x, z) => NIV.terra(x, z), onLand() { } };
varga.material.color.setRGB(1, .5, .38); varga.A.q.onStep = () => { }; nivalis.add(varga);

/* ---------- cielo e neve ---------- */
const cielo = new T.Mesh(new T.SphereGeometry(190, 32, 20), new T.ShaderMaterial({
  uniforms: { uN: U.uN, uT: U.uT }, side: 1, depthWrite: false, fog: false, vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 w;uniform highp sampler3D uN;uniform float uT;
    void main(){vec3 d=normalize(w);float h=max(d.y,0.);vec3 c=mix(vec3(.03,.075,.15),vec3(.004,.01,.035),smoothstep(0.,.65,h));vec2 p=d.xz/(h+.3);
    float n=texture(uN,vec3(p*.085,uT*.0035)).a,m=texture(uN,vec3(p*.05+.4,uT*.005)).a,raggi=.45+.9*texture(uN,vec3(p.x*.7+n,p.y*.12,uT*.02)).a;
    float a=(smoothstep(.09,0.,abs(n-.48))+smoothstep(.07,0.,abs(m-.55))*.7)*raggi*smoothstep(.06,.3,h)*(1.-smoothstep(.75,1.,h)*.6);c+=mix(vec3(.04,.75,.42),vec3(.38,.16,.85),smoothstep(.25,.8,h+n*.35-.1))*a*.75;
    vec3 k=floor(d*130.);float s=fract(sin(dot(k,vec3(12.99,78.23,37.72)))*43758.5);c+=vec3(.8,.9,1.)*smoothstep(.9965,1.,s)*smoothstep(.05,.3,h)*.9;
    float l=distance(d,normalize(vec3(.5,.42,-.75)));c+=vec3(.95,.97,1.)*smoothstep(.1,.094,l)*(.55+.6*texture(uN,d*1.7).a)+vec3(.12,.2,.34)*smoothstep(.45,.1,l)*.55;gl_FragColor=vec4(c,1.);}`
})); cielo.renderOrder = -1; cielo.frustumCulled = false; nivalis.add(cielo);
const neve = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: (coarse ? 500 : 1100) * 3 }, () => Math.random() * 40), 3)), new T.ShaderMaterial({
  uniforms: { uT: U.uT, c: { value: cam.position }, g: { value: coarse ? 90 : 60 } }, transparent: true, depthWrite: false,
  vertexShader: 'uniform vec3 c;uniform float uT,g;varying float o;void main(){vec3 q=position;q.y-=uT*(1.3+fract(position.x*3.7));q.x+=uT*1.4+sin(uT+position.z)*.4;q=mod(q-c+20.,40.)+c-20.;vec4 m=viewMatrix*vec4(q,1.);o=smoothstep(20.,8.,-m.z)*smoothstep(.4,2.,-m.z);gl_PointSize=clamp(g/-m.z,1.5,9.);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'varying float o;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,.93,1.),smoothstep(.5,.1,r)*o*.75);}'
})); neve.frustumCulled = false; nivalis.add(neve);

/* ---------- portale: uno nella sala della Matriarca, uno all'arrivo ---------- */
const vortice = new T.ShaderMaterial({ uniforms: { uN: U.uN, uT: U.uT }, transparent: true, side: 2, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;uniform highp sampler3D uN;uniform float uT;void main(){float r=length(q),a=atan(q.y,q.x)+uT*.5-r*3.;float n=texture(uN,vec3(cos(a)*r*.35,sin(a)*r*.35,uT*.03)).a;vec3 c=mix(vec3(.02,.1,.25),vec3(.35,1.1,1.3),smoothstep(.4,.7,n))+vec3(.5,1.2,1.4)*smoothstep(.75,1.,r);gl_FragColor=vec4(c,smoothstep(1.,.96,r)*.95);}' });
const portali = [[grotta, -100.6], [nivalis, 9]].map(([s, z], i) => { const g = new T.Group(); g.position.set(0, (i ? NIV.terra(0, 8) : floorH(0, -100)) + 2.3, z); s.add(g); add(g, new T.CircleGeometry(2.2, 40), vortice).castShadow = false; add(g, G.tor(2.35, .24, 8, 40), pietra); g.giro = add(g, G.tor(2.72, .07, 5, 9), M.ice); g.giro.castShadow = false; return g; });
portali[0].visible = false;
/* un anello per il rampino sopra il crepaccio */
{ const a = { x: 0, y: 6.4, z: -49, q: null, mondo: 2 }; a.g = new T.Group(); a.g.position.set(a.x, a.y, a.z); nivalis.add(a.g); a.o = add(a.g, G.tor(.42, .08, 8, 26), M.ice); a.o.castShadow = false; add(nivalis, loft([[-27, 4, -49, 2.4], [-14, 8.4, -49, 1.1], [-6, 8.6, -49.3, .55], [0, 6.95, -49, .22], [6, 8.8, -48.7, .55], [14, 8.4, -49, 1.1], [27, 4, -49, 2.4]], 36, 7), ghiaccio); ANELLI.push(a); }

/* passa da un pianeta all'altro: luci, aria, abitanti */
function cambiaMondo(m) {
  if (m == mondo) return; if (m == 1) PN.restano = bugs.filter(b => !b.scorta && !b.s.corazza && !b.mother).map(b => [b.kind, b.hx, b.hz]);
  bugs.forEach(releaseSpider); bugs.length = 0; PN.capo = null; for (let i = corpses.length; i--;) if (corpses[i].sc == cave) { releaseSpider(corpses[i]); corpses.splice(i, 1); }
  for (const l of [bolts, marks, waves, spits, reti]) for (const o of l) o.o.visible = false; for (const o of orbs) o.g.visible = false; for (const q of cave.pools) { q.m.visible = false; q.now = 0; } H.tiro = false; H.gancio = null; H.lento = 0; H.q = null;
  mondo = m; const a = ARIA[m]; grotta.visible = m == 1; nivalis.visible = luna.visible = m > 1; cave.background.set(a.sfondo); cave.fog.color.set(a.nebbia); cave.fog.density = a.fitta; cave.dustC = a.polvere; cave.environment = a.riflessi(); volta.color.set(a.cielo); volta.groundColor.set(a.suolo); volta.intensity = a.luce;
  if (m == 1) { LAMPS.forEach(([c, i, x, y, z], k) => { const l = lampsC[k]; l.color.set(c); l.position.set(x, y, z); l.i0 = i * .8; }); cave.hall = null; } resize();
}
const ARRIVO = [
  { luogo: 'cave', da: [-6, 5, 7], a: [-4, 4, 3], verso: [0, 4, -30], titolo: 'Dall’altra parte', testo: 'Il portale resta acceso alle tue spalle. Sopra di te ci sono stelle che nessuna carta della colonia riporta. Questo è Nivalis, il mondo da cui i Primi sono fuggiti.' },
  { luogo: 'cave', da: [-1, 4.4, -4], a: [1, 2.6, -8], verso: [4, 1.2, -15], titolo: 'Il freddo è il primo nemico', testo: 'Lontano dai fuochi l’armatura si congela. I bracieri dei Primi si accendono quando ti avvicini: scaldano, e sono il punto da cui riparti se cadi.' },
  { luogo: 'cave', da: [2, 6, -64], a: [0, 7, -67], verso: [-9, 5, -76], titolo: 'Tre fari spenti', testo: 'Varga ha lasciato altri messaggi. Parla di una cittadella dietro un muro di ghiaccio, che cade solo quando i tre fari sono accesi. Se è ancora viva, è lì.' },
];
function entra() { posa(0, 2); H.yaw = 0; H.pitch = -.04; PN.freddo = 0; PN.dentro = 0; setView('cave'); say('Il freddo sale: segui la luce fino al primo braciere.', 7); salva(); }
function attraversa(da) {
  if (!da) grida({ e: 'mondo', m: 3 - mondo }); if (da && view != 'cave') { const m = 3 - mondo; cambiaMondo(m); if (m > 1) { PN.visto = true; if (grottaMia()) for (const [k, x, z] of PN.restano || ABITANTI) abita(k, x, z); posa(0, 2); H.yaw = 0; } else { posa(0, -94.5); H.yaw = Math.PI; } PN.dentro = 0; return; }   // chi è nella colonia ci arriverà scendendo
  tone(1.2, .2, 220, 880, 'sine'); noise(1.2, .4, 400, 3000, 2);
  if (mondo > 1) { cambiaMondo(1); posa(0, -94.5); H.yaw = Math.PI; PN.dentro = 0; veil = 1; setView('cave'); say('Sei di nuovo nella sala della Matriarca. Il portale resta aperto.', 6); return salva(); }
  cambiaMondo(2); if (grottaMia()) for (const [k, x, z] of PN.restano || ABITANTI) abita(k, x, z); firing = false; for (const k in keys) keys[k] = false; if (PN.visto || DU.on) { PN.visto = true; entra(); veil = 1; } else { PN.visto = true; apriStoria(ARRIVO, entra); }
}
function abita(k, x, z, st = 'terra') { const b = hatch(k, x, walkS(x, z), z, z * 1.7, st); b.filo = 0; replant(b); return b; }
function stepPortale(dt, t) {
  const p = portali[0]; p.visible = Q.won && !SF.on; if (!p.visible) return; p.giro.rotation.z = t * .6; PN.dentro += dt; if (H.p.z < -98.4 && Math.abs(H.p.x) < 2 && PN.dentro > 1 && !H.down) attraversa();
}

/* ---------- freddo e ragnatele ---------- */
const gela = n => { if (DU.finto) return grida({ e: 'gelo', n }); if (occupato()) return; PN.freddo = Math.min(1, PN.freddo + n); };
const caldo = (x, z) => { for (const f of FUOCHI) if (acceso(f) && Math.hypot(x - f.x, z - f.z) < GELO.caldo) return true; for (const [i, f] of FARI.entries()) if (PN.fari[i] >= 1 && Math.hypot(x - f.x, z - f.z) < GELO.caldo) return true; return PN.vinto && z < NIV.MURO; };
const reti = Array.from({ length: 6 }, () => { const o = new T.Group(); for (let i = 1; i < 4; i++) add(o, G.tor(i * .2, .022, 4, 8), M.ice).castShadow = false; for (let i = 0; i < 4; i++) add(o, G.cyl(.02, .02, 1.3, 4), M.ice, 0, 0, 0, 0, 0, i * Math.PI / 4).castShadow = false; o.visible = false; cave.add(o); return { o, v: V(0, 0, 0), t: 0, lento: 0 }; }), nT = V(0, 0, 0);
function tesse(b) { act(b, 'urlo'); b.filo = .5; clicks(.4 * near01(b), 1.8); }
function lanciaRete(b) {
  const r = reti.find(q => !q.o.visible); if (!r) return; r.o.position.set(b.x - Math.sin(b.yaw) * b.S, b.y + b.h + .2, b.z - Math.cos(b.yaw) * b.S); r.v.set(H.p.x, H.p.y + 1, H.p.z).sub(r.o.position).normalize().multiplyScalar(b.s.tela.velocita); r.t = 2.2; r.lento = b.s.tela.lento; r.o.visible = true; if (insieme()) grida({ e: 'rete', p: tondo3(r.o.position), v: tondo3(r.v), l: r.lento }); r.o.lookAt(H.p.x, H.p.y + 1, H.p.z); noise(.2, .3 * near01(b), 2600, 900, 3);
}
function stepReti(dt) {
  for (const r of reti) if (r.o.visible) {
    const p = r.o.position; r.t -= dt; p.addScaledVector(r.v, dt); r.o.rotateZ(dt * 5); if (r.t < 0 || p.y < standH(p.x, p.z, p.y)) { r.o.visible = false; continue; }
    if (nT.set(H.p.x, clamp(p.y, H.p.y + .2, H.p.y + 1.7), H.p.z).distanceTo(p) < .85 && !H.down) { r.o.visible = false; H.lento = r.lento; noise(.3, .4, 900, 300, 2); burst(cave, p, { n: 12, c: COL.ice, k: 2, sp: 2, up: 2, size: .05, life: .6 }); tell('rete', 'Una ragnatela ti rallenta. Schiva di lato quando la Tessitrice la lancia.'); }
  }
}

/* ---------- il Guardiano ---------- */
const COLPI = { ogni: [4.6, 3.4, 2.5], preavviso: 1.05, volo: .85, raggio: 3.6, danno: 2, vicino: 5.5, sciolto: 7.5, stordito: 2.6, spento: 9 };   // vicino: distanza dal braciere a cui il ghiaccio si scioglie, spento: secondi prima che il braciere si possa riaccendere
function svegliaGuardiano() {
  const b = PN.capo = abita('guardiano', 0, -160, 'arrivo'); Object.assign(b, { yaw: Math.PI, sciolto: 0, salto: 3, tm: 0, hp: PN.vitaCapo || b.s.vita }); b.onda = Math.ceil(b.hp / b.s.vita * 3); b.y += 24; b.air = true; b.vy = -8; replant(b); shriek(1); shake = .8; say('Il Guardiano. Il ghiaccio lo protegge: mettiti accanto a un braciere e fatti saltare addosso, il fuoco lo scioglierà.', 9);
}
function atterra(b) {
  b.air = false; b.y = walkS(b.x, b.z); b.vx = b.vz = b.vy = 0; b.act = ''; thud(b); shake = Math.max(shake, .8); ripple(b.x, b.z); burst(cave, { x: b.x, y: b.y + .3, z: b.z }, { n: 26, c: 0xdff2ff, k: 1.4, sp: 7, up: 6, size: .1, life: .8 }); perTutti(() => { if (Math.hypot(H.p.x - b.x, H.p.z - b.z) < COLPI.raggio && H.p.y - b.y < 2) { hurt(COLPI.danno, b.x, b.z); gela(.2); } });
  const f = FUOCHI.find(f => f.arena && acceso(f) && Math.hypot(f.x - b.x, f.z - b.z) < COLPI.vicino); b.st = 'caccia'; b.t = 0;
  if (f) { PN.fuochi[FUOCHI.indexOf(f)] = false; grida({ e: 'spento', i: FUOCHI.indexOf(f) }); f.pausa = COLPI.spento; b.sciolto = COLPI.sciolto; b.st = 'stordito'; noise(1.2, .6, 5200, 700, .8, 'highpass'); burst(cave, { x: b.x, y: b.y + 2, z: b.z }, { n: 40, c: COL.ice, k: 2, sp: 6, up: 7, size: .14, life: 1.1 }); for (let i = 0; i < 6; i++) puffAt(cave, b.x + Math.sin(i) * 2, b.y + 1, b.z + Math.cos(i) * 2, { c: 0xe8f6ff, size: 2.4, grow: 2.4, life: 1.6, o: .4, vy: 2 }); say('Il ghiaccio si è sciolto: spara adesso!', 4); }
}
function stepGuardiano(b, dt, t) {
  const s = b.s, dx = H.p.x - b.x, dz = H.p.z - b.z, d = Math.hypot(dx, dz) || 1, to = Math.atan2(-dx, -dz), off = Math.abs(wrap(to - b.yaw)), fase = 3 - Math.ceil(clamp(b.hp / s.vita, .01, 1) * 3); b.t += dt; b.cd -= dt; b.salto -= dt; b.sciolto = Math.max(0, b.sciolto - dt); b.look = b.st == 'stordito' ? null : b.eye.set(H.p.x, H.p.y + 1.3, H.p.z);
  b.u.uPulse.value = b.sciolto > 0 ? 2.2 + Math.sin(t * 9) * .6 : 1; b.u.uCrack.value.set(b.sciolto > 0 ? 0xff5a20 : s.colori.crepe); b.rage = 1;
  if (b.air) { b.vy -= 24 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.vy < 0 && b.y <= walkS(b.x, b.z)) atterra(b); }
  else if (b.st == 'stordito') { steer(b, dt, 0, 0, b.yaw, 1); if (b.t > COLPI.stordito) { b.st = 'caccia'; b.salto = Math.max(b.salto, 2.2); } }
  else if (b.st == 'mira') { steer(b, dt, 0, 0, Math.atan2(-(b.mx - b.x), -(b.mz - b.z)), 5); if (b.t > COLPI.preavviso - COLPI.volo * .5) { const T1 = COLPI.volo; b.st = 'volo'; b.air = true; act(b, ''); b.vx = (b.mx - b.x) / T1; b.vz = (b.mz - b.z) / T1; b.vy = 12 * T1 + (walkS(b.mx, b.mz) - b.y) / T1; noise(.4, .5, 300, 1200, 1); } }
  else {
    const reach = b.S * 1.9 + .6, libero = !b.act, k = libero && d > reach * .8 ? s.velocita * (b.sciolto > 0 ? .55 : 1) : 0; steer(b, dt, dx / d * k, dz / d * k, b.act == 'colpo' && b.at > BITE.up ? b.yaw : to, 2.4); b.y = walkS(b.x, b.z);
    if (libero && d < reach && off < .7 && b.cd < 0) { act(b, 'colpo'); b.cd = 2; noise(.4, .4, 500, 1600, 3); }
    if (b.act == 'colpo' && b.at > BITE.up + .05 && !b.done) { b.done = true; noise(.2, .6, 1200, 200, 1.5); if (d < reach + .4 && off < .9 && H.p.y - b.y < 2.4 && hurt(1.5, b.x, b.z)) gela(.15); }
    if (!b.act && b.salto < 0 && !H.down) { const l = NIV.largo(H.p.z) * .7; b.mx = clamp(H.p.x + H.v.x * .3, -l, l); b.mz = clamp(H.p.z + H.v.z * .3, SETTORI[2][0], SETTORI[2][1]); b.salto = COLPI.ogni[fase] + COLPI.preavviso; b.st = 'mira'; b.t = 0; mark(b.mx, b.mz, COLPI.raggio, COLPI.preavviso + COLPI.volo * .5, COL.ice); shriek(.5, .8); }
  }
  if (Math.ceil(b.hp / s.vita * 3) < b.onda) { b.onda--; for (const x of [-9, 9]) if (bugs.length < 12) { const q = abita('brinato', x, -152, 'caccia'); q.scorta = true; notice(q, false); neveSu(x, -152); } say('Il Guardiano chiama altri Brinati.', 3); }
  if (!b.air) { b.x = clamp(b.x, -NIV.largo(b.z) * .7, NIV.largo(b.z) * .7); b.z = clamp(b.z, ...SETTORI[2]); if (b.st != 'mira') push(b, H.p.x, H.p.z, b.S + .5, 1); } animSpider(b, dt, t);
}
function caduto() { PN.capo = null; PN.vinto = true; PN.freddo = 0; shake = 1; waves.forEach(w => w.o.visible = false); marks.forEach(m => m.o.visible = false); for (const b of [...bugs]) if (b.scorta) strike(b, 1e9, 0, 0); say('Il Guardiano è caduto. Accanto al Cuore c’è qualcuno: è Varga.', 9); salva(); }
const neveSu = (x, z) => { const y = NIV.terra(x, z); burst(cave, { x, y: y + .2, z }, { n: 16, c: 0xe4f2ff, k: 1.2, sp: 4, up: 6, size: .09, life: .7 }); for (let i = 0; i < 3; i++) puffAt(cave, x + i - 1, y + .4, z, { c: 0xe8f4ff, size: 1.4, grow: 2.4, life: 1, o: .4, vy: 1 }); };

/* ---------- la scelta finale ---------- */
const FINI = {
  casa: { titolo: 'La rotta di casa', chiude: 'La nave è ripartita con il calore del Cuore nella stiva. Su Nivalis, ogni notte, tre fari restano accesi.', pagine: [
    { luogo: 'cave', da: [-5, 4, -160], a: [-3, 4.4, -163], verso: [0, 5, -176], titolo: 'Il Cuore si spegne', testo: 'La luce passa nel tuo rampino, nella tuta, nel portale. Dopo mesi, sopra la colonia, i motori della nave si accendono.' },
    { luogo: 'colony', da: [-19, 7, 17], a: [-15, 9, 22], verso: [0, 4, 0], titolo: 'La rotta di casa', testo: 'Varga non è salita a bordo. «Qualcuno deve tenere accesi i fari» ha detto. «Se i Primi tornano, devono trovare una luce.»' }] },
  primi: { titolo: 'Xenogenesi', chiude: 'La colonia non è più sola. Umani e Primi dividono lo stesso cielo, e nessuno ha più dovuto cambiare corpo per restare vivo.', pagine: [
    { luogo: 'cave', da: [5, 4, -160], a: [3, 4.4, -163], verso: [0, 5, -176], titolo: 'Il Cuore batte ancora', testo: 'Un’onda di luce attraversa il ghiaccio. Le zampe diventano mani, gli occhi rossi si spengono. Renzi è il primo a rialzarsi.' },
    { luogo: 'colony', da: [15, 4, -4], a: [13, 6, 2], verso: [0, 3, 0], titolo: 'Xenogenesi', testo: 'I Primi escono dal nido a centinaia, storditi dalla luce. La nave non partirà. Ma da oggi questo pianeta non è più un posto da cui scappare.' }] },
};
function apriBivio() { fermo = 'bivio'; firing = false; for (const k in keys) keys[k] = false; stick.x = stick.y = 0; if (document.pointerLockElement) document.exitPointerLock(); document.body.classList.add('racconto'); $('bivio').hidden = false; $('casa').focus({ preventScroll: true }); }
function decidi(k, da) {
  if (fermo != 'bivio' && !da) return; if (!da) grida({ e: 'finale', k }); const f = FINI[k]; fermo = ''; PN.finita = k; $('bivio').hidden = true; bugs.forEach(releaseSpider); bugs.length = 0; if (k == 'primi') foes.forEach(f => f.hp = Math.min(f.hp, 1));
  apriStoria(f.pagine, () => { const torna = () => { setView('cave'); posa(0, -164); H.yaw = 0; $('msg').hidden = true; }; torna(); salva(); apriTitoli(() => { torna(); victory(f); }); });
}
$('casa').onclick = () => decidi('casa'); $('primi').onclick = () => decidi('primi');
addEventListener('keydown', e => { if (fermo == 'bivio' && e.code != 'Tab' && !e.ctrlKey && !e.metaKey) e.stopImmediatePropagation(); }, true);

/* ---------- un passo su Nivalis ---------- */
const fonti = [...FUOCHI, ...FARI], usate = new Set();
function accendi(i, da) {
  const f = FUOCHI[i]; PN.fuochi[i] = true; if (!da) grida({ e: 'fuoco', i }); noise(.7, .4, 500, 1800, 1); tone(.5, .1, 260, 520, 'sine'); burst(cave, { x: f.x, y: f.y + 1.3, z: f.z }, { n: 18, c: 0xff8a3c, k: 3, sp: 2, up: 5, size: .06, life: .9, g: 2 });
  if (f.arena) return; PN.campo = i; heal(2); tell('fuoco', 'Braciere acceso: ti scalda, ti ripara e se cadi riparti da qui.', 6); salva();
}
function stepNivalis(dt, t) {
  PN.dentro += dt; if (H.p.z > 7 && Math.abs(H.p.x) < 2 && PN.dentro > 2 && !H.down) return attraversa();
  /* bracieri: si accendono da soli quando arrivi */
  FUOCHI.forEach((f, i) => { f.pausa = Math.max(0, f.pausa - dt); if (!PN.fuochi[i] && !f.pausa && !H.down && Math.hypot(H.p.x - f.x, H.p.z - f.z) < 3.2) accendi(i); const si = f.fiamma.visible = !!PN.fuochi[i]; if (si) { const k = 1 + .14 * Math.sin(t * 11 + i) + .08 * Math.sin(t * 23 + i * 2); f.fiamma.scale.set(1, k, 1); f.fiamma.rotation.y = t * .9; if (Math.random() < dt * 3 && Math.abs(H.p.z - f.z) < 25) burst(cave, { x: f.x, y: f.y + 1.6, z: f.z }, { n: 1, c: 0xff8a3c, k: 3, sp: .5, up: 2.4, size: .035, life: 1.1, g: -1 }); } });
  /* fari: si resta nel cerchio finché non sono carichi */
  FARI.forEach((f, i) => {
    const k0 = PN.fari[i] || 0, vicino = Math.hypot(H.p.x - f.x, H.p.z - f.z) < (PN.onda ? 5 : 3) && !H.down; if (k0 < 1) { if (vicino) tell('faro', 'Resta nel cerchio finché il faro non si accende.'); const k = PN.fari[i] = clamp(k0 + (vicino ? dt / (PN.onda ? .8 : 2.5) : -dt / 5), 0, 1); if (k >= 1) { faro(i); grida({ e: 'faro', i }); } else if (vicino && Math.random() < dt * 9) tone(.08, .06, 400 + k * 900, 500 + k * 900, 'sine'); }
    const k = PN.fari[i]; f.lente.rotation.y = t * (.4 + k * 2); f.lente.material.color.lerpColors(SPENTO, ACCESO, k); f.lente.material.emissiveIntensity = .04 + k * k * 3.4; f.raggio.material.uniforms.o.value += ((k >= 1 ? .75 + .1 * Math.sin(t * 2 + i) : 0) - f.raggio.material.uniforms.o.value) * damp(2, dt); f.cerchio.visible = k < 1; f.cerchio.scale.setScalar((PN.onda ? 5 / 3 : 1) * (1 - k * .55));
    const s = SIGILLI[i], prima = s.k; s.k = k >= 1 ? Math.min(1, s.k + dt / .9) : 0; if (s.k == 1 && prima < 1) tone(1.4, .12, 1047, 1047, 'sine'); s.o.rotation.y = f.lente.rotation.y; s.o.material.color.copy(s.k == 1 ? ACCESO : SPENTO); s.o.material.emissiveIntensity = s.k == 1 ? 3.4 : .04;
    if (s.filo.visible = s.k > 0 && PN.muro > 0) { s.filo.scale.y = s.L * s.k; s.filo.position.copy(s.da).addScaledVector(s.via, s.L * s.k / 2); s.filo.material.opacity = PN.muro * (.6 + .12 * Math.sin(t * 3 + i)); }
  });
  if (PN.aperto && PN.muro > 0) { PN.muro = Math.max(0, PN.muro - dt / 2.4); muro.position.y = -17 * (1 - PN.muro) ** 2; shake = Math.max(shake, .25); if (Math.random() < dt * 14) neveSu((Math.random() - .5) * 20, NIV.MURO + 1); } muro.visible = PN.muro > 0;
  /* davanti al muro: perché è chiuso e che cosa serve. Si ripete ogni volta che ci si torna, se non c'è un altro messaggio */
  PN.ricorda -= dt; if (!PN.aperto && H.p.z < NIV.MURO + 9 && PN.ricorda <= 0 && sayT <= 0 && !H.down) { PN.ricorda = 20; say(`Il muro cade quando i tre fari sono accesi. ${['Mancano tutti e tre', 'Ne mancano due', 'Ne manca uno'][fariAccesi()]}: segui la freccia.`, 7); }
  /* freddo */
  const c = caldo(H.p.x, H.p.z); PN.freddo = clamp(PN.freddo + (c ? -GELO.scalda : 1 / GELO.tempo) * dt, 0, 1); PN.morso = PN.freddo >= 1 ? PN.morso - dt : Math.max(PN.morso, .6); if (PN.freddo > .6) tell('freddo', 'Stai gelando: torna vicino a un fuoco acceso.');
  if (PN.morso <= 0 && !H.down) { PN.morso = GELO.ogni; H.hurt = 0; hurt(GELO.danno); if (sayT <= 0) say('Il freddo ti sta consumando. Cerca un fuoco!', 2.5); }
  if ((PN.fiato -= dt) < 0) { PN.fiato = 2.4 - PN.freddo; puffAt(cave, H.p.x - Math.sin(H.yaw) * .4, H.p.y + 1.6, H.p.z - Math.cos(H.yaw) * .4, { c: 0xe8f4ff, size: .22, grow: 3, life: 1.1, o: .22, vy: .3 }); }
  /* crepaccio */
  if (H.p.y < -5 && !H.down) { H.tiro = false; H.hurt = 0; posa(0, H.p.z < -49 ? CREPA[1] - 2.6 : CREPA[0] + 2.6); hurt(1); say('Sei caduta nel crepaccio. Salta da un pilastro all’altro.'); }
  /* ragnatele, Guardiano, Varga */
  for (const b of bugs) if (b.filo > 0 && (b.filo -= dt) <= 0) { scambia(!!b.altra && inPiedi()); lanciaRete(b); scambia(false); } stepReti(dt);
  if (!PN.capo && !PN.vinto && PN.aperto && grottaMia() && (H.p.z < -132 && !H.down || inPiedi() && AL.p.z < -132)) svegliaGuardiano();
  varga.visible = PN.vinto; if (PN.vinto) { posaV.yaw = Math.atan2(-(H.p.x - VARGA.x), -(H.p.z - VARGA.z)); posaV.aim.set(H.p.x, H.p.y + 1.4, H.p.z); animHero(varga, dt, t, posaV); if (!PN.finita && !H.down && Math.hypot(H.p.x - VARGA.x, H.p.z - VARGA.z) < 2.6) return apriBivio(); }
  /* luci: le cinque lampade seguono le fonti di calore più vicine */
  usate.clear(); lampsC.forEach((l, i) => {
    let m = null, dm = 48; for (const f of fonti) { if (usate.has(f) || !(f.arena === undefined ? PN.fari[FARI.indexOf(f)] >= 1 : acceso(f))) continue; const d = Math.hypot(f.x - H.p.x, f.z - H.p.z); if (d < dm) { dm = d; m = f; } }
    if (m) { usate.add(m); l.color.set(m.tinta); l.position.set(m.x, m.y + 2.6, m.z); l.intensity = 75 * smooth(48 - dm, 0, 10) * (.88 + .12 * Math.sin(t * 9 + i * 3) * Math.sin(t * 5 + i)); } else if (i == 4 && H.p.z < -132) { l.color.set(0x4fd8ff); l.position.copy(cuore.position); l.position.z += 4; l.intensity = 110; } else l.intensity = 0;
  });
  nucleo.rotation.y = t * .4; nucleo.scale.setScalar(1 + Math.sin(t * 2.2) * .05); nucleo.material.emissiveIntensity = PN.finita == 'casa' ? .15 : 1.1; anelli.forEach((o, i) => o.rotation.set(t * (.3 + i * .12) + i, t * (.2 + i * .1), 0)); portali[1].giro.rotation.z = t * .6;
  H.dark = 0; torch.intensity = 18; flash.intensity = Math.max(0, flash.intensity - dt * 900); fill.position.copy(cam.position); fill.position.y += .9; torch.position.set(-Math.sin(H.yaw) * .75 - Math.cos(H.yaw) * .25 + H.p.x, H.p.y + 1.75, -Math.cos(H.yaw) * .75 + Math.sin(H.yaw) * .25 + H.p.z); cam.getWorldDirection(tV); torch.target.position.copy(torch.position).addScaledVector(tV, 12); cielo.position.copy(cam.position);
  if (Math.random() < dt * .22) noise(2.6, .07, 300 + Math.random() * 300, 700, 3);
}
function faro(i) {
  const f = FARI[i], n = fariAccesi(); [392, 523, 784].forEach((v, k) => setTimeout(() => tone(1, .14, v, v, 'sine'), k * 140)); shake = Math.max(shake, .4); heal(1); guadagna(5);
  AGGUATI[n - 1].forEach((k, j) => { if (!grottaMia() || bugs.length >= 14) return; const a = j * 1.5 - 1, x = f.x - Math.sign(f.x) * (6 + j), z = clamp(f.z + Math.sin(a) * 7, ...SETTORI[1]), b = abita(k, x, z, 'caccia'); b.scorta = true; neveSu(x, z); notice(b, !j); });
  if (n == 3) { PN.aperto = true; say('I tre fari sono accesi. Il muro di ghiaccio sta crollando.', 8); } else say(`Faro acceso, ${n} su 3. Qualcosa si è svegliato sotto la neve.`, 6); salva();
}

/* ---------- salvataggio ---------- */
const fotoNivalis = () => ({ fuochi: FUOCHI.map((f, i) => !!PN.fuochi[i] && !f.arena), fari: FARI.map((f, i) => PN.fari[i] >= 1), onda: PN.onda, vinto: PN.vinto, finita: PN.finita, visto: PN.visto, campo: PN.campo, restano: mondo == 1 ? PN.restano : null, vitaCapo: PN.capo?.hp || PN.vitaCapo || 0 });
function resetNivalis(s) {
  const l = v => Array.isArray(v) ? v : []; PN.fuochi = FUOCHI.map((f, i) => !!l(s?.fuochi)[i]); PN.fari = FARI.map((f, i) => l(s?.fari)[i] ? 1 : 0); PN.onda = !!s?.onda; PN.aperto = PN.fari.every(k => k); PN.muro = PN.aperto ? 0 : 1; muro.position.y = 0;
  Object.assign(PN, { freddo: 0, capo: null, vinto: !!s?.vinto, finita: FINI[s?.finita] ? s.finita : '', visto: !!s?.visto, campo: FUOCHI[s?.campo] ? s.campo : -1, restano: Array.isArray(s?.restano) ? s.restano.filter(b => SPECIE[b[0]] && Number.isFinite(b[1]) && Number.isFinite(b[2])) : null, vitaCapo: s?.vitaCapo > 0 ? s.vitaCapo : 0, morso: 0, dentro: 0, ricorda: 0 }); SIGILLI.forEach((q, i) => q.k = PN.fari[i]); for (const f of FUOCHI) f.pausa = 0; for (const r of reti) r.o.visible = false;
}
resetNivalis();
