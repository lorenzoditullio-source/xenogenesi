// I poteri: aiuti dall'orbita che si ricaricano da soli. Si sbloccano migliorando il Nucleo. Qui si cambiano i numeri

/* nucleo: livello che serve   attesa: secondi per ricaricarsi   mira: si sceglie il punto sul terreno, e raggio è quanto prende */
const POTERI = {
  orbita: { nome: 'Raggio', nucleo: 2, attesa: 70, mira: true, raggio: 5.5, danno: 26, dice: 'Raggio orbitale: brucia tutto dentro il cerchio.' },
  rinforzi: { nome: 'Rinforzi', nucleo: 2, attesa: 150, quanti: 3, dice: 'Una capsula porta tre soldati.' },
  scudo: { nome: 'Scudo', nucleo: 3, attesa: 120, durata: 12, dice: 'Per dodici secondi la colonia non subisce danni.' },
};
/* con la Lente di vetro il raggio è più largo e torna prima */
const largo = k => POTERI[k].raggio * (ha('lente') ? 1.3 : 1), ricarica = k => k == 'orbita' && ha('lente') ? 50 : POTERI[k].attesa;
const PO = { orbita: 0, rinforzi: 0, scudo: 0, attivo: 0 };                       // secondi che mancano a ogni potere; attivo: secondi di scudo rimasti
const pronto = k => livNucleo() >= POTERI[k].nucleo && PO[k] <= 0;

/* ---------- raggio orbitale: un cerchio di avviso, poi la colonna di luce ---------- */
const colpo = { t: -1, x: 0, z: 0 }, AVVISO = 1, bagliore = add(land, new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: puff, color: new T.Color(3, 1.4, .6), transparent: true, blending: 2, depthWrite: false }), 0, .3, 0, -Math.PI / 2); bagliore.castShadow = bagliore.receiveShadow = bagliore.visible = false;   // luce a terra: una lampada vera costerebbe a ogni fotogramma
const colonna = add(land, new T.CylinderGeometry(1, 1, 60, 28, 1, true), new T.ShaderMaterial({
  uniforms: { o: { value: 0 }, uT: U.uT }, transparent: true, blending: 2, depthWrite: false, side: 2,
  vertexShader: 'varying vec3 n,p;varying vec2 q;void main(){q=uv;vec4 w=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;p=w.xyz;gl_Position=projectionMatrix*w;}',
  fragmentShader: 'varying vec3 n,p;varying vec2 q;uniform float o,uT;void main(){float f=abs(dot(normalize(n),normalize(p)));gl_FragColor=vec4(mix(vec3(2.2,.5,.14),vec3(3.2,2.4,1.5),f*f)*f*o*(.8+.2*sin(q.y*60.-uT*40.)),1.);}',
}), 0, 30, 0); colonna.castShadow = colonna.receiveShadow = colonna.visible = false;
const mirino = add(land, new T.RingGeometry(.9, 1, 56), new T.MeshBasicMaterial({ color: new T.Color(3, .6, .3), side: 2, transparent: true, opacity: .9, depthWrite: false }), 0, .26, 0, -Math.PI / 2); mirino.castShadow = mirino.receiveShadow = mirino.visible = false;
function colpisci(x, z) { colpo.t = 0; colpo.x = x; colpo.z = z; PO.orbita = ricarica('orbita'); if (terraMia()) grida({ e: 'raggio', x, z }); if (!land.hidden) tone(.9, .16, 180, 900, 'sawtooth'); }
function stepColpo(dt) {
  if (colpo.t < 0) return; const prima = colpo.t, r = largo('orbita'), t = colpo.t += dt, k = (t - AVVISO) / .9; mirino.visible = t < AVVISO; mirino.position.set(colpo.x, .26, colpo.z); mirino.scale.setScalar(r * lerp(1.6, 1, Math.min(1, t / AVVISO)));
  if (prima < AVVISO && t >= AVVISO) {
    for (let i = foes.length; i--;) { const f = foes[i], dx = f.x - colpo.x, dz = f.z - colpo.z; if (Math.hypot(dx, dz) < r + f.S * .5) damage(f, POTERI.orbita.danno, dx, dz); }
    for (const c of COVI) if (Math.hypot(c.x - colpo.x, c.z - colpo.z) < r + 2) damage(c, POTERI.orbita.danno * 2);
    if (Math.hypot(shaft.x - colpo.x, shaft.z - colpo.z) < r) nelPozzo();
    if (!land.hidden) { shake = Math.max(shake, .8); noise(1.1, .42, 700, 40, 1, 'lowpass'); burst(land, { x: colpo.x, y: .4, z: colpo.z }, { n: 60, c: 0xffa860, k: 3, sp: 11, up: 12, size: .13, life: 1 }); for (let i = 0; i < 8; i++) { const a = i * .785; puffAt(land, colpo.x + Math.cos(a) * r * .6, .8, colpo.z + Math.sin(a) * r * .6, { c: i % 2 ? 0x7a5a50 : 0xff8a40, size: 4, grow: 2, life: 1.2, o: .55, vy: 1.6, add: i % 2 == 0 }); } }
  }
  colonna.visible = k >= 0 && k < 1; if (k >= 0) { const s = r * .62 * (k < .12 ? k / .12 : 1 - (k - .12) * .55); colonna.position.set(colpo.x, 30, colpo.z); colonna.scale.set(s, 1, s); colonna.material.uniforms.o.value = clamp(1 - k, 0, 1); bagliore.visible = true; bagliore.position.set(colpo.x, .3, colpo.z); bagliore.scale.setScalar(r * 6); bagliore.material.opacity = clamp(1 - k, 0, 1); }
  if (k >= 1) { colpo.t = -1; bagliore.visible = false; }
}

