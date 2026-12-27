// La Matriarca: l'ingresso nella sala, lo scontro in tre fasi, la morte

/* ---------- numeri dello scontro ----------
   preavviso: secondi fra il segno a terra e il colpo    danno: celle di energia    raggio, largo: misura del segno, in metri */
const MOSSE = {
  falci: { preavviso: 1.05, danno: 2, raggio: 3.1, portata: 9.4 },
  sputo: { preavviso: .8, danno: 1, colpi: [3, 4, 5], ogni: .26, volo: 1.25, raggio: 1.8, durata: 5 },
  carica: { preavviso: 1.15, danno: 2, velocita: 17, largo: 2.5, stordita: 2.9 },
  salto: { segue: 1.9, preavviso: .5, danno: 2, raggio: 4.3 },
  onda: { danno: 1, velocita: 9.5, raggio: 15, alta: .5 },
  urlo: { dura: 2.8 }
};
const PASSA = { corpo: .06, testa: .12, occhio: 2.5 };                                      // quanto danno passa: conta quasi solo l'occhio
const RESPIRO = [1.5, 1.15, .8];                                                             // pausa fra una mossa e l'altra, per fase
const GIRO = [['falci', 'sputo', 'falci', 'urlo'], ['carica', 'sputo', 'falci', 'urlo'], ['salto', 'falci', 'carica', 'sputo', 'urlo']];
const FASI = ['', 'Ora carica: spostati di lato all’ultimo momento.', 'Ora sale sul soffitto: guarda l’ombra e salta l’onda.'];

