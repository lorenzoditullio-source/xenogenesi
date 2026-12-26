// Prove di Nivalis, il secondo pianeta: portale, freddo, crepaccio, fari, ragni del ghiaccio, Guardiano, finale

const assert = require('node:assert/strict');
/* porta la partita su Nivalis senza passare dal portale; vuoto: senza ragni */
const arriva = (p, vuoto = true) => p.evaluate(v => { clearFoes(); H.relic = H.rampino = true; H.open = gate = 1; Q.won = true; PN.visto = true; cambiaMondo(2); if (!v) for (const a of ABITANTI) abita(...a); entra(); run(.2); }, vuoto);

module.exports = prova => [

  prova('nivalis: battuta la Matriarca il portale porta sul nuovo pianeta, con la sua storia, e indietro', async p => {
    const r = await p.evaluate(() => {
      clearFoes(); only(() => false); const chiuso = portali[0].visible; H.relic = true; H.open = 1; Q.won = true; stand(0, -95); run(1.2); H.yaw = 0; const aperto = portali[0].visible; keys.KeyW = true; run(1.2); keys.KeyW = false; const storia = [mondo, pagina, $('titolo').textContent]; chiudiStoria(); run(.5);
      const qui = [mondo, view, Math.round(H.p.z), bugs.length, grotta.visible, nivalis.visible], nemici = bugs[0].kind; run(2); H.yaw = Math.PI; keys.KeyW = true; run(1.4); keys.KeyW = false; const via = [mondo, grotta.visible, nivalis.visible, bugs.length, H.p.z < -80]; run(1.2); stand(0, -99); const caso = Math.random; Math.random = () => 0; __x.step(1 / 60); Math.random = caso; run(.1); return { chiuso, aperto, storia, qui, nemici, via, ancora: [mondo, pagina, bugs.length] };
    });
    assert.deepEqual(r, { chiuso: false, aperto: true, storia: [2, 0, 'Dall’altra parte'], qui: [2, 'cave', 2, 7, false, true], nemici: 'brinato', via: [1, true, false, 0, true], ancora: [2, -1, 7] });
  }),

  prova('nivalis: il freddo sale, i bracieri scaldano e fanno da ripartenza', async p => {
    await arriva(p); const r = await p.evaluate(() => {
      stand(0, -4); H.hp = 6; run(20); const meta = PN.freddo; run(27); const gelo = PN.freddo; run(6); const hp = H.hp; stand(4 - 1.9, -15); run(.2); const acceso = PN.fuochi[0]; run(4); const caldo = PN.freddo; hurt(99); run(3); return { meta, gelo, hp, acceso, caldo, campo: Math.hypot(H.p.x - 4, H.p.z + 15), vita: H.hp, cadute: stats.falls };
    });
    assert.ok(r.meta > .35 && r.meta < .55, `a metà ${r.meta}`); assert.equal(r.gelo, 1); assert.ok(r.hp < 6 && r.hp > 3, `vita ${r.hp}`); assert.ok(r.acceso); assert.equal(r.caldo, 0); assert.ok(r.campo < 3); assert.equal(r.vita, 6); assert.equal(r.cadute, 1);
  }),

  prova('nivalis: il crepaccio si attraversa saltando sui pilastri, chi cade torna sull’orlo', async p => {
    await arriva(p); const r = await p.evaluate(() => {
      const salta = punti => { let i = 0, t = 0; while (i < punti.length && t < 20) { const [x, z] = punti[i]; H.yaw = Math.atan2(H.p.x - x, H.p.z - z); keys.KeyW = true; if (Math.hypot(x - H.p.x, z - H.p.z) < .7 && H.ground) { i++; continue; } if (H.ground && standH(H.p.x + H.v.x * .07, H.p.z + H.v.z * .07, H.p.y) < H.p.y - .3) jump(); __x.step(1 / 60); t += 1 / 60; } keys.KeyW = false; return i == punti.length; };
      stand(0, -39); const passa = salta([...NIV.plats.slice(0, 4).map(q => [q.x, q.z]), [0, -60]]), vita = H.hp, z = H.p.z; run(.3); H.hurt = 0; H.hp = 6; stand(6, -45); run(2.5); return { passa, vita, z: z < -59, dopo: H.p.z > -41, hp: H.hp };
    });
    assert.deepEqual(r, { passa: true, vita: 6, z: true, dopo: true, hp: 5 });
  }),

  prova('nivalis: i tre fari si caricano restando vicino, svegliano un agguato e fanno crollare il muro', async p => {
    await arriva(p); const r = await p.evaluate(() => {
      stand(0, -121); H.yaw = 0; keys.KeyW = true; run(1.5); keys.KeyW = false; const fermata = H.p.z > NIV.MURO; const l = FARI.map(f => { only(() => false); stand(f.x - Math.sign(f.x) * 2.2, f.z); run(1); const mezzo = PN.fari[FARI.indexOf(f)]; run(1.8); const n = bugs.length; H.hurt = 1e9; return [mezzo > .2 && mezzo < .7, PN.fari[FARI.indexOf(f)] >= 1, n]; }); only(() => false); run(3); stand(0, -121); run(.1); H.yaw = 0; keys.KeyW = true; run(1.5); keys.KeyW = false; return { fermata, l, aperto: PN.aperto, muro: muro.visible, oltre: H.p.z < NIV.MURO - 2 };
    });
    assert.deepEqual(r, { fermata: true, l: [[true, true, 2], [true, true, 3], [true, true, 4]], aperto: true, muro: false, oltre: true });
  }),

  prova('nivalis: la ragnatela della Tessitrice rallenta chi sta fermo e manca chi si sposta, il morso del Brinato gela', async p => {
    await arriva(p); const r = await p.evaluate(() => {
      const tira = lato => { only(() => false); for (const q of reti) q.o.visible = false; H.lento = 0; H.hurt = 1e9; stand(-4, -70); const b = abita('tessitrice', -4, -80, 'caccia'); b.t = 1; b.cd = 0; b.yaw = Math.PI; H.yaw = 0; let preso = 0, tirata = false; keys.KeyD = lato; for (let i = 0; i < 150; i++) { __x.step(1 / 60); tirata ||= reti.some(q => q.o.visible); preso = Math.max(preso, H.lento); if (tirata && !reti.some(q => q.o.visible)) break; } keys.KeyD = false; return [tirata, preso > 1]; };
      const fermo = tira(false), corre = tira(true); only(() => false); H.lento = 2; stand(0, -80); H.yaw = 0; keys.KeyW = true; run(.8); const lenta = Math.hypot(H.v.x, H.v.z); H.lento = 0; run(.6); const norm = Math.hypot(H.v.x, H.v.z); keys.KeyW = false;
      PN.freddo = 0; H.hurt = 0; H.hp = 6; stand(0, -80); const b = abita('brinato', 0, -83, 'caccia'); b.t = 1; b.yaw = Math.PI; for (let i = 0; i < 300 && H.hp == 6; i++) __x.step(1 / 60); return { fermo, corre, lenta: lenta < norm * .6, gelo: PN.freddo > .25 };
    });
    assert.deepEqual(r, { fermo: [true, true], corre: [true, false], lenta: true, gelo: true });
  }),

  prova('nivalis: il ghiaccio del Guardiano regge ai colpi finché non atterra vicino a un braciere', async p => {
    await arriva(p); const r = await p.evaluate(() => {
      PN.fari = [1, 1, 1]; PN.aperto = true; run(3); stand(0, -134); run(.1); const b = PN.capo, nome = [!!b, b.kind]; run(3); H.hurt = 1e9; hud(); const barra = !$('boss').hidden && $('nomeB').textContent; b.hp = 200; strike(b, 10, 0, 0); const duro = 200 - b.hp;
      PN.fuochi[5] = true; Object.assign(b, { x: -9, z: -145, y: walkS(-9, -145), air: true, vy: -5, vx: 0, vz: 0 }); run(.2); const spento = !PN.fuochi[5], st = b.st; b.hp = 200; strike(b, 10, 0, 0); const molle = 200 - b.hp; b.hp = 170; stand(0, -134); H.hurt = 0; hurt(99); run(3); const via = !PN.capo, dove = H.p.z > NIV.MURO; H.hurt = 1e9; stand(0, -134); run(.2); return { nome, barra, duro, spento, st, molle, via, dove, resta: Math.round(PN.capo.hp) };
    });
    assert.deepEqual(r, { nome: [true, 'guardiano'], barra: 'Guardiano', duro: 1.5, spento: true, st: 'stordito', molle: 10, via: true, dove: true, resta: 173 });
  }),

  prova('nivalis: una persona qualunque batte il Guardiano', async p => {
    await arriva(p); const r = await p.evaluate(() => {
      AR.liv.armatura = 1; H.celle = 3; H.hp = massimo(); PN.fari = [1, 1, 1]; PN.aperto = true; PN.campo = 4; run(3); stand(0, -133); const esca = FUOCHI.filter(f => f.arena); let t = 0, i = 0, giro = 0;
      for (; t < 300 && !PN.vinto; t += 1 / 60) {
        const b = PN.capo; if (!b) { H.yaw = 0; verso(-H.p.x, -1); __x.step(1 / 60); continue; } const m = bugs.find(q => q != b && Math.hypot(q.x - H.p.x, q.z - H.p.z) < 9) || b; mira({ x: m.x, y: m.y + m.h, z: m.z }); firing = true; const f = fuga(.35);
        if (f.x || f.z) verso(f.x, f.z); else if (b.sciolto > 0) { const dx = H.p.x - b.x, dz = H.p.z - b.z, d = Math.hypot(dx, dz) || 1, k = clamp((9 - d) / 3, -1, 1); verso(dx / d * k - dz / d * .4, dz / d * k + dx / d * .4); }
        else { giro -= 1 / 60; let q = esca[i]; if (giro < 0 && Math.hypot(H.p.x - q.x, H.p.z - q.z) < 3 && !PN.fuochi[FUOCHI.indexOf(q)] || Math.hypot(b.x - H.p.x, b.z - H.p.z) < 6) { i = (i + 1) % 3; giro = 3; q = esca[i]; } const dx = q.x * .8 - H.p.x, dz = q.z - H.p.z, d = Math.hypot(dx, dz); verso(d > 2.4 ? dx / d : 0, d > 2.4 ? dz / d : 0); }
        __x.step(1 / 60);
      }
      firing = false; verso(0, 0); return { vinto: PN.vinto, t: Math.round(t), cadute: stats.falls, hp: H.hp };
    });
    console.log('Guardiano:', JSON.stringify(r)); assert.ok(r.vinto, JSON.stringify(r)); assert.ok(r.t > 25 && r.cadute < 4, JSON.stringify(r));
  }),

  prova('nivalis: accanto a Varga si sceglie come finire, e i due finali sono diversi', async p => {
    await arriva(p); for (const [id, titolo] of [['casa', 'La rotta di casa'], ['primi', 'Xenogenesi']]) {
      await p.evaluate(() => { PN.fari = [1, 1, 1]; PN.aperto = PN.vinto = true; PN.finita = ''; stand(VARGA.x, VARGA.z + 2); run(.2); }); assert.equal(await p.evaluate(() => fermo), 'bivio'); await p.click('#' + id); assert.equal(await p.locator('#storia').isVisible(), true); await p.click('#avanti'); await p.click('#avanti');
      assert.equal(await p.locator('#vinto').innerText(), titolo); await p.click('#stay'); const r = await p.evaluate(() => { stand(VARGA.x, VARGA.z + 2); run(.5); return [fermo, PN.finita, mondo, varga.visible]; }); assert.deepEqual(r, ['', id, 2, true]);
    }
  }),

  prova('nivalis: il salvataggio conserva il pianeta, e una partita nuova riparte dalle caverne', async p => {
    await arriva(p, false); const r = await p.evaluate(() => {
      PN.fuochi[0] = PN.fuochi[1] = true; PN.campo = 1; PN.fari[0] = 1; stand(1, -80); run(.1); const s = JSON.parse(JSON.stringify(fotografa())); newGame(); const nuova = [mondo, grotta.visible, PN.fuochi.some(k => k), bugs.length]; ripristina(s); run(.1);
      const torna = [mondo, nivalis.visible, PN.fuochi[1], PN.fari[0], PN.campo, Math.round(H.p.z), bugs.length, bugs.every(b => SPECIE[b.kind] && b.z < 6)]; stand(0, -48); H.p.y = -3; const orlo = riparo(); delete s.nivalis; delete s.mondo; ripristina(s); return { nuova, torna, orlo, vecchio: [mondo, PN.fari[0]] };
    });
    assert.deepEqual(r, { nuova: [1, true, false, 7], torna: [2, true, true, 1, 1, -80, 7, true], orlo: [-3.1, -35], vecchio: [1, 0] });
  }),

  prova('nivalis: sul telefono barra del freddo, comandi e scelta finale stanno nello schermo', async p => {
    await arriva(p); for (const [width, height] of [[390, 780], [320, 568], [852, 393], [667, 375]]) {
      await p.setViewportSize({ width, height }); const r = await p.evaluate(() => {
        fermo = ''; $('bivio').hidden = true; document.body.classList.remove('racconto'); PN.freddo = .5; say('Il freddo sale: segui la luce fino al primo braciere.'); hud(); const box = s => document.querySelector(s).getBoundingClientRect(), l = ['#top .plate', '#btns', '#map', '#msg', '#stick', '#acts'], tocca = []; l.forEach((a, i) => l.slice(i + 1).forEach(b => { const m = box(a), n = box(b); if (m.left < n.right - 1 && n.left < m.right - 1 && m.top < n.bottom - 1 && n.top < m.bottom - 1) tocca.push(a + b); }));
        apriBivio(); const fuori = ['#tBivio', '#casa', '#primi'].filter(s => { const b = box(s); return b.top < 0 || b.bottom > innerHeight || b.left < 0 || b.right > innerWidth; }); return { tocca, fuori, freddo: !$('freddo').hidden };
      }); assert.deepEqual(r, { tocca: [], fuori: [], freddo: true }, `${width}x${height}`);
    }
  }, true)
];