/* ---------- la capsula: porta i rinforzi, prende e riporta chi va in spedizione ---------- */
const capsula = fondi('capsula', () => {
  const X = Math.PI / 2, p = [[loft([[0, 0, 0, .9], [0, .35, 0, 1.35], [0, 1.7, 0, 1.25], [0, 2.9, 0, .7], [0, 3.35, 0, .2]], 16, 18), COL.bone], [torus(1.36, .12, 8, 36), COL.cobalt, 0, .75, 0, X], [torus(1.14, .09, 8, 32), COL.cobalt, 0, 2.15, 0, X], [torus(.95, .1, 6, 28), 'coral', 0, .06, 0, X], [G.box(.8, 1.2, .1), 0x1b2329, 0, 1.4, 1.27, -.06], [G.box(.9, .08, .1), 'ice', 0, 2.06, 1.24]];
  for (let i = 0; i < 4; i++) { const a = i * X + X / 2, x = Math.sin(a), z = Math.cos(a); p.push([loft([[x * 1.1, 1.5, z * 1.1, .1], [x * 1.75, .9, z * 1.75, .1], [x * 2.05, -.05, z * 2.05, .12]], 8, 6), 0x5b6970], [G.cyl(.32, .36, .12, 10), 0x1b2329, x * 2.05, 0, z * 2.05]); }
  return p;
}); capsula.visible = false; land.add(capsula);
/* n: soldati nuovi da portare   sale: chi è a terra sale; dice se ci sono tutti, dati i secondi passati a terra   giu: che cosa fare appena atterrata   su: momento in cui è ripartita   coda: viaggi che aspettano il loro turno */
const lancio = { t: -1, x: 0, z: 0, n: 0, sale: null, giu: null, su: 0, coda: [] }, CADUTA = 1.3, manda = q => { lancio.coda.push(q); if (terraMia()) grida({ e: 'capsula', x: q.x, z: q.z }); };
function chiamaRinforzi() {
  const p = consiglia('infermeria') || { x: 0, z: -9 }, s = crew.filter(u => u.sel), c = s.length ? s : crew; let x = p.x, z = p.z; if (c.length) { x = c.reduce((a, u) => a + u.x, 0) / c.length; z = c.reduce((a, u) => a + u.z, 0) / c.length; const l = Math.hypot(x, z) || 1; if (l < 9) { x = x / l * 9; z = z / l * 9; } }
  manda({ ...libero(x, z), n: POTERI.rinforzi.quanti }); PO.rinforzi = POTERI.rinforzi.attesa; if (view == 'colony') say('Rinforzi in arrivo: guarda il cielo.', 3);
}
function stepLancio(dt) {
  if (lancio.t < 0) { const q = lancio.coda.shift(); if (!q) return; Object.assign(lancio, { t: 0, n: 0, sale: null, giu: null, su: 0 }, q); if (!land.hidden) noise(1.2, .16, 260, 900, 1, 'bandpass'); }
  const prima = lancio.t, t = lancio.t += dt, { x, z, su } = lancio; capsula.visible = true; if (!su && t > CADUTA && (lancio.sale ? lancio.sale(t - CADUTA) : t > CADUTA + 4)) { lancio.su = t; if (!land.hidden) noise(1.4, .2, 200, 1200, 1, 'bandpass'); }
  capsula.position.set(x, t < CADUTA ? 46 * (1 - t / CADUTA) ** 1.6 : su ? 46 * ((t - su) / 1.5) ** 2 : 0, z); if ((t < CADUTA || su) && !land.hidden) puffAt(land, x, capsula.position.y - .6, z, { c: 0xffa860, size: 1.8, grow: 2, life: .5, o: .8, vy: 3, add: true });
  if (prima < CADUTA && t >= CADUTA) {
    for (let i = foes.length; i--;) { const f = foes[i], dx = f.x - x, dz = f.z - z; if (Math.hypot(dx, dz) < 3) damage(f, 8, dx, dz); }
    if (!land.hidden) { shake = Math.max(shake, .5); noise(.5, .35, 300, 50, 1, 'lowpass'); for (let i = 0; i < 9; i++) { const a = i * .7; puffAt(land, x + Math.cos(a) * 1.6, .5, z + Math.sin(a) * 1.6, { c: land.dustC, size: 2.6, grow: 2.4, life: 1.1, o: .6, vx: Math.cos(a) * 4, vz: Math.sin(a) * 4, vy: .4 }); } }
  }
  if (prima < CADUTA && t >= CADUTA) lancio.giu?.();
  if (t > CADUTA + .5 + (POTERI.rinforzi.quanti - lancio.n) * .35 && lancio.n > 0) { lancio.n--; if (tutti() < 40) { const u = recruit(x, z + 1.6); u.sel = true; u.tx = x + (lancio.n - 1) * 1.8; u.tz = z + 4; } }
  if (su && t > su + 1.5) { lancio.t = -1; capsula.visible = false; }
}

