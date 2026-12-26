// Prove dell'audio: si accende davvero, riparte se il dispositivo lo ferma, si sente anche da altoparlanti piccoli

const assert = require('node:assert/strict');

/* livello medio in dB dei suoni sopra i 250 Hz: sotto, telefoni e portatili non li riproducono quasi */
const ascolta = (p, f, s = 1) => p.evaluate(`(async () => {
  const h = new BiquadFilterNode(ac, { type: 'highpass', frequency: 250 }), h2 = new BiquadFilterNode(ac, { type: 'highpass', frequency: 250 }), a = new AnalyserNode(ac, { fftSize: 2048 }), d = new Float32Array(2048); uscita.connect(h).connect(h2).connect(a);
  await new Promise(r => setTimeout(r, 150)); (${f})(); let e = 0, n = 0, m = 0; const t = performance.now();
  while (performance.now() - t < ${s * 1000}) { await new Promise(r => setTimeout(r, 20)); a.getFloatTimeDomainData(d); for (const x of d) { e += x * x; n++; m = Math.max(m, Math.abs(x)); } }
  uscita.disconnect(h); return { medio: 10 * Math.log10(e / n + 1e-12), picco: 20 * Math.log10(m + 1e-6) };
})()`);
const acceso = p => p.waitForFunction(() => ac?.state == 'running', null, { timeout: 5000 });

module.exports = prova => [

  prova('audio: un tocco sul telefono lo accende', async p => { await p.tap('#avanti'); await acceso(p); }, true, true),

  prova('audio: se il dispositivo lo ferma, il tocco successivo lo riaccende', async p => {
    await p.tap('#pausa'); await p.tap('#continua'); await acceso(p); await p.evaluate(() => ac.suspend()); await p.touchscreen.tap(200, 400); await acceso(p);
  }, true),

  prova('audio: ambiente, sparo e ragni si sentono da altoparlanti piccoli', async p => {
    await p.mouse.click(500, 300); await acceso(p); await p.evaluate(() => { firing = false; });
    const fondo = await ascolta(p, '() => {}', 2), sparo = await ascolta(p, '() => shoot()', .3), verso = await ascolta(p, '() => shriek(1)', .6), livelli = JSON.stringify({ fondo, sparo, verso });
    if (process.env.LIVELLI) console.log(livelli); assert.ok(fondo.medio > -38 && fondo.medio < -24, livelli); assert.ok(sparo.picco > fondo.picco + 6, livelli); assert.ok(verso.medio > fondo.medio + 10, livelli); assert.ok(verso.picco < 0, livelli);
  }),

  prova('audio: il volume lo spegne e lo riaccende', async p => {
    await p.click('#pausa'); await acceso(p); await p.evaluate(() => imposta('volume', 0)); const zitto = await ascolta(p, '() => shriek(1)', .5); await p.evaluate(() => imposta('volume', 100)); const sente = await ascolta(p, '() => shriek(1)', .5); assert.ok(zitto.picco < -90 && sente.picco > -30, JSON.stringify({ zitto, sente }));
  })
];
