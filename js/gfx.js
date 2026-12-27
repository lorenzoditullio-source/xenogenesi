// Resa grafica: rumore 3D, materiali, bagliori, correzione colore
const T = THREE, $ = i => document.getElementById(i), V = (x, y, z) => new T.Vector3(x, y, z);
const coarse = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (coarse) document.body.classList.add('coarse');
const COL = { bone: 0xe6dcc6, cobalt: 0x1f3fb8, coral: 0xff5638, acid: 0xc8f02c, ice: 0xaef2ff, crystal: 0x19a0ad };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const { clamp, lerp, smoothstep: smooth } = T.MathUtils;
const R = new T.WebGLRenderer({ canvas: $('c'), powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.autoClear = true;

/* rumore 3D ripetibile: xyz = pendenza, w = valore */
const NS = 48, NV = new Float32Array(NS ** 3);
{
  for (const [per, amp] of [[6, .55], [12, .28], [24, .17]]) {
    const L = Float32Array.from({ length: per ** 3 }, rnd), q = NS / per, at = (x, y, z) => L[(z % per) * per * per + (y % per) * per + x % per], f = v => v * v * (3 - 2 * v);
    for (let z = 0, i = 0; z < NS; z++) for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++, i++) {
      const X = x / q | 0, Y = y / q | 0, Z = z / q | 0, a = f(x / q - X), b = f(y / q - Y), c = f(z / q - Z);
      NV[i] += amp * lerp(lerp(lerp(at(X, Y, Z), at(X + 1, Y, Z), a), lerp(at(X, Y + 1, Z), at(X + 1, Y + 1, Z), a), b), lerp(lerp(at(X, Y, Z + 1), at(X + 1, Y, Z + 1), a), lerp(at(X, Y + 1, Z + 1), at(X + 1, Y + 1, Z + 1), a), b), c);
    }
  }
  let a = 9, b = -9; for (const v of NV) { a = Math.min(a, v); b = Math.max(b, v); } for (let i = 0; i < NV.length; i++) NV[i] = (NV[i] - a) / (b - a);
}
const nI = (x, y, z) => NV[((z + NS) % NS) * NS * NS + ((y + NS) % NS) * NS + (x + NS) % NS];
const nz = (x, y, z) => { x = (x - Math.floor(x)) * NS; y = (y - Math.floor(y)) * NS; z = (z - Math.floor(z)) * NS; const X = x | 0, Y = y | 0, Z = z | 0; x -= X; y -= Y; z -= Z; return lerp(lerp(lerp(nI(X, Y, Z), nI(X + 1, Y, Z), x), lerp(nI(X, Y + 1, Z), nI(X + 1, Y + 1, Z), x), y), lerp(lerp(nI(X, Y, Z + 1), nI(X + 1, Y, Z + 1), x), lerp(nI(X, Y + 1, Z + 1), nI(X + 1, Y + 1, Z + 1), x), y), z); };
const nTex = (() => {
  const d = new Uint8Array(NS ** 3 * 4), e = v => clamp(127.5 + v * 420, 0, 255);
  for (let z = 0, i = 0; z < NS; z++) for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++, i += 4) { d[i] = e(nI(x + 1, y, z) - nI(x - 1, y, z)); d[i + 1] = e(nI(x, y + 1, z) - nI(x, y - 1, z)); d[i + 2] = e(nI(x, y, z + 1) - nI(x, y, z - 1)); d[i + 3] = nI(x, y, z) * 255; }
  const t = new T.Data3DTexture(d, NS, NS, NS); t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
const U = { uN: { value: nTex }, uT: { value: 0 }, uNest: { value: new T.Vector2(28, -20) }, uVein: { value: 1 } };

/* Materiali procedurali.
   world: il rumore segue il mondo (rocce) oppure il pezzo (armature, creature)
   scale e bump: fittezza e rilievo
   aux: materiale per i corpi animati, con luce propria e metallicità scritte nei vertici
   gli altri campi sono pezzi di shader */
const KIND = {
  rock: {
    world: 1, scale: .11, bump: 1.5,
    color: 'diffuseColor.rgb*=mix(.35,1.5,n1.a)*mix(.75,1.2,n2.a);',
    rough: 'roughnessFactor=mix(.42,.95,smoothstep(.3,.6,n2.a));',
    glow: 'float vn=1.-smoothstep(0.,.011,abs(n1.a-.52));totalEmissiveRadiance+=vec3(.03,.4,.38)*uVein*vn*smoothstep(.58,.75,texture(uN,vW*.021).a)*(.6+.4*sin(uT*1.3+vW.z*.4));'
  },
  sand: {
    world: 1, scale: .085, bump: .9,
    color: 'float cr=smoothstep(17.,8.,distance(vW.xz,uNest)+(n1.a-.5)*14.);diffuseColor.rgb*=mix(.6,1.3,n1.a)*mix(.8,1.15,n2.a);diffuseColor.rgb*=mix(.5,1.1,smoothstep(.35,.62,texture(uN,vec3(vW.xz*.008+uT*.004,uT*.002)).a));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.012,.03),cr);',
    rough: 'roughnessFactor=mix(.95,.25,cr);',
    normal: 'gr+=vec3(1.,0.,.35)*cos(vW.x*5.+vW.z*1.8+n1.a*9.)*.13*(1.-cr);',
    glow: 'totalEmissiveRadiance+=vec3(.5,.04,.03)*cr*(1.-smoothstep(0.,.03,abs(n2.a-.5)))*(.45+.3*sin(uT*2.));'
  },
  /* neve sui piani, ghiaccio azzurro sulle pareti: vL.y dice quanto la superficie guarda in su */
  neve: {
    world: 1, scale: .1, bump: .85,
    color: 'float pn=smoothstep(.5,.86,vL.y+(n1.a-.5)*.55);diffuseColor.rgb*=mix(vec3(.12,.3,.46),vec3(.72,.82,.95),pn)*mix(.7,1.12,n1.a)*mix(.88,1.08,n2.a);',
    rough: 'roughnessFactor=mix(.2,.82,pn);',
    glow: 'totalEmissiveRadiance+=vec3(.01,.09,.16)*(1.-pn)*smoothstep(.4,.75,n1.a);'
  },
  metal: {
    scale: .3, bump: .16,
    color: 'vec3 ln=smoothstep(.022,.0,abs(fract(vW/1.15+.31)-.5))*(1.-abs(vL));float sm=clamp(ln.x+ln.y+ln.z,0.,1.);diffuseColor.rgb*=mix(.62,1.08,smoothstep(.25,.6,n1.a))*(1.-sm*.65);',
    rough: 'roughnessFactor=mix(.28,.7,n2.a);'
  },
  flesh: {
    scale: .42, bump: 1.1,
    color: 'diffuseColor.rgb*=mix(.35,1.5,n1.a);',
    rough: 'roughnessFactor=mix(.14,.5,n2.a);',
    glow: 'float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=uCrack*smoothstep(.36,.2,n1.a)*(1.+.5*sin(uT*3.))+uRim*fr*.75;'
  },
  acid: {
    world: 1, scale: .07, bump: 1.1, move: 'vec3(uT*.012,uT*.02,uT*.008)',
    rough: 'roughnessFactor=.12;',
    glow: 'float cs=smoothstep(.38,.62,n1.a*.6+n2.a*.45);totalEmissiveRadiance+=mix(vec3(.04,.12,.004),vec3(.6,.95,.06),cs)*.6+vec3(1.,1.3,.4)*smoothstep(.74,.8,n2.a);'
  },
  /* pozza lasciata dai ragni corrosivi: uPool = centro x, centro z, raggio, uHit = 1 per un fuoco invece dell'acido */
  pool: {
    world: 1, scale: .19, bump: .8, move: 'vec3(0.,uT*.07,0.)',
    color: 'float pe=distance(vW.xz,uPool.xy)/max(uPool.z,.001)+(n1.a-.5)*.7+(texture(uN,vec3(vW.x*.09,.3,vW.z*.09)).a-.5)*.9;if(pe>1.)discard;',
    rough: 'roughnessFactor=.1;',
    glow: 'float cs=smoothstep(.36,.6,n1.a*.6+n2.a*.45);totalEmissiveRadiance+=(mix(vec3(.05,.14,.004),vec3(.55,.9,.05),cs)*.75+vec3(1.1,1.5,.4)*smoothstep(.72,.8,n2.a)+vec3(.5,.85,.06)*smoothstep(.74,.98,pe))*uPulse;totalEmissiveRadiance=mix(totalEmissiveRadiance,totalEmissiveRadiance.grb*vec3(1.35,.42,.6),uHit);'
  },
  /* corpi delle creature: bagnati, con luce propria, lampo quando sono colpiti, dissolvenza alla morte */
  chitin: {
    aux: 1, scale: .42, bump: 1.05,
    color: 'float dq=n1.a*.62+n2.a*.38;if(uDie>0.&&dq<uDie*1.05)discard;diffuseColor.rgb*=mix(.4,1.5,n1.a);',
    rough: 'roughnessFactor=mix(.16,.55,n2.a);',
    glow: 'float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);float own=step(.004,dot(vAux.rgb,vec3(1.)));totalEmissiveRadiance+=uCrack*smoothstep(.37,.25,n1.a*.45+n2.a*.55)*(1.+.5*sin(uT*3.))*(1.-own)+uRim*fr*.75+vAux.rgb*uPulse*mix(.35,1.35,n1.a)+vec3(1.,.82,.7)*uHit*(.1+fr);if(vAux.w>.9){diffuseColor.rgb=totalEmissiveRadiance=vec3(0.);roughnessFactor=metalnessFactor=1.;}if(uDie>0.)totalEmissiveRadiance+=uBurn*smoothstep(.08,0.,dq-uDie*1.05)*3.;'
  },
  /* armature animate: pannelli, usura, luci */
  suit: {
    aux: 1, scale: .9, bump: .1,
    color: 'vec3 ln=smoothstep(.035,.0,abs(fract(vW/.21+.27)-.5))*(1.-abs(vL));float sm=clamp(ln.x+ln.y+ln.z,0.,1.);diffuseColor.rgb*=mix(.66,1.06,smoothstep(.22,.55,n1.a))*(1.-sm*.5);',
    rough: 'roughnessFactor=mix(.26,.66,n2.a);',
    metal: 'metalnessFactor=vAux.w;',
    glow: 'float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=vAux.rgb*uPulse+uRim*fr*.35+vec3(1.,.16,.08)*uHit*(.12+fr*1.4);'
  }
};
function mat(color, o = {}) {
  const { kind, rim = 0x1c6a78, crack, burn = 0xff5a20, ...p } = o, m = new T.MeshStandardMaterial({ color, roughness: .75, ...p });
  if (!kind) return m;
  const k = KIND[kind], mv = k.move || 'vec3(0.)', s1 = k.scale.toFixed(3), s2 = (k.scale * 3.9).toFixed(3);
  // valori propri di ogni materiale: si cambiano a ogni fotogramma senza ricompilare
  m.u = {
    uRim: { value: new T.Color(rim) }, uCrack: { value: crack === undefined ? new T.Color().setRGB(.55, .03, .015) : new T.Color(crack) }, uBurn: { value: new T.Color(burn) },
    uPulse: { value: 1 }, uHit: { value: 0 }, uDie: { value: 0 }, uPool: { value: new T.Vector3(0, 0, 1) }
  };
  m.customProgramCacheKey = () => kind;
  const axes = k.world ? 'mat3(viewMatrix)' : k.aux ? 'mat3(vB0,vB1,cross(vB0,vB1))' : 'normalMatrix';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, m.u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vW;varying vec3 vL;${k.aux ? 'attribute vec4 aux;varying vec4 vAux;varying vec3 vB0;varying vec3 vB1;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vL=normal;vec4 wq=vec4(position,1.);
        #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;
        #endif
        vW=${k.world ? '(modelMatrix*wq).xyz' : 'wq.xyz'};
        ${k.aux ? 'vW+=skinIndex.x*.37;vAux=aux;vB0=normalize(normalMatrix*(skinMatrix*vec4(1.,0.,0.,0.)).xyz);vB1=normalize(normalMatrix*(skinMatrix*vec4(0.,1.,0.,0.)).xyz);' : ''}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vW;varying vec3 vL;uniform highp sampler3D uN;uniform float uT,uVein,uPulse,uHit,uDie;uniform vec2 uNest;uniform vec3 uRim,uCrack,uBurn,uPool;
        ${k.aux ? 'varying vec4 vAux;varying vec3 vB0;varying vec3 vB1;' : k.world ? '' : 'uniform mat3 normalMatrix;'}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 n1=texture(uN,vW*${s1}+${mv}),n2=texture(uN,vW*${s2}-${mv});${k.color || ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${k.rough || ''}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${k.metal || ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 gr=(n1.xyz-.5)+(n2.xyz-.5)*.8;${k.normal || ''}normal=normalize(normal-${axes}*gr*${k.bump.toFixed(2)});`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${k.glow || ''}`);
  };
  return m;
}
const glow = (c, k = 1.6) => mat(c, { emissive: c, emissiveIntensity: k });

/* riflessi ambientali */
function envMap(sky, ground, lamps) {
  const s = new T.Scene(), g = new T.SphereGeometry(20, 24, 12), c = [], a = new T.Color(sky), b = new T.Color(ground), t = new T.Color(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { t.copy(b).lerp(a, smooth(p.getY(i), -5, 14)); c.push(t.r, t.g, t.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: 1 })));
  for (const [col, k, x, y, z, r] of lamps) { const o = new T.Mesh(new T.SphereGeometry(r, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k) })); o.position.set(x, y, z); s.add(o); }
  const pm = new T.PMREMGenerator(R), e = pm.fromScene(s, .03).texture; pm.dispose(); return e;
}
function softTex(f) { const c = document.createElement('canvas'); c.width = c.height = 128; f(c.getContext('2d')); return new T.CanvasTexture(c); }
const puff = softTex(x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#ffffff70'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const shaftT = softTex(x => { const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });

/* bagliore, tono, vignettatura */
const post = (() => {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; sc.add(q);
  const sh = (u, f, o = {}) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D a;uniform vec2 px;' + f, ...o });
  const down = sh({ a: { value: null }, px: { value: new T.Vector2() }, th: { value: 0 } }, 'uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;c+=min(texture2D(a,v+o*px).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));if(th>0.)c*=smoothstep(th,th*2.2,l);gl_FragColor=vec4(c,1.);}');
  const up = sh({ a: { value: null }, px: { value: new T.Vector2() } }, 'void main(){vec3 c=texture2D(a,v).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;c+=texture2D(a,v+o*px).rgb;c+=2.*texture2D(a,v+(i<2?vec2(o.x,0.):vec2(0.,float(i)*2.-5.))*px).rgb;}gl_FragColor=vec4(c/16.,1.);}', { blending: T.AdditiveBlending, transparent: true });
  const fin = sh({ a: { value: null }, b: { value: null }, px: { value: new T.Vector2() }, t: U.uT, ex: { value: 1 }, hurt: { value: 0 }, bl: { value: .5 }, vg: { value: 1 } }, `uniform sampler2D b;uniform float t,ex,hurt,bl,vg;
    void main(){vec2 d=v-.5;float r=dot(d,d);vec2 k=d*r*(.012+hurt*.05);vec3 c=vec3(texture2D(a,v+k).r,texture2D(a,v).g,texture2D(a,v-k).b)+texture2D(b,v).rgb*bl;
    c*=ex*(1.-r*vg);c=mix(c,c*vec3(1.6,.25,.2),hurt*smoothstep(.05,.5,r));c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);
    c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.12);c=mix(c*12.92,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c));
    c+=(fract(sin(dot(gl_FragCoord.xy+mod(t,7.)*60.,vec2(12.9898,78.233)))*43758.5453)-.5)*.028;gl_FragColor=vec4(c,1.);}`);
  const o = { type: T.HalfFloatType, depthBuffer: false }, main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: coarse ? 2 : 4 }), lv = Array.from({ length: 5 }, () => new T.WebGLRenderTarget(4, 4, o));
  const pass = (m, to) => { q.material = m; R.setRenderTarget(to); R.render(sc, cam); };
  return {
    fin: fin.uniforms, size(w, h) { main.setSize(w, h); lv.forEach((l, i) => l.setSize(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1))); },
    render(scene, c) {
      R.setRenderTarget(main); R.render(scene, c); let src = main;
      for (const [i, l] of lv.entries()) { down.uniforms.a.value = src.texture; down.uniforms.px.value.set(.5 / src.width, .5 / src.height); down.uniforms.th.value = i ? 0 : .75; pass(down, l); src = l; }
      R.autoClear = false; for (let i = 4; i--;) { up.uniforms.a.value = lv[i + 1].texture; up.uniforms.px.value.set(1 / lv[i + 1].width, 1 / lv[i + 1].height); pass(up, lv[i]); } R.autoClear = true;
      fin.uniforms.a.value = main.texture; fin.uniforms.b.value = lv[0].texture; pass(fin, null);
    }
  };
})();

