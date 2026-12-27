// La tempesta: la sabbia copre il deserto che nessuno ha ancora visto. Si dirada dove passa la squadra, intorno agli edifici e con il radar. Qui sotto ci sono anche i frammenti da raccogliere

/* n: caselle per lato   m: metà del lato in metri   visto: caselle già chiare   ora: quanta sabbia c'è adesso, da 0 a 255 */
const TE = { n: 48, m: 63, visto: new Uint8Array(48 * 48), ora: new Uint8Array(48 * 48), viva: true, t: 0, tuono: 5 }, VISTA = 12;
/* cerchi chiari dall'inizio: la base, la strada verso il nido, il nido */
const CHIARO = [[0, 0, 26], [15, -11, 15], [nest.x, nest.z, 15]], LATO = 2 * TE.m / TE.n;
const casellaT = (x, z) => { const i = Math.floor((x + TE.m) / LATO), j = Math.floor((z + TE.m) / LATO); return i < 0 || j < 0 || i >= TE.n || j >= TE.n ? -1 : j * TE.n + i; };
const coperto = (x, z) => !TE.visto[casellaT(x, z)];
/* dirada la sabbia in un cerchio */
function rivela(x, z, r) {
  const { n, m, visto } = TE, a = Math.max(0, Math.floor((x - r + m) / LATO)), b = Math.min(n - 1, Math.floor((x + r + m) / LATO)), c = Math.max(0, Math.floor((z - r + m) / LATO)), d = Math.min(n - 1, Math.floor((z + r + m) / LATO));
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const q = j * n + i; if (!visto[q] && Math.hypot((i + .5) * LATO - m - x, (j + .5) * LATO - m - z) < r) { visto[q] = 1; TE.viva = true; } }
}

