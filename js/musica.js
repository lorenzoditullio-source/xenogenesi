// La musica: nasce al momento come gli altri suoni e segue il pericolo. In pace restano accordi lenti; ogni ragno che si avvicina aggiunge uno strato

/* battiti al minuto in pace e al massimo pericolo   sale, scende: quanto in fretta la tensione cresce e quanto lentamente passa   anticipo: secondi di musica già pronti, così un fotogramma lento non la fa zoppicare */
const RITMI = { piano: 76, forte: 132, sale: 1.6, scende: .22, anticipo: .16 };
/* da quale tensione entra ogni strato */
const STRATI = { basso: .25, cuore: .4, giro: .58, allarme: .82 };
/* quattro accordi per ogni luogo: la prima nota è il basso. Note in semitoni dal la grave, 55 Hz */
const LUOGHI_M = {
  caverne: [[5, 17, 24, 29, 32], [6, 18, 25, 30, 34], [5, 17, 24, 29, 32], [3, 15, 22, 27, 31]],
  colonia: [[0, 12, 19, 24, 27], [8, 20, 24, 27, 32], [3, 15, 22, 27, 31], [10, 22, 26, 29, 34]],
  nivalis: [[2, 26, 33, 38, 41], [10, 26, 29, 38, 41], [5, 24, 29, 36, 41], [0, 24, 28, 36, 40]],
};
const MU = { t: 0, passo: 0, quando: 0, suonate: 0, bus: null };                 // t: tensione da 0 a 1   passo: sedicesimi dall'inizio   quando: l'ora del prossimo, nell'orologio dell'audio
const hz = n => 55 * 2 ** (n / 12);

/* quanto è grave la situazione, da 0 a 1 */
function pericolo() {
  if (view == 'cave') {
    if (H.down > 0) return 0; if (PN.capo) return 1; if (Q.on) return .86 + .07 * ((queen?.phase || 1) - 1); let n = 0, m = 30; for (const b of bugs) if (b.m.visible && b.st != 'terra' && b.st != 'soffitto' && b.st != 'agguato') { const d = Math.hypot(b.x - H.p.x, b.z - H.p.z); if (d < 28) { n++; m = Math.min(m, d); } }
    return n ? Math.min(.84, .34 + .1 * Math.min(n, 4) + (m < 7 ? .1 : 0) + (H.hp <= massimo() / 3 ? .12 : 0)) : 0;
  }
  let n = 0; for (const f of foes) if (Math.hypot(f.x, f.z) < 34) n += f.s.leggero ? .5 : 1; return Math.min(1, n ? .3 + n * .045 + (C.hp < 40 ? .15 : 0) : C.wave < 8 && Number.isFinite(C.wave) ? .28 : 0);
}
/* una nota della musica: comincia all'ora t, entra in a secondi e svanisce in dur */
function suonaA(t, dur, vol, f, type = 'triangle', a = .01, taglio = 0) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  if (taglio) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(taglio, t); q.frequency.exponentialRampToValueAtTime(taglio * .3, t + dur); o.connect(q).connect(g); } else o.connect(g); g.connect(MU.bus); o.start(t); o.stop(t + dur + .02); MU.suonate++;
}
function battito(t, vol) {
  const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(48, t + .12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + .22); o.connect(g).connect(MU.bus); o.start(t); o.stop(t + .24); MU.suonate++;
}
function sedicesimo(n, t, d) {
  const T = MU.t, a = LUOGHI_M[view == 'colony' ? 'colonia' : mondo > 1 ? 'nivalis' : 'caverne'][Math.floor(n / 32) % 4], s = n % 16, neve = mondo > 1 && view == 'cave', entra = k => clamp((T - k) / .12, 0, 1);
  if (n % 32 == 0) for (let i = 1; i < 4; i++) suonaA(t, d * 40, .034 - .008 * T, hz(a[i]), neve ? 'sine' : 'triangle', d * 8);          // l'accordo, che c'è sempre
  if (T < .3 && [0, 11, 22].includes(n % 32) && n % 128 > 30) suonaA(t, 2.6, .02, hz(a[2 + n % 3] + 12), 'sine', .02);                    // in pace, ogni tanto una nota lontana
  const b = entra(STRATI.basso); if (b && s % 2 == 0) suonaA(t, d * 1.8, (s % 8 ? .06 : .095) * b, hz(a[0] + (s == 14 ? 12 : 0)), 'sawtooth', .008, 340 + 700 * T);
  const c = entra(STRATI.cuore); if (c && (s == 0 || s == 8 || T > .7 && (s == 4 || s == 12) || T > .7 && s == 14)) battito(t, .2 * c);
  const g = entra(STRATI.giro); if (g && (s % 2 || T > .75)) suonaA(t, d * 1.5, .026 * g, hz(a[1 + (n * 3) % 4] + 12), 'square', .005, 1500);
  const l = entra(STRATI.allarme); if (l && n % 8 == 0) suonaA(t, d * 7, .024 * l, hz(a[3] + (n % 16 ? 13 : 12)), 'sawtooth', d * 2, 2200);   // un mezzo tono che stride: solo contro i grandi nemici
}
/* a ogni passo del gioco. In pausa nessuno la chiama e la musica tace da sola */
function stepMusica(dt) {
  const p = pericolo(); MU.t += (p - MU.t) * damp(p > MU.t ? RITMI.sale : RITMI.scende, dt); if (!ac || ac.state != 'running') return;
  if (!MU.bus) { MU.bus = ac.createGain(); MU.bus.connect(master); } MU.bus.gain.setTargetAtTime(imp.musica / 100 * (VOCE.t > 0 && view == 'cave' ? .55 : 1), ac.currentTime, .2); if (!imp.musica) { MU.quando = 0; return; }
  if (MU.quando < ac.currentTime) MU.quando = ac.currentTime + .03; while (MU.quando < ac.currentTime + RITMI.anticipo) { const d = 15 / lerp(RITMI.piano, RITMI.forte, MU.t); sedicesimo(MU.passo++, MU.quando, d); MU.quando += d; }
}
const resetMusica = () => { MU.t = 0; };
