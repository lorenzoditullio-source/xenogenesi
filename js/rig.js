// Animazione: curve, molle, cinematica inversa, passo agganciato al terreno

const TAU = Math.PI * 2;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));                       // angolo fra -180° e 180°
const damp = (k, dt) => 1 - Math.exp(-k * dt);                                 // inseguimento morbido, uguale a ogni frequenza
/* insegue un bersaglio che in questo istante è passato da p0 a p1: il ritardo resta uguale anche se i fotogrammi sono irregolari */
const chase = (x, p0, p1, k, dt) => { if (!dt) return x; const lag = (p1 - p0) / dt / k; return p1 - lag + (x - p0 + lag) * Math.exp(-k * dt); };
const turnTo = (a, b, max) => a + clamp(wrap(b - a), -max, max);               // gira verso b senza superare la velocità massima
/* curva a tappe con raccordi morbidi: tr(x, x0, v0, x1, v1, ...) */
function tr(x, ...k) {
  if (x <= k[0]) return k[1];
  for (let i = 2; i < k.length; i += 2) if (x <= k[i]) return lerp(k[i - 1], k[i + 1], smooth(x, k[i - 2], k[i]));
  return k[k.length - 1];
}
/* molla smorzata: dà peso e rimbalzo */
class Spring {
  constructor(k = 200, d = 20) { this.k = k; this.d = d; this.x = 0; this.v = 0; }
  step(to, dt) { this.v += ((to - this.x) * this.k - this.v * this.d) * dt; this.x += this.v * dt; return this.x; }
}
/* raggiunge un valore senza scatti e senza oscillare, anche se il bersaglio cambia di colpo; w è la rapidità */
class Ease {
  constructor() { this.x = 0; this.v = 0; }
  step(to, w, dt) { const e = Math.exp(-w * dt), d = this.x - to, n = (this.v + w * d) * dt; this.v = (this.v - w * n) * e; return this.x = to + (d + n) * e; }
}

const rA = V(0, 0, 0), rB = V(0, 0, 0), rC = V(0, 0, 0), rX = V(0, 0, 0), rY = V(0, 0, 0), rZ = V(0, 0, 0);
/* orienta un osso libero da a verso b; la faccia +Z guarda verso "fuori" (il lato in cui l'arto piega) */
function boneTo(bone, a, b, out) {
  rY.subVectors(b, a).normalize(); rX.crossVectors(rY, out);
  if (rX.lengthSq() < 1e-6) rX.set(1, 0, 0).cross(rY); rX.normalize(); rZ.crossVectors(rX, rY);
  bone.matrix.makeBasis(rX, rY, rZ).setPosition(a); bone.matrixWorldNeedsUpdate = true;
}
/* ginocchio di un arto a due segmenti: a attacco, c estremità (accorciata se irraggiungibile), out verso in cui piega */
function knee(res, a, c, l1, l2, out) {
  rA.subVectors(c, a); let d = rA.length() || 1e-4; rA.multiplyScalar(1 / d);
  /* vicino alla massima estensione la distanza si accorcia con dolcezza: il ginocchio non scatta mai dritto di colpo */
  const L = l1 + l2, soft = L * .045, da = L - soft, min = Math.abs(l1 - l2) * 1.02 + 1e-3;
  if (d > da) c.copy(a).addScaledVector(rA, d = da + soft * .95 * (1 - Math.exp((da - d) / soft))); else if (d < min) c.copy(a).addScaledVector(rA, d = min);
  const k = (l1 * l1 + d * d - l2 * l2) / (2 * d);
  rB.copy(out).addScaledVector(rA, -out.dot(rA)).normalize();
  return res.copy(a).addScaledVector(rA, k).addScaledVector(rB, Math.sqrt(Math.max(0, l1 * l1 - k * k)));
}

/* ---------- passo dei bipedi ----------
   Il piede tocca terra in un punto fisso del mondo e resta lì finché il corpo non l'ha superato: niente scivolamenti.
   o: far distanza oltre la quale un piede rimasto indietro si stacca comunque, vmax, cyc [passo corto, lungo], duty [camminata, corsa] = quota di ciclo a terra, fore = quota davanti al corpo,
      lift [camminata, corsa], w mezza larghezza, ankle altezza della caviglia, toe distanza caviglia-punta */