/* ---------- segni a terra: dicono dove arriverà il colpo ---------- */
const MN = 8, MA = 44;
const marks = Array.from({ length: 8 }, () => {
  const g = new T.BufferGeometry(), n = (MN + 1) * (MA + 1), idx = []; for (let j = 0; j < MN; j++) for (let i = 0; i < MA; i++) { const a = j * (MA + 1) + i; idx.push(a, a + 1, a + MA + 1, a + 1, a + MA + 2, a + MA + 1); }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(idx);
  const o = add(cave, g, new T.ShaderMaterial({
    uniforms: { uN: U.uN, c: { value: new T.Color() }, k: { value: 0 }, a: { value: 0 }, lungo: { value: 0 } }, transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending,
    vertexShader: 'varying vec2 q;varying vec3 w;void main(){q=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;varying vec3 w;uniform highp sampler3D uN;uniform vec3 c;uniform float k,a,lungo;
      void main(){float n=texture(uN,vec3(w.x,.4,w.z)*.085).a,m=texture(uN,vec3(w.x,.9,w.z)*.21).a,e=mix(1.,smoothstep(0.,.03,q.y)*smoothstep(1.,.97,q.y),lungo);
      float bordo=smoothstep(.84,.95,q.x)*smoothstep(1.,.97,q.x),vene=smoothstep(.035,0.,abs(n-.5))+smoothstep(.03,0.,abs(m-.47))*.6,stretta=smoothstep(.09,0.,abs(q.x-1.+k)),corsa=smoothstep(.1,0.,abs(fract(q.y*3.)-k))*.5;
      gl_FragColor=vec4(c*(bordo*1.5+vene*(.35+k)+mix(stretta,corsa,lungo)*.9+.07+k*.12)*a*e,1.);}`
  })); o.castShadow = o.receiveShadow = o.visible = false; o.frustumCulled = false; return { o, x: 0, z: 0, x2: 0, z2: 0, r: 0, t: 0, life: 1 };
});
/* disco se i due capi coincidono, altrimenti striscia */
function layMark(m) {
  const p = m.o.geometry.attributes.position, u = m.o.geometry.attributes.uv, L = Math.hypot(m.x2 - m.x, m.z2 - m.z), ux = L ? (m.x2 - m.x) / L : 0, uz = L ? (m.z2 - m.z) / L : 0;
  for (let j = 0, k = 0; j <= MN; j++) for (let i = 0; i <= MA; i++, k++) {
    let x, z; if (L) { const s = i / MA * L, w = (j / MN * 2 - 1) * m.r; x = m.x + ux * s - uz * w; z = m.z + uz * s + ux * w; u.setXY(k, Math.abs(j / MN * 2 - 1), i / MA); } else { const a = i / MA * TAU, d = j / MN * m.r; x = m.x + Math.cos(a) * d; z = m.z + Math.sin(a) * d; u.setXY(k, j / MN, i / MA); }
    p.setXYZ(k, x, floorH(x, z) + .1, z);
  }
  p.needsUpdate = u.needsUpdate = true; m.o.material.uniforms.lungo.value = L ? 1 : 0;
}
function mark(x, z, r, life, c = COL.coral, x2 = x, z2 = z) { const m = marks.find(q => !q.o.visible) || marks[0]; Object.assign(m, { x, z, x2, z2, r, life, t: 0 }); m.o.material.uniforms.c.value.set(c); m.o.visible = true; layMark(m); return m; }
function stepMarks(dt) { for (const m of marks) if (m.o.visible) { m.t += dt; if (m.t > m.life + .12) { m.o.visible = false; continue; } const u = m.o.material.uniforms, k = clamp(m.t / m.life, 0, 1); u.k.value = k; u.a.value = smooth(m.t, 0, .15) * (1 - smooth(m.t, m.life, m.life + .12)) * (1 + .25 * Math.sin(m.t * 22) * k); } }

/* ---------- onda d'urto: corre sul terreno, si salta ---------- */
const WA = 72, waves = Array.from({ length: 3 }, () => {
  const g = new T.BufferGeometry(), idx = [], al = []; for (let j = 0; j < 3; j++) for (let i = 0; i <= WA; i++) { al.push([0, 1, 0][j]); if (j < 2 && i < WA) { const a = j * (WA + 1) + i; idx.push(a, a + 1, a + WA + 1, a + 1, a + WA + 2, a + WA + 1); } }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(3 * (WA + 1) * 3), 3)); g.setAttribute('al', new T.Float32BufferAttribute(al, 1)); g.setIndex(idx);
  const o = add(cave, g, new T.ShaderMaterial({ uniforms: { uN: U.uN, a: { value: 1 } }, transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, vertexShader: 'attribute float al;varying float h;varying vec3 w;void main(){h=al;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;varying vec3 w;uniform highp sampler3D uN;uniform float a;void main(){float n=texture(uN,w*.3).a;gl_FragColor=vec4(mix(vec3(.5,.07,.02),vec3(1.5,.55,.2),h*h*h)*h*(.25+n)*a,1.);}' }));
  o.castShadow = o.receiveShadow = o.visible = false; o.frustumCulled = false; return { o, x: 0, z: 0, r: 0, done: false };
});
function ripple(x, z) { if (grottaMia()) grida({ e: 'onda2', x: tondo(x), z: tondo(z) }); const w = waves.find(q => !q.o.visible) || waves[0]; Object.assign(w, { x, z, r: 1.5, done: false }); w.o.visible = true; layWave(w); }
function layWave(w) {
  const p = w.o.geometry.attributes.position; for (let i = 0; i <= WA; i++) { const a = i / WA * TAU, c = Math.cos(a), s = Math.sin(a), y = floorH(w.x + c * w.r, w.z + s * w.r); p.setXYZ(i, w.x + c * (w.r + .35), y + .05, w.z + s * (w.r + .35)); p.setXYZ(WA + 1 + i, w.x + c * w.r, y + .5, w.z + s * w.r); const R = Math.max(0, w.r - 1.7); p.setXYZ(2 * (WA + 1) + i, w.x + c * R, y + .05, w.z + s * R); } p.needsUpdate = true;
}
function stepWaves(dt) {
  const o = MOSSE.onda; for (const w of waves) if (w.o.visible) {
    w.r += o.velocita * dt; if (w.r > o.raggio) { w.o.visible = false; continue; } layWave(w); w.o.material.uniforms.a.value = 1.3 * smooth(o.raggio - w.r, 0, 4);
    if (Math.random() < dt * 26) { const a = Math.random() * TAU, x = w.x + Math.cos(a) * w.r, z = w.z + Math.sin(a) * w.r; puffAt(cave, x, floorH(x, z) + .3, z, { c: cave.dustC, size: .8, grow: 2.4, life: .5, o: .3 }); }
    if (!w.done && Math.abs(Math.hypot(H.p.x - w.x, H.p.z - w.z) - w.r) < .5 && H.p.y - floorH(H.p.x, H.p.z) < o.alta) { w.done = true; hurt(o.danno, w.x, w.z); tell('onda', 'Salta l’onda quando ti arriva ai piedi.'); }
  }
}

/* ---------- sputi di acido: volano ad arco e lasciano una pozza ---------- */
const SPIT_G = 15, spits = Array.from({ length: 8 }, () => { const o = add(cave, G.ball(.36, 2), M.acid); o.castShadow = o.visible = false; return { o, v: V(0, 0, 0), x: 0, z: 0, t: 0 }; });
function spit(i) {
  const m = MOSSE.sputo, b = spits.find(q => !q.o.visible); if (!b) return; const a = Math.random() * TAU, far = i > 1 ? 2.6 + Math.random() * 2.2 : 0, lead = i == 1 ? .85 : 0;
  b.z = clamp(H.p.z + H.v.z * lead + Math.sin(a) * far, -101, DOOR - 2.5); const L = cR(b.z) * .76; b.x = clamp(H.p.x + H.v.x * lead + Math.cos(a) * far, -L, L); b.t = m.volo; b.o.visible = true; b.o.position.copy(queen.mawP);
  b.v.set((b.x - queen.mawP.x) / m.volo, (floorH(b.x, b.z) + .2 - queen.mawP.y) / m.volo + SPIT_G * m.volo / 2, (b.z - queen.mawP.z) / m.volo); mark(b.x, b.z, m.raggio, m.volo, COL.acid);
  if (insieme()) grida({ e: 'sputo', p: tondo3(b.o.position), v: tondo3(b.v), x: b.x, z: b.z });
  burst(cave, queen.mawP, { n: 12, c: COL.acid, k: 1.4, sp: 3, up: 3, size: .09, life: .5 }); noise(.22, .5, 420, 1300, 3); queen.px.v += 1.2;
}
function stepSpits(dt) {
  for (const b of spits) if (b.o.visible) {
    const p = b.o.position; b.t -= dt; b.v.y -= SPIT_G * dt; p.addScaledVector(b.v, dt); const w = 1 + Math.sin(b.t * 30) * .16; b.o.scale.set(w, 2 - w, w); if (Math.random() < dt * 40) burst(cave, p, { n: 1, c: COL.acid, k: 1.3, sp: .6, up: .2, size: .07, life: .5 });
    if (b.t > 0) continue; b.o.visible = false; const m = MOSSE.sputo, y = floorH(b.x, b.z); openPool(cave, b.x, b.z, m.raggio, m.durata); burst(cave, { x: b.x, y: y + .2, z: b.z }, { n: 26, c: COL.acid, k: 1.2, sp: 4, up: 5, size: .08, life: .7 }); noise(.35, .5, 1300, 160, 1, 'lowpass'); flash.color.set(COL.acid); flash.position.set(b.x, y + 1, b.z); flash.intensity = Math.max(flash.intensity, 60);
    if (Math.hypot(H.p.x - b.x, H.p.z - b.z) < m.raggio && H.p.y - y < 1.2) hurt(m.danno, b.x, b.z);
  }
}

/* ---------- stato dello scontro ----------
   on: si combatte e la membrana è chiusa    list, mossa, wait: mosse in coda, mossa scelta, pausa prima della prossima    lamp: luci della sala    end: quanto manca alla vittoria */
const Q = { on: false, won: false, list: [], mossa: '', wait: 0, caccia: 0, busy: false, covata: false, slow: 0, lamp: 0, beat: 0, tum: 0, end: 0, vani: 0, mira: 0 }, told = new Set();
const tell = (k, s, t = 5) => { if (!told.has(k)) { told.add(k); say(s, t); } };
let queen = null;
const qM = new T.Matrix4(), qA = V(0, 0, 0), qB = V(0, 0, 0);
function summon() {
  const q = queen = spawnSpider(cave, 'matriarca', 0, 0, HALL + 1, Math.PI, roofH);
  Object.assign(q, { st: 'attesa', t: 0, phase: 1, lid: 0, shot: 0, tz: 2.7, roll: Math.PI, side: 1, rage: 1, m0: null, ux: 0, uz: 1, eye: V(0, 0, 0), eyeP: V(0, 0, 0), headP: V(0, 0, 0), mawP: V(0, 0, 0), bodyP: V(0, 0, 0), sacP: V(0, 0, 0), surf0: floorH });
  q.y = roofH(q.x, q.z) - 2 * q.h; cracks(); replant(q);
  q.onStep = a => { if (q.roll || q.air) return; const v = near01(q); noise(.2, .4 * v, 170, 45, 1, 'lowpass'); shake = Math.max(shake, .13 * v); puffAt(cave, a.x, a.y + .15, a.z, { c: cave.dustC, size: 1, grow: 2.2, life: .5, o: .28 }); };
}
const cracks = () => queen.u.uCrack.value.set(queen.s.colori.crepe).multiplyScalar([.7, 1.8, 3.6][queen.phase - 1]);
/* limiti della sala per il corpo: dopo un urto arretra barcollando, al massimo a 5 metri al secondo */
const floorQ = (q, dt) => { const l = cR(q.z) * .76 - 4.4, k = damp(5, dt), m = 5 * dt; q.x += clamp((clamp(q.x, -l, l) - q.x) * k, -m, m); q.z += clamp((clamp(q.z, -97.5, DOOR - 6.5) - q.z) * k, -m, m); };
/* metri liberi davanti alla testa prima della parete */
const freeRun = (x, z, ux, uz) => { let l = 0; while (l < 40) { const X = x + ux * (l + 5), Z = z + uz * (l + 5); if (Math.abs(X) > cR(Z) * .79 || Z < -102.5 || Z > DOOR - 1.5) break; l += .5; } return l; };
function sweep() { marks.forEach(m => m.o.visible = false); waves.forEach(w => w.o.visible = false); spits.forEach(b => b.o.visible = false); }

function startFight() { Q.on = true; Object.assign(Q, { list: [], mossa: '', wait: 1, busy: false, covata: false, beat: 2.6 }); queen.t = 0; }
/* l'esploratrice è caduta: la Matriarca torna in fondo alla sala e guarisce solo fino all'inizio della fase */
function restQueen() {
  if (!queen || Q.won || queen.roll && !Q.on) return; const q = queen, z = HALL - 6;   // mai sfidata: resta appesa al soffitto
  Q.on = false; sweep(); Object.assign(q, { hp: q.s.vita * (4 - q.phase) / 3, st: 'attesa', act: '', t: 0, x: 0, z, y: floorH(0, z), yaw: Math.PI, roll: 0, air: false, vx: 0, vy: 0, vz: 0, lid: 0, brood: 1e9, m0: null, surf: floorH }); replant(q);
}
function resetQueen() { if (queen) { releaseSpider(queen); queen = null; } sweep(); told.clear(); Object.assign(Q, { on: false, won: false, list: [], mossa: '', wait: 0, busy: false, covata: false, slow: 0, lamp: 0, end: 0, vani: 0, mira: 0 }); }

/* ---------- colpi ricevuti ---------- */
/* mira assistita: l'occhio aperto attira il mirino più del resto */
function aimQueen(prova) { const q = queen; if (!q || !Q.on) return; q.lid > .5 ? prova(q.eyeP, .4 * q.S, .03) : prova(q.headP, .5 * q.S); prova(q.bodyP, .55 * q.S); prova(q.sacP, .9 * q.S); }
/* il colpo che va da a ad a + d la incontra? */
function hitQueen(a, d, l2, p, n) {
  const q = queen; if (!q || !q.m.visible) return false;
  const tocca = (c, r) => { const k = clamp(qA.subVectors(c, a).dot(d) / l2, 0, 1); return qB.copy(a).addScaledVector(d, k).distanceTo(c) < r; }, L = Math.sqrt(l2), occhio = q.lid > .5 && qA.subVectors(q.eyeP, a).cross(d).length() / L < .37 * q.S;   // la linea di tiro passa per l'occhio
  const part = tocca(q.headP, .56 * q.S) || tocca(q.eyeP, .37 * q.S) ? occhio ? 'occhio' : 'testa' : tocca(q.bodyP, .55 * q.S) || tocca(q.sacP, .9 * q.S) ? 'corpo' : ''; if (!part) return false;
  const v = clamp(1.3 - qB.distanceTo(cam.position) / 40, .3, 1); qA.copy(d).multiplyScalar(-1 / L); flash.position.copy(qB); flash.color.set(COL.coral);
  if (part == 'occhio') { burst(cave, qB, { n: 20, c: 0xff5a1c, k: 1.6, sp: 5, up: 4, size: .1, life: .6, dir: qA }); puffAt(cave, qB.x, qB.y, qB.z, { c: 0xffa050, size: 2.4, grow: 1.7, life: .16, o: .9, vy: 0, add: true }); noise(.2, .7 * v, 900, 160, 1.5); tone(.14, .16 * v, 300, 90, 'square'); flash.intensity = 110; Q.mira = .14; }
  else { const c = part == 'corpo'; burst(cave, qB, { n: c ? 6 : 9, c: c ? 0xffd9a0 : 0x8a1420, k: c ? 3 : 1, sp: 5, up: 2.5, size: c ? .035 : .07, life: .3, dir: qA }); puffAt(cave, qB.x, qB.y, qB.z, { c: COL.coral, size: .9, grow: 1.5, life: .12, o: .8, vy: 0, add: true }); if (c) tone(.09, .1 * v, 2100, 1300, 'triangle'); else noise(.12, .35 * v, 1400, 400, 2); flash.intensity = 45; }
  if (Q.on) { Q.vani = part == 'occhio' ? -99 : Q.vani + 1; if (Q.vani > 22) { Q.vani = 0; tell('corazza', 'La corazza assorbe i colpi. Aspetta che apra l’occhio.'); } }
  woundQueen(n, part, d.x / L, d.z / L); return true;
}
function woundQueen(n, part, dx, dz) {
  const q = queen; if (!q || !Q.on || q.st == 'attesa') return; flinch(q, dx, dz, part == 'occhio' ? 1 : .3); if (!grottaMia()) return grida({ e: 'regina', n, p: part, x: tondo(dx), z: tondo(dz) }); const soglia = q.s.vita * (3 - q.phase) / 3; q.hp = Math.max(soglia, q.hp - n * PASSA[part] / liv().resistenza); if (q.hp > soglia) return;
  if (q.phase == 3) return dieQueen();
  nuovaFase(q);
}
/* nuova fase: barcolla, lascia energia, poi urla */
function nuovaFase(q) {
  q.phase++; sweep(); cracks(); Object.assign(Q, { list: ['urlo'], mossa: '', wait: .2, busy: false, covata: false }); shake = 1.2; shriek(1.2, .5); say(FASI[q.phase - 1], 6);
  if (grottaMia()) grida({ e: 'fase' });
  for (const s of [-1, 1]) { const o = dropOrb(q.x + s * 1.5, 4, q.z, 1), d = Math.hypot(H.p.x - q.x, H.p.z - q.z) || 1; o?.v.set((H.p.x - q.x) / d * 6 + s * 2.5, 6, (H.p.z - q.z) / d * 6); }
  burst(cave, q.headP, { n: 40, c: 0xff5a1c, k: 1.5, sp: 7, up: 6, size: .12, life: .9 }); burst(cave, q.sacP, { n: 26, c: 0x7a1018, sp: 6, up: 6, size: .16, life: 1 });
  if (q.roll || q.air) { q.act = ''; precipita(q, false); } else { q.st = 'caccia'; act(q, 'stordita', 0, 1.4); }
}
function dieQueen() {
  const q = queen; if (grottaMia()) grida({ e: 'fine' }); Object.assign(Q, { on: false, won: true, slow: calm ? 0 : .5, end: 9 }); sweep(); for (const o of cave.pools) o.t = Math.max(o.t, o.life - .9); Object.assign(q, { st: 'morte', vx: 0, vz: 0, t: 0, pop: 0 }); act(q, 'agonia', 0, 9); q.lid = 1;
  if (q.roll || q.air) { precipita(q, false); q.st = 'morte'; } shake = 1.6; shriek(1.6, .38); shriek(1, .55); tone(3.2, .3, 210, 28); burst(cave, q.eyeP, { n: 60, c: 0xff6a20, k: 2, sp: 8, up: 7, size: .13, life: 1.1 });
}

/* ---------- mosse ---------- */
/* si stacca dal soffitto e si raddrizza cadendo; colpo: è un attacco, all'arrivo fa danno e solleva l'onda */
function precipita(q, colpo) { Object.assign(q, { st: 'caduta', air: true, vy: Math.min(q.vy, 0), vx: 0, vz: 0, surf: floorH, reach: 0, colpo, tf: 0, roll0: q.roll }); }
function falling(q, dt) { q.vy -= 23 * dt; q.y += q.vy * dt; q.tf += dt; q.roll = q.roll0 * (1 - smooth(q.tf, 0, .62)); if (q.y > floorH(q.x, q.z)) return true; touchdown(q); return false; }
function touchdown(q) {
  q.y = floorH(q.x, q.z); q.air = false; q.roll = 0; q.vy = 0; q.surf = floorH; shake = Math.max(shake, 1.4); noise(1, 1, 130, 28, 1, 'lowpass'); noise(.5, .6, 800, 90);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; puffAt(cave, q.x + Math.cos(a) * 3, q.y + .5, q.z + Math.sin(a) * 3, { c: cave.dustC, size: 2.4, grow: 2.4, life: 1, o: .4, vx: Math.cos(a) * 5, vz: Math.sin(a) * 5 }); } burst(cave, { x: q.x, y: q.y + .3, z: q.z }, { n: 40, c: 0x18221f, sp: 10, up: 7, size: .11, life: .9 });
}
const doMove = (q, name, lead, dur) => { act(q, name, lead, dur); Q.busy = true; Q.mossa = ''; };
/* avvia la mossa scelta, se le condizioni ci sono; altrimenti si avvicina o cambia idea */
function begin(q, d, to, dt) {
  if (!Q.mossa) { if (!Q.list.length) Q.list.push(...GIRO[q.phase - 1]); Q.mossa = Q.list.shift(); Q.caccia = 2.6; }
  const k = Q.mossa, m = MOSSE[k], ux = (H.p.x - q.x) / d, uz = (H.p.z - q.z) / d; if (Math.abs(wrap(to - q.yaw)) > .45) return;
  if (k == 'falci') {
    if (d > m.portata) { if ((Q.caccia -= dt) < 0) Q.mossa = 'sputo'; return; }
    const r = clamp(d, 3.6, 8.2); q.mx = q.x + ux * r; q.mz = q.z + uz * r; q.tz = r / q.S; mark(q.mx, q.mz, m.raggio, m.preavviso); noise(.9, .4, 600, 2600, 3); doMove(q, 'falciata', m.preavviso, m.preavviso + 1.05);
  } else if (k == 'sputo') { q.shot = 0; noise(.8, .4, 260, 760, 5); doMove(q, 'sputo', m.preavviso, m.preavviso + m.colpi[q.phase - 1] * m.ogni + .55); }
  else if (k == 'carica') { if (freeRun(q.x, q.z, ux, uz) < 7) { Q.mossa = 'sputo'; return; } q.ux = ux; q.uz = uz; q.m0 = mark(q.x, q.z, m.largo, m.preavviso, COL.coral, q.x + ux, q.z + uz); aimRun(q); tone(1.1, .22, 60, 120); doMove(q, 'rincorsa', m.preavviso, 9); }
  else if (k == 'salto') { clicks(.6, .5); doMove(q, 'slancio', .6, 9); }
  else { shriek(1.4, .42); shriek(.9, .3); shake = Math.max(shake, 1.1); Q.covata = q.phase > 1; doMove(q, 'grido', 0, m.dura); tell('occhio', 'Quando urla apre l’occhio: colpiscilo lì.', 6); }
}
function aimRun(q) { const m = q.m0, l = freeRun(q.x, q.z, q.ux, q.uz) + 5; Object.assign(m, { x: q.x + q.ux * 2, z: q.z + q.uz * 2, x2: q.x + q.ux * l, z2: q.z + q.uz * l }); layMark(m); }

/* ---------- un passo della Matriarca ---------- */
function stepQueen(dt, t) {
  stepMarks(dt); stepWaves(dt); stepSpits(dt); if ((Q.mira -= dt) < 0) $('aim').classList.remove('hit'); else $('aim').classList.add('hit');
  Q.lamp += ((queen && Q.on && queen.st != 'attesa' && queen.t > .1 || Q.won ? 1 : 0) - Q.lamp) * damp(Q.won ? .7 : 5, dt); if (Q.won && Q.end > 0 && (Q.end -= dt) <= 0) victory();
  if (!queen) { if (H.open >= 1 && !Q.won) summon(); return; }
  const q = queen, ph = q.phase - 1; let lid = 0;
  if (q.st == 'morte') { stepDeath(q, dt, t); lid = 1; if (!queen) return; } else if (!grottaMia()) lid = seguiRegina(q, dt);
  else { DU.chi = null; scambia(altraPreda(q, (_, z) => z < DOOR + 1)); lid = pensaRegina(q, dt, t); scambia(false); }
  finisciRegina(q, lid, ph, dt, t);
}
/* che cosa fa: qui H è l'esploratrice che sta inseguendo. Restituisce quanto è aperto l'occhio */
function pensaRegina(q, dt, t) {
  const s = q.s, dx = H.p.x - q.x, dz = H.p.z - q.z, d = Math.hypot(dx, dz) || 1, to = Math.atan2(-dx, -dz), ph = q.phase - 1; q.t += dt; q.eye.set(H.p.x, H.p.y + 1.3, H.p.z); q.look = q.act == 'stordita' ? null : q.eye; let lid = 0;

  if (q.st == 'attesa') {                              // appesa al buio la prima volta, poi in fondo alla sala
    if (q.roll) { q.yaw = Math.PI + Math.sin(t * .4) * .25; q.y = roofH(q.x, q.z) - 2 * q.h; if (Q.on && q.t > 1.5) { precipita(q, false); clicks(.8, .6); } }
    else { steer(q, dt, 0, 0, to, 1.2); if (Q.on && q.t > .8) { q.st = 'caccia'; Q.list = ['urlo']; Q.wait = 0; } }
    if (!Q.on && H.p.z < DOOR - 3.5 && !H.down) startFight();
  } else if (q.st == 'caduta') {                       // giù dal soffitto: all'ingresso, dopo un salto o perché ferita
    q.yaw = turnTo(q.yaw, to, 2.5 * dt * smooth(q.tf, 0, .3)); const m = MOSSE.salto;
    if (!falling(q, dt)) { q.st = 'caccia'; Q.busy = false; if (q.colpo) { perTutti(() => { if (Math.hypot(H.p.x - q.x, H.p.z - q.z) < m.raggio) hurt(m.danno, q.x, q.z); }); ripple(q.x, q.z); Q.wait = 1; } else { Q.list = ['urlo']; Q.wait = .35; if (q.phase > 1) act(q, 'stordita', 0, 1.4); } }
  } else if (q.st == 'corsa') {                        // carica dritta fino alla parete
    const m = MOSSE.carica, v = m.velocita * smooth(q.at, 0, .4); steer(q, dt, q.ux * v, q.uz * v, Math.atan2(-q.ux, -q.uz), 3); q.y = floorH(q.x, q.z); shake = Math.max(shake, .35);
    perTutti(() => { const x = H.p.x - q.x, z = H.p.z - q.z, k = clamp(x * q.ux + z * q.uz, -1, 4.6), i = DU.finto ? 'done2' : 'done'; if (!q[i] && Math.hypot(x - q.ux * k, z - q.uz * k) < m.largo && H.p.y - q.y < 3) { q[i] = true; hurt(m.danno, q.x, q.z); } });
    if (freeRun(q.x, q.z, q.ux, q.uz) <= 0) { q.vx *= .4; q.vz *= .4; q.st = 'caccia'; act(q, 'stordita', 0, m.stordita); shake = 1.5; noise(.8, 1, 160, 30, 1, 'lowpass'); noise(.3, .8, 1500, 200); q.px.v -= 4; const X = q.x + q.ux * 5.5, Z = q.z + q.uz * 5.5; for (let i = 0; i < 6; i++) puffAt(cave, X + Math.random() * 4 - 2, 1 + i * .8, Z + Math.random() * 4 - 2, { c: cave.dustC, size: 2.2, grow: 2, life: 1.1, o: .45 }); burst(cave, { x: X, y: 4, z: Z }, { n: 44, c: 0x18221f, sp: 7, up: 5, size: .14, life: 1.2 }); tell('muro', 'È stordita: spara all’occhio.', 4); }
  } else if (q.st == 'volo') {                         // balzo verso il soffitto
    q.t2 += dt; const k = Math.min(1, q.t2 / .95); q.y = lerp(q.y0, roofH(q.x, q.z) - 2 * q.h, 1 - (1 - k) ** 2); q.roll = Math.PI * smooth(k, .2, .95); q.vy = 1 - k; q.reach = smooth(k, .5, 1);
    if (k >= 1) { Object.assign(q, { st: 'soffitto', air: false, roll: Math.PI, surf: roofH, t2: 0, vy: 0, reach: 0 }); q.m0 = mark(q.x, q.z, MOSSE.salto.raggio, 9); shake = Math.max(shake, .6); noise(.6, .6, 260, 60, 1, 'lowpass'); }
  } else if (q.st == 'soffitto') {                     // segue l'esploratrice dall'alto, poi si ferma e si lascia cadere
    const m = MOSSE.salto, fall = Math.sqrt(2 * (q.y - floorH(q.x, q.z)) / 23); q.t2 += dt; const go = q.t2 < m.segue, v = Math.min(9, d * 3.5) * smooth(q.t2, 0, .5); steer(q, dt, go ? dx / d * v : 0, go ? dz / d * v : 0, to, 2.5 * smooth(q.t2, 0, .3)); floorQ(q, dt); q.y = roofH(q.x, q.z) - 2 * q.h; Object.assign(q.m0, { x: q.x, z: q.z, x2: q.x, z2: q.z }); layMark(q.m0);
    if (go) q.m0.t = .3; else if (q.m0.life == 9) { q.m0.life = m.preavviso + fall; q.m0.t = .16; clicks(.8, .5); } if (Math.random() < dt * 14) burst(cave, { x: q.x + Math.random() * 6 - 3, y: q.y + 2 * q.h - 1, z: q.z + Math.random() * 6 - 3 }, { n: 2, c: 0x6a8078, sp: .5, up: 0, size: .07, life: 1.3 });
    if (q.t2 > m.segue + m.preavviso) precipita(q, true);
  } else {                                             // a terra: si avvicina, sceglie, colpisce
    if (!q.act && Q.busy) { if (Q.covata) { Q.covata = false; if (kids(q) < 4) q.brood = BIRTH.out; } if (q.brood > 100) { Q.busy = false; Q.wait = RESPIRO[ph]; } }
    if (!q.act && !H.down) { if (Q.wait > 0) Q.wait -= dt; else if (!Q.busy) begin(q, d, to, dt); }
    const walk = !q.act && !Q.busy && !H.down && d > (Q.mossa == 'falci' ? 6.6 : 9) ? s.velocita * (1 + ph * .18) * Math.max(0, Math.cos(wrap(to - q.yaw))) : 0, turn = q.act == 'falciata' ? q.at < .2 ? 2 : 0 : q.act == 'stordita' ? 0 : q.act == 'rincorsa' ? q.at < q.lead - .4 ? 2.4 : 0 : 2;
    steer(q, dt, dx / d * walk, dz / d * walk, turn ? to : q.yaw, turn); floorQ(q, dt); q.y = floorH(q.x, q.z);
    if (q.act == 'falciata' && q.at >= q.lead && !q.done) { q.done = true; const m = MOSSE.falci, y = floorH(q.mx, q.mz); shake = Math.max(shake, .9); noise(.6, .9, 240, 40, 1, 'lowpass'); noise(.25, .6, 2200, 300, 2); burst(cave, { x: q.mx, y: y + .2, z: q.mz }, { n: 34, c: 0x18221f, sp: 6, up: 7, size: .1, life: .9 }); for (const e of [-1, 1]) puffAt(cave, q.mx + e, y + .4, q.mz, { c: cave.dustC, size: 2.2, grow: 2.2, life: .8, o: .4 }); perTutti(() => { if (Math.hypot(H.p.x - q.mx, H.p.z - q.mz) < m.raggio && H.p.y - y < 2.4) hurt(m.danno, q.x, q.z); }); }
    if (q.act == 'sputo' && q.shot < MOSSE.sputo.colpi[ph] && q.at >= q.lead + q.shot * MOSSE.sputo.ogni) spit(q.shot++);
    if (q.act == 'rincorsa') { if (q.at < q.lead - .4) { q.ux = -Math.sin(q.yaw); q.uz = -Math.cos(q.yaw); aimRun(q); } else if (q.at >= q.lead) { q.st = 'corsa'; act(q, 'corsa', 0, 9); q.done2 = false; shriek(.8, .5); } if (Math.random() < dt * 9) puffAt(cave, q.x + q.ux * 4, q.y + .3, q.z + q.uz * 4, { c: cave.dustC, size: 1.4, grow: 2, life: .6, o: .35 }); }
    if (q.act == 'slancio' && q.at >= q.lead) { Object.assign(q, { st: 'volo', act: '', air: true, t2: 0, y0: q.y, vx: 0, vz: 0 }); noise(.5, .8, 300, 60, 1, 'lowpass'); shake = Math.max(shake, .8); }
    if (q.brood < 100) stepBrood(q, dt, kids(q), 14 - bugs.length, (k, x, y, z, a) => { const b = hatch(k, x, y, z, a, 'nascita'); b.rage = 1; return b; });
    if (q.act == 'grido') { lid = q.at > .3 && q.at < q.dur - .4 ? 1 : 0; shake = Math.max(shake, .3); } if (q.act == 'stordita') lid = q.at > .15 && q.at < q.dur - .4 ? 1 : 0;
  }
  return lid;
}
function finisciRegina(q, lid, ph, dt, t) {
  q.lid += (lid - q.lid) * damp(lid ? 13 : 9, dt); animSpider(q, dt, t); points(q);
  /* il corpo non si attraversa */
  if (q.roll == 0 && !q.air && q.st != 'morte') { const z = H.p.z; push(H.p, q.bodyP.x, q.bodyP.z, 2, 1); push(H.p, q.sacP.x, q.sacP.z, 2.7, 1); if (z <= DOOR - 2.4) H.p.z = clamp(H.p.z, -101, DOOR - 2.4); const l = cR(H.p.z) * .76; H.p.x = clamp(H.p.x, -l, l); }
  if (coarse && Q.on && !ptr.size) follow(q, dt);
  /* battito: accelera a ogni fase */
  if (Q.on && (Q.beat -= dt) < 0) { Q.tum ^= 1; Q.beat = Q.tum ? .2 : [.85, .66, .48][ph]; tone(.24, Q.tum ? .4 : .28, 66, 34, 'sine'); noise(.05, .12, 260, 80, 1, 'lowpass'); }
}
/* al telefono l'inquadratura la segue, se nessun dito sta girando la vista: alta quando apre l'occhio, bassa quando servono i segni a terra */
function follow(q, dt) {
  if (H.down || q.st == 'attesa') return; const v = q.lid > .3 ? q.eyeP : q.headP, dx = v.x - cam.position.x, dz = v.z - cam.position.z, d = Math.hypot(dx, dz), k = damp(q.lid > .3 ? 5 : 2.6, dt);
  if (d > 2.5) H.yaw += wrap(Math.atan2(-dx, -dz) - H.yaw) * k; H.pitch += (clamp(Math.atan2(v.y - cam.position.y, Math.max(d, 1)), -.3, q.lid > .3 ? .6 : .08) - H.pitch) * k;
}
/* occhio, testa, gola, torace e sacco nello spazio della grotta */
function points(q) {
  const B = q.m.B, S = q.m.matrix; B.testa.updateMatrix(); B.addome.updateMatrix(); qM.multiplyMatrices(S, B.corpo.matrix); q.bodyP.set(0, .08, -.2).applyMatrix4(qM); q.sacP.set(0, .38, .96).applyMatrix4(B.addome.matrix).applyMatrix4(qM);
  qM.multiply(B.testa.matrix); q.eyeP.set(0, .32, -.4).applyMatrix4(qM); q.headP.set(0, .3, -.14).applyMatrix4(qM); q.mawP.set(0, -.12, -.62).applyMatrix4(qM);
}
const eyeAt = v => v.copy(queen.eyeP);

/* agonia: le uova scoppiano una dopo l'altra, poi si rovescia */
function stepDeath(q, dt, t) {
  q.t += dt; q.eye.set(H.p.x, H.p.y + 1.3, H.p.z); q.look = q.eye;
  if (q.air) { if (!falling(q, dt)) q.t = 0; return; }
  steer(q, dt, 0, 0, q.yaw, 0); shake = Math.max(shake, .25);
  if ((q.pop -= dt) < 0 && q.t < 3.2) { q.pop = .14 + Math.random() * .16; const a = Math.random() * TAU, r = .75 * q.S, x = q.sacP.x + Math.cos(a) * r, y = q.sacP.y + Math.random() * r * .7, z = q.sacP.z + Math.sin(a) * r; burst(cave, { x, y, z }, { n: 16, c: 0xff7a2c, k: 1.4, sp: 5, up: 5, size: .12, life: .8 }); puffAt(cave, x, y, z, { c: 0xff6a20, size: 2.6, grow: 1.6, life: .3, o: .7, add: true }); noise(.18, .5, 900, 120, 1.4, 'lowpass'); flash.color.set(0xff6a20); flash.position.set(x, y, z); flash.intensity = 120; q.sac.v += 3; }
  if (q.t > 3.4) { q.slow = .42; queen = null; killSpider(q, 1); q.lid = .4; tone(2.6, .2, 90, 24, 'sine'); }
}