/* ---------- lo scudo ---------- */
const cupola = add(land, new T.SphereGeometry(15, 48, 20, 0, TAU, 0, Math.PI / 2), new T.ShaderMaterial({
  uniforms: { o: { value: 0 }, uT: U.uT }, transparent: true, blending: 2, depthWrite: false, side: 2,
  vertexShader: 'varying vec3 n,p,l;void main(){l=position;vec4 w=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;p=w.xyz;gl_Position=projectionMatrix*w;}',
  fragmentShader: `varying vec3 n,p,l; uniform float o,uT;
    void main(){ float f=pow(1.-abs(dot(normalize(n),normalize(p))),2.4), r=length(l); vec2 q=normalize(l.xz+1e-4)*acos(clamp(l.y/r,0.,1.))*7.5, s=vec2(1.,1.732);   // esagoni distesi sulla cupola a partire dalla cima
      vec4 h=floor(vec4(q,q-vec2(.5,.866))/s.xyxy)+.5, w=vec4(q-h.xy*s,q-vec2(.5,.866)-h.zw*s); vec2 e=abs(dot(w.xy,w.xy)<dot(w.zw,w.zw)?w.xy:w.zw); float g=smoothstep(.45,.5,max(dot(e,vec2(.5,.866)),e.x)), onda=pow(.5+.5*sin(l.y*.55-uT*3.),6.);
      gl_FragColor=vec4(vec3(.3,.9,1.15)*(f*.95+g*(.16+.5*onda)+.025)*o,1.); }`,
}), 0, 0, 0); cupola.castShadow = cupola.receiveShadow = cupola.visible = false;
function alzaScudo() { PO.attivo = POTERI.scudo.durata; PO.scudo = POTERI.scudo.attesa; if (!land.hidden) { tone(1.2, .16, 160, 620, 'sine'); tone(1.2, .1, 240, 930, 'sine'); } if (view == 'colony') say(POTERI.scudo.dice, 4); }

function stepPoteri(dt, t) {
  for (const k in POTERI) if (PO[k] > 0) PO[k] = Math.max(0, PO[k] - dt); PO.attivo = Math.max(0, PO.attivo - dt);
  const u = cupola.material.uniforms.o; u.value += ((PO.attivo > .6 ? 1 : 0) - u.value) * damp(5, dt); cupola.visible = u.value > .01; stepColpo(dt); stepLancio(dt);
}
function resetPoteri(s) { for (const k in PO) PO[k] = Number.isFinite(s?.[k]) ? s[k] : 0; colpo.t = lancio.t = -1; lancio.coda.length = 0; bagliore.visible = colonna.visible = mirino.visible = capsula.visible = cupola.visible = false; cupola.material.uniforms.o.value = 0; }