function makeStride(o) {
  const foot = side => ({ side, a: V(0, 0, 0), from: V(0, 0, 0), plant: V(0, 0, 0), on: true, s: 1, pitch: 0, pf: 0, yaw: 0, yf: 0, u0: 0, D: .6, old: V(0, 0, 0), res: V(0, 0, 0), rp: 0 });
  return { fore: .42, far: 9, ...o, phase: 0, run: 0, mv: false, sp: 0, br: 0, D: .6, dx: 0, dz: -1, fresh: true, feet: [foot(-1), foot(1)], onStep: null };
}
function stepStride(q, dt, p, vx, vz, yaw, ground) {
  const sp = Math.hypot(vx, vz), rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw), v = Math.min(1, sp / q.vmax), was = q.mv;
  const rest = (i, out) => { const f = q.feet[i], s = f.side * q.w * 1.2, k = i ? -.35 * q.toe : .4 * q.toe; return out.set(p.x + rx * s + fx * k, 0, p.z + rz * s + fz * k); };
  if (q.fresh) { q.fresh = false; q.feet.forEach((f, i) => { rest(i, f.a); f.a.y = ground(f.a.x, f.a.z, p.y) + q.ankle; f.on = true; f.s = 1; f.pitch = 0; f.yaw = yaw; f.res.set(0, 0, 0); f.rp = 0; f.plant.copy(f.a); f.plant.y -= q.ankle; }); }
  q.run = smooth(v, .35, .85); q.mv = sp > q.vmax * (was ? .05 : .085); let cut = false;
  const brake = sp < q.sp - 3 * dt; q.sp = sp; q.br += (brake - q.br) * damp(20, dt);   // in frenata i passi si accorciano e si chiudono in fretta
  const plant = f => { f.on = true; f.D = 1; f.plant.set(f.a.x, ground(f.a.x, f.a.z, p.y), f.a.z); };

  if (q.mv) {
    const dx = vx / sp, dz = vz / sp, D = q.D = lerp(q.duty[0], q.duty[1], q.run), cyc = lerp(q.cyc[0], q.cyc[1], v ** .9), front = D * cyc * q.fore * (1 - .55 * q.br);
    if (!was || dx * q.dx + dz * q.dz < .2) {   // partenza, atterraggio o inversione: si stacca il piede rimasto più indietro, l'altro regge il corpo da dove si trova
      const b = q.feet.map(f => (f.a.x - p.x) * dx + (f.a.z - p.z) * dz), i = b[0] <= b[1] ? 0 : 1, u = D >= .5 ? D - .5 : clamp((front - b[1 - i]) / cyc, 0, D * .8);
      q.phase = (u + .5 - i * .5 + 1) % 1; cut = true; q.feet[i].on = true; q.feet[1 - i].D = 1; if (!q.feet[1 - i].on) plant(q.feet[1 - i]);
    }
    q.dx = dx; q.dz = dz; q.phase = (q.phase + (brake ? Math.max(sp / cyc, q.vmax / q.cyc[1]) : sp / cyc) * dt) % 1;
    const fw = smooth(dx * fx + dz * fz, -.3, .5), land = lerp(-.3, .26, fw);   // 1 avanti, 0 all'indietro: tocca prima la punta
    q.feet.forEach((f, i) => {
      const u = (q.phase + i * .5) % 1; f.s = 1; f.old.copy(f.a); const op = f.pitch;
      if (!f.on && u < f.u0) { plant(f); q.onStep?.(f, sp); }                       // il volo finisce solo a fine ciclo, anche se intanto cambi velocità
      if (f.on && (u >= (f.D = Math.min(f.D, D)) || u > .06 && Math.hypot(f.a.x - p.x, f.a.z - p.z) > q.far)) { f.on = false; f.u0 = u; f.from.subVectors(f.a, p); f.pf = f.pitch; f.res.set(0, 0, 0); f.rp = 0; }
      if (f.on) {                                 // appoggio
        const t = u / f.D, off = smooth(t, .42, 1) * lerp(.5, 1.12, q.run) * lerp(.25, 1, fw); f.pitch = (1 - smooth(t, 0, .18)) * land - off;
        const c = Math.cos(off), s = Math.sin(off), k = q.toe - (q.toe * c - q.ankle * s);   // il tallone si alza ruotando sulla punta
        f.a.set(f.plant.x - Math.sin(f.yaw) * k, f.plant.y + q.ankle * c + q.toe * s, f.plant.z - Math.cos(f.yaw) * k);
        if (cut) { f.res.subVectors(f.old, f.a); f.rp = op - f.pitch; } const r = Math.exp(-24 * dt); f.a.add(f.res.multiplyScalar(r)); f.pitch += f.rp *= r;   // lo scarto di un cambio improvviso si riassorbe in pochi istanti
      } else {                                    // volo
        const t = (u - f.u0) / (1 - f.u0), e = smooth(t, 0, 1), X = p.x + lerp(f.from.x, dx * front + rx * f.side * q.w, e), Z = p.z + lerp(f.from.z, dz * front + rz * f.side * q.w, e);
        f.a.set(X, lerp(p.y + f.from.y, ground(X, Z, p.y) + q.ankle, e) + Math.sin(Math.PI * t ** .8) * lerp(q.lift[0], q.lift[1], q.run) * lerp(.6, 1, fw), Z);
        f.pitch = tr(t, 0, f.pf, .35, lerp(-.55, -1.2, q.run) * lerp(.4, 1, fw), .78, .05, 1, land); f.yaw += wrap(yaw - f.yaw) * damp(18, dt);
      }
    });
    return;
  }
  /* fermi: ogni piede resta dov'è e si riposiziona con un passetto solo quando serve */
  if (was) q.feet.forEach(f => { f.res.set(0, 0, 0); f.rp = 0; if (f.on) f.s = 1; else { f.s = 0; f.from.copy(f.a); f.pf = f.pitch; f.yf = f.yaw; } });
  q.feet.forEach((f, i) => {
    const o = q.feet[1 - i]; rest(i, rC); const gy = ground(rC.x, rC.z, p.y) + q.ankle;
    if (f.s >= 1) {
      f.pitch *= 1 - damp(16, dt); f.a.y += (ground(f.a.x, f.a.z, p.y) + q.ankle - f.a.y) * damp(20, dt);
      if ((Math.hypot(f.a.x - rC.x, f.a.z - rC.z) > q.toe * 1.05 || Math.abs(wrap(f.yaw - yaw)) > .55) && o.s >= 1) { f.s = 0; f.on = false; f.from.copy(f.a); f.pf = f.pitch; f.yf = f.yaw; }
    } else {
      f.s = Math.min(1, f.s + dt / .24); const e = smooth(f.s, 0, 1), h = Math.sin(Math.PI * f.s);
      f.a.set(lerp(f.from.x, rC.x, e), lerp(f.from.y, gy, e) + h * q.lift[0] * .8, lerp(f.from.z, rC.z, e)); f.pitch = lerp(f.pf, 0, e) - h * .3; f.yaw = f.yf + wrap(yaw - f.yf) * e;
      if (f.s >= 1) { f.on = true; f.plant.set(f.a.x, f.a.y - q.ankle, f.a.z); q.onStep?.(f, 0); }
    }
  });
}

/* gamba completa: anca (nello spazio del corpo) e caviglia (nel mondo) → coscia, stinco, piede */
const lH = V(0, 0, 0), lK = V(0, 0, 0), lA = V(0, 0, 0), lO = V(0, 0, 0), lF = V(0, 0, 0);
function poseLeg(inv, hip, f, l1, l2, out, thigh, shin, foot, rootYaw) {
  lA.copy(f.a).applyMatrix4(inv); knee(lK, hip, lA, l1, l2, out); boneTo(thigh, hip, lK, out); boneTo(shin, lK, lA, out);
  if (!foot) return;
  const y = f.yaw - rootYaw, cp = Math.cos(f.pitch), sp = Math.sin(f.pitch), sy = Math.sin(y), cy = Math.cos(y);
  rZ.set(sy * cp, -sp, cy * cp); rX.set(cy, 0, -sy); rY.crossVectors(rZ, rX); foot.matrix.makeBasis(rX, rY, rZ).setPosition(lA); foot.matrixWorldNeedsUpdate = true;
}