/* ---------- particelle: un solo oggetto per scena, niente creazioni durante il gioco ---------- */
const bitQ = new T.Quaternion(), bitM = new T.Matrix4(), bitS = new T.Vector3(), bitD = new T.Vector3(), bitZ = new T.Vector3(0, 0, 1);
function makeFx(sc, n = coarse ? 160 : 320) {
  const m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial(), n);
  m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.frustumCulled = false; m.count = 0; sc.add(m);
  const puffs = Array.from({ length: coarse ? 16 : 30 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false })); s.visible = false; sc.add(s); return { s, t: 0, life: 0 }; });
  sc.fx = { m, n, list: [], puffs, at: 0 };
}
/* schizzo di frammenti: c colore, k luminosità, sp velocità, up spinta, size, life, g gravità, dir verso preferito */
function burst(sc, p, { n = 8, c = 0xffffff, k = 1, sp = 4, up = 3, size = .08, life = .6, g = 14, dir = null, drag = 0 } = {}) {
  const f = sc.fx, col = new T.Color(c).multiplyScalar(k);
  for (let i = 0; i < n && f.list.length < f.n; i++) {
    const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * sp, v = V(Math.cos(a) * r, Math.random() * up + up * .25, Math.sin(a) * r); if (dir) v.addScaledVector(dir, sp * (.5 + Math.random()));
    f.list.push({ p: V(p.x, p.y, p.z), v, t: life * (.6 + Math.random() * .7), l: life, s: size * (.5 + Math.random()), c: col, g, drag });
  }
}
/* sbuffo morbido: polvere, vapore, lampi */
function puffAt(sc, x, y, z, { c = 0xffffff, size = 1, grow = 1.6, life = .6, o = .4, vy = .4, vx = 0, vz = 0, add: lit = false } = {}) {
  const f = sc.fx, q = f.puffs[f.at = (f.at + 1) % f.puffs.length], m = q.s.material;
  q.s.position.set(x, y, z); m.color.set(c); if (lit) m.color.multiplyScalar(3); m.blending = lit ? T.AdditiveBlending : T.NormalBlending; m.depthTest = !lit; m.rotation = Math.random() * 6; Object.assign(q, { t: life, life, size, grow, o, vx, vy, vz }); q.s.visible = true;
}
function stepFx(sc, dt) {
  const f = sc.fx, L = f.list, a = f.m.instanceColor.array;
  for (let i = L.length; i--;) { const b = L[i]; b.t -= dt; if (b.t <= 0) { L[i] = L[L.length - 1]; L.pop(); continue; } b.v.y -= b.g * dt; if (b.drag) b.v.multiplyScalar(Math.exp(-b.drag * dt)); b.p.addScaledVector(b.v, dt); }
  L.forEach((b, i) => { const sp = b.v.length(), s = b.s * Math.min(1, b.t / b.l * 1.6); bitQ.setFromUnitVectors(bitZ, bitD.copy(b.v).multiplyScalar(1 / (sp || 1))); f.m.setMatrixAt(i, bitM.compose(b.p, bitQ, bitS.set(s, s, s * (1 + sp * .22)))); a[i * 3] = b.c.r; a[i * 3 + 1] = b.c.g; a[i * 3 + 2] = b.c.b; });
  f.m.count = L.length; f.m.instanceMatrix.needsUpdate = f.m.instanceColor.needsUpdate = true;
  for (const q of f.puffs) if (q.s.visible) { q.t -= dt; if (q.t <= 0) { q.s.visible = false; continue; } const k = 1 - q.t / q.life; q.s.scale.setScalar(q.size * lerp(1, q.grow, k)); q.s.material.opacity = q.o * (1 - k) * Math.min(1, k * 12 + .3); q.s.position.x += q.vx * dt; q.s.position.y += q.vy * dt; q.s.position.z += q.vz * dt; }
}
