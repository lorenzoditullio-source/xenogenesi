// Prove di Nivalis, il secondo pianeta: portale, freddo, crepaccio, fari, ragni del ghiaccio, Guardiano, finale

const assert = require('node:assert/strict');
/* porta la partita su Nivalis senza passare dal portale; vuoto: senza ragni */
const arriva = (p, vuoto = true) => p.evaluate(v => { clearFoes(); H.relic = H.rampino = H.caldo = H.corrente = true; H.open = gate = 1; Q.won = true; PN.visto = true; cambiaMondo(2); if (!v) for (const a of ABITANTI) abita(...a); entra(); run(.2); }, vuoto);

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

  prova('nivalis: davanti al muro di ghiaccio si capisce che cosa fare, e sul muro si vede quanti fari sono accesi', async p => {
    await arriva(p); const r = await p.evaluate(() => {
      PN.fuochi[0] = PN.fuochi[2] = true; const l = [], posto = (x, z) => { only(() => false); stand(x, z); H.hurt = 1e9; PN.freddo = 0; H.yaw = 0; };
      for (let n = 0; n < 4; n++) {
        let mentre = ''; if (n) { const f = FARI[n - 1]; posto(f.x - Math.sign(f.x) * 2.2, f.z); run(1); hud(); mentre = $('meta').textContent; run(1.8); }
        posto(1, -90); run(22); hud(); const striscia = [$('meta').hidden, $('meta').textContent]; posto(1, -119); run(.3); hud(); const detto = $('msg').hidden ? '' : $('msg').textContent; run(9); const zitto = $('msg').hidden; l.push({ mentre, striscia, detto, zitto, sigilli: SIGILLI.map(s => s.o.material.emissiveIntensity > 1) });
      }
      return l;
    });
    const resta = 'Resta nel cerchio finché il faro non si accende', perche = 'Il muro cade quando i tre fari sono accesi. ', a = (n, ...sigilli) => ({ mentre: n ? resta : '', striscia: [false, `Accendi i tre fari e il muro cadrà (${n} su 3)`], detto: `${perche}${['Mancano tutti e tre', 'Ne mancano due', 'Ne manca uno'][n]}: segui la freccia.`, zitto: true, sigilli });
    assert.deepEqual(r, [a(0, false, false, false), a(1, true, false, false), a(2, true, true, false), { mentre: resta, striscia: [false, 'Oltre il muro di ghiaccio, raggiungi la cittadella'], detto: '', zitto: true, sigilli: [true, true, true] }]);
  }),

  prova('nivalis: la freccia porta alla prossima tappa e dice quanti metri mancano', async p => {
    await arriva(p); const r = await p.evaluate(() => {
      const l = [], guarda = (nome, x, z, dove) => {
        only(b => b == PN.capo); stand(x, z); H.hurt = 1e9; const o = { nome }, e = $('segno'), vista = giro => { H.yaw = dove ? Math.atan2(H.p.x - dove.x, H.p.z - dove.z) + giro : giro; H.pitch = 0; run(.4); stand(x, z); __x.step(0); hud(); segnala(); };
        vista(0); o.freccia = !e.hidden; if (dove && !e.hidden) { const [a, b] = (([, a, b]) => [+a, +b])(e.style.transform.match(/translate\(([-\d.]+)px, ?([-\d.]+)px\)/)), [u] = scr(dove.x, NIV.terra(dove.x, dove.z) + 2.4, dove.z); o.sopra = Math.abs(a - u) < 25 && !e.classList.contains('lato'); o.metri = $('metri').textContent == (dove.dice || `${Math.round(Math.hypot(dove.x - x, dove.z - z))} m`); vista(2.6); o.destra = e.matches('.lato.destra'); vista(-2.6); o.sinistra = e.matches('.lato:not(.destra)'); } l.push(o);
      };
      guarda('braciere', 0, 1, FUOCHI[0]); PN.fuochi[0] = true; guarda('crepaccio', 0, -30, FUOCHI[2]); PN.fuochi[2] = true; guarda('primo faro', 0, -64, FARI[0]); guarda('arrivata', -6.8, -76); PN.fari[0] = 1; guarda('secondo', -6, -78, FARI[1]); PN.fari[1] = 1; guarda('terzo', 6, -98, FARI[2]); PN.fari[2] = 1; PN.aperto = true; run(3); guarda('cittadella', 0, -118, { x: 0, z: -134 });
      stand(0, -134); run(.2); const b = PN.capo; b.salto = 1e9; b.sciolto = 0; guarda('guardiano', 4, -147, { ...FUOCHI[6], dice: 'Attiralo qui' }); b.sciolto = 5; b.st = 'stordito'; b.t = -9; guarda('sciolto', 4, -147); b.hp = 0; caduto(); only(() => false); guarda('varga', 0, -150, VARGA); PN.finita = 'casa'; guarda('finita', 0, -150);
      PN.finita = ''; setView('colony'); run(.1); hud(); segnala(); l.push({ nome: 'colonia', freccia: !$('segno').hidden }); return l;
    });
    const si = nome => ({ nome, freccia: true, sopra: true, metri: true, destra: true, sinistra: true }), no = nome => ({ nome, freccia: false });
    assert.deepEqual(r, [si('braciere'), si('crepaccio'), si('primo faro'), no('arrivata'), si('secondo'), si('terzo'), si('cittadella'), si('guardiano'), no('sciolto'), si('varga'), no('finita'), no('colonia')]);
  }),

  prova('nivalis: chi segue soltanto la freccia accende i tre fari e passa il muro', async p => {
    await arriva(p, false); const r = await p.evaluate(() => {
      only(() => false); PN.fuochi[0] = PN.fuochi[2] = true; stand(3, -60.5); H.yaw = 2; H.hp = massimo(); let t = 0; const e = $('segno');
      /* non sa niente del pianeta: guarda dov'è la freccia sullo schermo, gira da quella parte e cammina. Quando sparisce sta ferma */
      for (; t < 150 && H.p.z > -127; t += 1 / 60) {
        H.hurt = 1e9; PN.freddo = 0; if (Math.round(t * 60) % 4 == 0) { segnala(); const x = +(e.style.transform.match(/translate\(([-\d.]+)px/)?.[1] || 0), k = clamp((innerWidth / 2 - x) / (innerWidth / 2), -1, 1); if (e.hidden) keys.KeyW = false; else { H.yaw += k * .12; keys.KeyW = Math.abs(k) < .3; } } __x.step(1 / 60);
      }
      keys.KeyW = false; return { t: Math.round(t), fari: [...PN.fari], z: H.p.z < NIV.MURO - 2 };
    });
    assert.deepEqual([r.fari, r.z], [[1, 1, 1], true], JSON.stringify(r)); assert.ok(r.t < 75, `${r.t} secondi`);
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

  prova('nivalis: chi cade vicino alla vittoria ritrova il Guardiano quasi battuto', async p => {
    await arriva(p); const r = await p.evaluate(() => { PN.aperto = true; PN.muro = 0; posa(0, -140); svegliaGuardiano(); const dopo = hp => { PN.capo.hp = hp; NIV.rinasci(); posa(0, -140); svegliaGuardiano(); return Math.round(PN.capo.hp); }; return [dopo(8), dopo(60), dopo(200)].map((h, i) => h - [8, 60, 200][i]); });
    for (const k of r) assert.ok(k >= 0 && k <= 44, 'riprende al massimo un sesto della vita: ' + r);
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
      await p.evaluate(() => { PN.fari = [1, 1, 1]; PN.aperto = PN.vinto = true; PN.finita = ''; stand(VARGA.x, VARGA.z + 2); run(.2); }); assert.equal(await p.evaluate(() => fermo), 'bivio'); await p.click('#' + id); assert.equal(await p.locator('#storia').isVisible(), true); await p.click('#avanti'); await p.click('#avanti'); await p.click('#saltaTitoli');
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
  }, true),

  prova('nivalis: sul telefono la freccia non copre i comandi, e la storia dell’arrivo sta nello schermo', async p => {
    await arriva(p); for (const [width, height] of [[852, 393], [932, 430], [667, 375], [568, 320], [390, 780], [320, 568]]) {
      await p.setViewportSize({ width, height }); const r = await p.evaluate(() => {
        resize(); const no = new Set(), box = s => document.querySelector(s).getBoundingClientRect(), COMANDI = ['#top .plate', '#btns', '#map', '#stick', '#hook', '#schiva', '#jump', '#fire', '#meta']; PN.fuochi[0] = PN.fuochi[2] = true; PN.fari = [0, 0, 0]; let viste = 0;
        for (const [x, z] of [[0, -62], [2, -84], [-6, -92], [1, -120]]) for (let g = 0; g < 16; g++) for (const pitch of [-.5, 0, .35]) {
          only(() => false); H.hurt = 1e9; PN.freddo = 0; sayT = 0; stand(x, z); H.yaw = g * Math.PI / 8; H.pitch = pitch; H.gancio = null; run(.12); sayT = 0; $('msg').hidden = true; hud(); segnala(); const e = $('segno'); if (e.hidden) { no.add('nascosta'); continue; } viste++;
          for (const q of [e.firstElementChild, $('metri')]) { const b = q.getBoundingClientRect(); if (b.left < 0 || b.right > innerWidth || b.top < 0 || b.bottom > innerHeight) no.add(`fuori ${x},${z}`); for (const s of COMANDI) { const c = box(s); if (c.width && b.left < c.right - 1 && b.right > c.left + 1 && b.top < c.bottom - 1 && b.bottom > c.top + 1) no.add(`${s} con ${q.id || 'freccia'}`); } }
        }
        for (const l of [ARRIVO, FINI.casa.pagine, FINI.primi.pagine]) { apriStoria(l, () => setView('cave')); for (let i = 0; i < l.length; i++) { for (const e of document.querySelectorAll('#storia h2, #storia p, #storia button')) if (e.offsetParent) { const b = e.getBoundingClientRect(); if (b.left < 0 || b.top < 0 || b.right > innerWidth + .5 || b.bottom > innerHeight + .5) no.add(`${l[i].titolo}: ${e.id || e.tagName}`); } $('avanti').click(); } }
        return [viste > 150, ...no];
      }); assert.deepEqual(r, [true], `${width}×${height}`);
    }
  }, true)
];
