// Suoni, tutti generati al volo dal browser: nessun file audio
let ac = null, master, muted = false, nb;
function audio() {
  if (ac) return;
  try { ac = new AudioContext(); } catch { return; }
  master = ac.createGain(); master.gain.value = muted ? 0 : .5; master.connect(ac.destination);
  nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // ronzio profondo
  const g = ac.createGain(), f = ac.createBiquadFilter(); g.gain.value = .11; f.type = 'lowpass'; f.frequency.value = 160; f.connect(g).connect(master);
  for (const h of [36.7, 38.9, 55.3]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(f); o.start(); }
  // vento
  const w = ac.createBufferSource(), wf = ac.createBiquadFilter(), wg = ac.createGain(), lf = ac.createOscillator(), lg = ac.createGain();
  w.buffer = nb; w.loop = true; wf.type = 'bandpass'; wf.frequency.value = 340; wf.Q.value = 5; wg.gain.value = .1; lf.frequency.value = .09; lg.gain.value = 190;
  lf.connect(lg).connect(wf.frequency); w.connect(wf).connect(wg).connect(master); w.start(); lf.start();
}
/* fruscio filtrato: durata, volume, frequenza iniziale e finale, risonanza */
function noise(dur, vol, f0, f1, q = 1, type = 'bandpass') {
  if (!ac || vol < .004) return;
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = nb; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur);
}
/* nota che scivola da f0 a f1 */
function tone(dur, vol, f0, f1, type = 'sawtooth') {
  if (!ac || vol < .004) return;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur);
}
const shriek = (v = 1, p = 1) => { const k = p * (.85 + Math.random() * .3); noise(1.1, .8 * v, 2600 * k, 500 * k, 7); tone(.9, .16 * v, 940 * k, 130 * k); tone(1, .13 * v, 1010 * k, 171 * k, 'square'); };
const clicks = (v, p = 1) => { if (ac && v > .01) for (let i = 0; i < 6; i++) setTimeout(() => noise(.03, v, 1900 * p, 900 * p, 9), i * 65 + Math.random() * 30); };