/* ---------- come si vede: uno strato di nubi alto sette metri, attraversato dallo sguardo in pochi passi. Dove c'è un covo la sabbia si accende di rosso ---------- */
const sabbia = (() => {
  const mappa = new T.DataTexture(TE.ora, TE.n, TE.n, T.RedFormat); mappa.minFilter = mappa.magFilter = T.LinearFilter; mappa.unpackAlignment = 1;
  const o = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, defines: { PASSI: coarse ? 4 : 7 }, uniforms: { mappa: { value: mappa }, uN: U.uN, uT: U.uT, lampo: { value: 0 }, dove: { value: new T.Vector2() }, tane: { value: TANE.map(([x, z]) => new T.Vector3(x, z, 1)) }, nebbia: { value: land.fog.color } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w; uniform sampler2D mappa; uniform highp sampler3D uN; uniform float uT,lampo; uniform vec2 dove; uniform vec3 nebbia,tane[${TANE.length}];
      float terra(vec2 p){ float k=smoothstep(62.,82.,length(p)); return k<=0.?0.:k*(4.+texture(uN,vec3(p.x*.017,.5,p.y*.017)).a*15.); }   // le stesse colline di hill()
      float copre(vec2 p){ return max(texture2D(mappa,(p+63.)/126.).r,smoothstep(59.,68.,max(abs(p.x),abs(p.y)))); }
      void main(){
        vec3 d=normalize(w-cameraPosition); float L=(w.y-.2)/max(.25,-d.y); vec2 a=w.xz,b=a+d.xz*L; if(copre(a)+copre(mix(a,b,.5))+copre(b)<.015)discard;
        float passa=1.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))); vec3 c=vec3(0.);
        for(int i=0;i<PASSI;i++){
          vec3 p=w+d*L*(float(i)+j)/float(PASSI); float m=copre(p.xz); if(m<.01)continue;
          vec4 q=texture(uN,p*vec3(.016,.03,.016)+vec3(-uT*.016,uT*.003,uT*.005)),r=texture(uN,p*vec3(.052,.09,.052)+vec3(-uT*.045,.3,uT*.014)); float n=q.a*.66+r.a*.34,h=p.y/7.;
          float s=smoothstep(.02,.5,m*1.5-.42-h*.6+(n-.5)*1.7)*smoothstep(0.,3.,p.y-terra(p.xz)); if(s<=0.)continue;
          vec3 g=(q.xyz-.5)*1.4+(r.xyz-.5); float l=clamp(.42-dot(g,vec3(-.79,.45,.31))*1.5+(n-.5)*.9+h*.25,0.,1.); float o=1.-exp(-s*L/float(PASSI)*.62),e=0.;
          for(int k=0;k<${TANE.length};k++){ vec2 v=p.xz-tane[k].xy; e+=tane[k].z*exp(-dot(v,v)*.035); }
          c+=passa*o*(mix(vec3(.028,.012,.02),vec3(.36,.15,.085),l*l*(1.8-.8*l))+vec3(.95,.7,1.5)*lampo*exp(-dot(p.xz-dove,p.xz-dove)*.006)*(.4+n)+vec3(.9,.05,.02)*e*(1.1-h)*(.7+.3*sin(uT*2.4))*(.3+n)); passa*=1.-o;
        }
        float k=1.-passa; if(k<.004)discard; c/=k; c=mix(c,nebbia,smoothstep(50.,125.,distance(w,cameraPosition))*.8); gl_FragColor=vec4(c,k);
      }`,
  })); o.position.y = 7; o.frustumCulled = false; o.renderOrder = 6; land.add(o); return Object.assign(o, { mappa });
})();
/* la stessa sabbia sulla mappa piccola */
const velo = document.createElement('canvas'); velo.width = velo.height = TE.n; const veloC = velo.getContext('2d'), veloD = veloC.createImageData(TE.n, TE.n);
function aggiornaVelo() { sabbia.mappa.needsUpdate = true; const { ora } = TE, p = veloD.data; for (let i = 0; i < ora.length; i++) { p[i * 4] = 104; p[i * 4 + 1] = 56; p[i * 4 + 2] = 48; p[i * 4 + 3] = ora[i]; } veloC.putImageData(veloD, 0, 0); }

/* ---------- frammenti: cristalli caduti dal cielo, sparsi nel deserto coperto. Li raccoglie chi ci passa vicino ---------- */
const FRAMMENTO = { ore: 25, r: 2.4 }, FRAMMENTI = (() => {
  let q = 101; const r = () => (q = q * 16807 % 2147483647) / 2147483647, l = [], lontano = (x, z, m) => ![...ROCCE.map(o => [o.x, o.z, o.r]), ...LUOGHI.map(o => [o.x, o.z, o.r]), ...TANE.map(o => [...o, 9]), ...vene.map(o => [...o, 5]), [nest.x, nest.z, 14], ...l.map(o => [o.x, o.z, 9])].some(([a, b, d]) => Math.hypot(a - x, b - z) < d + m);
  r(); for (let i = 0; i < 900 && l.length < 14; i++) { const a = r() * 6.28, d = 29 + r() * 27, x = Math.cos(a) * d, z = Math.sin(a) * d; if (lontano(x, z, 2)) l.push({ x, z, preso: false }); } return l;
})(), frammentiM = new T.InstancedMesh(new T.OctahedronGeometry(.42), glow(COL.ice, 2.4), FRAMMENTI.length); frammentiM.frustumCulled = frammentiM.castShadow = false; land.add(frammentiM);
const frO = new T.Object3D();
function stepFrammenti(dt, t) {
  for (let i = 0; i < FRAMMENTI.length; i++) {
    const f = FRAMMENTI[i]; if (!f.preso && terraMia()) for (const u of crew) if (Math.hypot(u.x - f.x, u.z - f.z) < FRAMMENTO.r) { f.preso = true; C.ore += FRAMMENTO.ore; if (view == 'colony') { say(`Un frammento caduto dal cielo: ${FRAMMENTO.ore} cristalli.`, 3); tone(.35, .1, 780, 1240, 'triangle'); burst(land, { x: f.x, y: 1.2, z: f.z }, { n: 16, c: COL.ice, k: 3, sp: 5, up: 5, size: .08, life: .7 }); } break; }
    if (land.hidden) continue; frO.position.set(f.x, floorL(f.x, f.z) + 1.1 + Math.sin(t * 1.7 + i) * .18, f.z); frO.rotation.set(0, t * 1.1 + i, .3); frO.scale.set(f.preso ? 0 : 1, f.preso ? 0 : 1.7, f.preso ? 0 : 1); frO.updateMatrix(); frammentiM.setMatrixAt(i, frO.matrix);
  }
  if (!land.hidden) frammentiM.instanceMatrix.needsUpdate = true;
}

/* ---------- a ogni passo ---------- */
function stepTempesta(dt, t) {
  if ((TE.t -= dt) < 0) {
    TE.t = .25; if (Q.won) rivela(0, 0, 99); for (const u of crew) rivela(u.x, u.z, VISTA);
    for (const s of sites) if (s.k >= 1) { const r = Math.min(val(s, 'vede') || VISTA, (s.vede || 6) + 1.5); if (r != s.vede) rivela(s.x, s.z, s.vede = r); }   // il cerchio si allarga un poco alla volta
    if (view == 'colony' && sayT <= 0 && passo >= PASSI.length && !MI.fatte.has('segnale') && !Q.won) tell('tempesta', 'Una tempesta copre il deserto. Si dirada dove passa la squadra, intorno agli edifici e con il radar.', 7);
  }
  stepFrammenti(dt, t); if (land.hidden) return;
  if (TE.viva) { const { ora, visto } = TE, giu = Math.ceil(dt * 190); let viva = false; for (let i = 0; i < ora.length; i++) if (visto[i] && ora[i]) { ora[i] = Math.max(0, ora[i] - giu); if (ora[i]) viva = true; } TE.viva = viva; aggiornaVelo(); }
  const l = sabbia.material.uniforms; l.lampo.value *= Math.exp(-7 * dt); COVI.forEach((c, i) => l.tane.value[i].z = c.vivo ? 1 : 0);
  if ((TE.tuono -= dt) < 0) {   // un lampo ogni tanto, dove c'è ancora sabbia e in vista
    TE.tuono = 5 + Math.random() * 9; const x = C.tx + (Math.random() - .5) * 60, z = C.tz - 6 + (Math.random() - .5) * 46; if (calm || !coperto(x, z)) return; l.dove.value.set(x, z); l.lampo.value = 1.3; setTimeout(() => { if (view == 'colony' && !fermo) noise(1.8, .1, 240, 45, 1, 'lowpass'); }, 500);
  }
}

/* ---------- salvataggio: un bit per casella ---------- */
const fotoTempesta = () => { let s = ''; for (let i = 0; i < TE.visto.length; i += 8) { let b = 0; for (let k = 0; k < 8; k++) b |= TE.visto[i + k] << k; s += String.fromCharCode(b); } return btoa(s); };
function resetTempesta(s, presi) {
  const { visto, ora } = TE; visto.fill(0); for (const c of CHIARO) rivela(...c); for (const b of sites) { b.vede = 0; rivela(b.x, b.z, VISTA); } for (const u of crew) rivela(u.x, u.z, VISTA); for (const i of PA.luoghi) rivela(LUOGHI[i].x, LUOGHI[i].z, 12);   // i salvataggi di prima della 0.16 non hanno la tempesta: resta chiaro ciò che si era già visto
  try { const b = typeof s == 'string' ? atob(s) : ''; if (b.length * 8 == visto.length) for (let i = 0; i < visto.length; i++) visto[i] |= b.charCodeAt(i >> 3) >> (i & 7) & 1; } catch { }
  for (let i = 0; i < ora.length; i++) ora[i] = visto[i] ? 0 : 255; TE.viva = false; TE.t = 0; FRAMMENTI.forEach((f, i) => f.preso = Array.isArray(presi) && presi.includes(i)); aggiornaVelo();
}
