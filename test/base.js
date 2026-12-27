// Prove di base: visuali, comandi, ragni, colonia, epoche, telefono

const assert = require('node:assert/strict');

module.exports = prova => [

  prova('disegna le due visuali senza errori grafici', async p => {
    const giu = await p.evaluate(() => { run(.5); __x.draw(); return [R.getContext().getError(), R.info.programs.length]; });
    const su = await p.evaluate(() => { swap(); run(2); __x.draw(); return [R.getContext().getError(), view]; });
    assert.equal(giu[0], 0); assert.ok(giu[1] > 5); assert.deepEqual(su, [0, 'colony']);
  }),

  prova('la Covatrice genera tre piccoli dopo cinque secondi e ne tiene al massimo sei', async p => {
    const r = await p.evaluate(() => {
      only(b => b.kind == 'covatrice'); stand(-2, -37.5); H.hurt = 1e9; const b = bugs[0]; let t = 0, visto = 0, primo = 0, quanti = 0, max = 0;
      while (t < 17) { __x.step(1 / 60); t += 1 / 60; if (!visto && b.st == 'caccia') visto = t; const n = bugs.length - 1; max = Math.max(max, n); if (n && !primo) primo = t - visto; if (t < visto + 8) quanti = n; }
      return { primo, quanti, max, specie: bugs[1].kind, piuPiccolo: bugs[1].S < b.S / 2 };
    });
    assert.ok(Math.abs(r.primo - 5) < .15, `primo parto dopo ${r.primo} s`); assert.equal(r.quanti, 3); assert.equal(r.max, 6); assert.equal(r.specie, 'piccolo'); assert.ok(r.piuPiccolo);
  }),

  prova('il Corrosivo morendo lascia una pozza che brucia e poi si asciuga', async p => {
    const r = await p.evaluate(() => {
      only(b => b.kind == 'corrosivo' && b.z > -20); const b = bugs[0], viva = () => cave.pools.filter(q => q.m.visible); stand(0, -9); drop(b); run(1.6); const prima = viva().length;
      strike(b, 99, 0, -1); run(1.5); const q = viva()[0], pozze = viva().length; stand(q.x, q.z); H.hp = 6; H.hurt = 0; run(1); const dentro = H.hp; stand(0, 0); run(9); return { prima, pozze, dentro, dopo: viva().length };
    });
    assert.equal(r.prima, 0); assert.equal(r.pozze, 1); assert.ok(r.dentro < 6, 'la pozza deve ferire'); assert.equal(r.dopo, 0);
  }),

  prova('in superficie la pozza ferisce le truppe, che si spostano da sole', async p => {
    const r = await p.evaluate(() => { swap(); run(2); clearFoes(); run(1.5); const u = crew[0]; rise('corrosivo', u.x, u.z); foes[0].hp = .1; damage(foes[0], 1); const hp = u.hp; run(4); return { prima: hp, dopo: u.hp, fuori: !inPool(land, u.x, u.z, 0) }; });
    assert.ok(r.dopo < r.prima, 'ferito'); assert.ok(r.dopo > r.prima / 3, 'ma non resta a sciogliersi'); assert.ok(r.fuori);
  }),

  prova('chi cade dal soffitto affonda sulle zampe e poi si rialza', async p => {
    const r = await p.evaluate(() => {
      const v = V(0, 0, 0), alto = c => { c.m.updateMatrixWorld(true); return v.setFromMatrixPosition(c.m.B.corpo.matrixWorld).y - floorH(c.x, c.z); }, o = {};
      const segui = c => { let a = alto(c), va = 0, urto = 0, min = 99, caduta = 0, giu = false; for (let i = 0; i < 260; i++) { H.hurt = 1; __x.step(1 / 60); const b = alto(c), vb = b - a; if (c.air) caduta = Math.min(caduta, vb); if (giu) { min = Math.min(min, b); urto = Math.max(urto, Math.abs(vb - va)); } else if (!c.air) { giu = true; urto = Math.abs(vb - va); } a = b; va = vb; } return { urto: urto / -caduta, min: min / a, a }; };
      stand(0, -4); only(() => false); const b = hatch('straziatore', 0, floorH(0, -16) + 6, -16, 0, 'caduta'); Object.assign(b, { air: true, vy: -1, look: null }); replant(b); H.p.z = 30; o.ragno = segui(b);
      sala(0, -72, 1); Q.wait = 1e9; Object.assign(queen, { y: floorH(queen.x, queen.z) + 7, roll: 0 }); precipita(queen, true); replant(queen); o.matriarca = segui(queen); return o;
    });
    for (const k in r) { assert.ok(r[k].urto < .5, `${k}: il corpo perde ${(r[k].urto * 100).toFixed(0)}% della velocità in un fotogramma`); assert.ok(r[k].min < .82, `${k}: affonda solo fino al ${(r[k].min * 100).toFixed(0)}% dell'altezza`); }
  }),

  prova('i piedi non scivolano e nessun arto scatta', async p => {
    const r = await p.evaluate(() => {
      only(() => false); stand(0, -4); H.yaw = Math.PI; run(.5); const B = hero.B, v = V(0, 0, 0), prec = {}, punta = [V(0, 0, 0), V(0, 0, 0)], giu = [false, false]; let slip = 0, n = 0, scatto = 0, dove = '';
      const passo = () => {
        __x.step(1 / 60); hero.updateMatrixWorld(true);
        for (const k in B) { B[k].getWorldPosition(v).sub(hero.position); if (prec[k]) { const d = prec[k].distanceTo(v); if (d > scatto) { scatto = d; dove = k; } } prec[k] = v.clone(); }
        hero.A.q.feet.forEach((f, i) => { v.set(0, -.07, -.15).applyMatrix4(B['piede' + i].matrixWorld); if (f.on && giu[i] && H.ground) { slip += Math.hypot(v.x - punta[i].x, v.z - punta[i].z); n++; } giu[i] = f.on; punta[i].copy(v); });
      };
      const per = (s, f) => { f?.(); for (let i = 0; i < s * 60; i++) passo(); };
      per(1, () => keys.KeyW = true); for (let i = 0; i < 40; i++) { H.yaw += .05; passo(); } per(.5, () => keys.KeyW = false); per(.5, () => keys.KeyD = true); per(.5, () => { keys.KeyD = false; keys.KeyA = true; }); per(.5, () => { keys.KeyA = false; keys.KeyS = true; }); per(.4, () => keys.KeyS = false);
      per(1.2, jump); per(.4, () => keys.KeyW = true); per(1.2, jump); per(1, shoot); per(.5, () => keys.KeyW = false); return { slip: slip / n * 1000, scatto: scatto * 100, dove };
    });
    assert.ok(r.slip < 6, `scivolamento medio ${r.slip.toFixed(1)} mm`); assert.ok(r.scatto < 20, `${r.dove} si sposta di ${r.scatto.toFixed(0)} cm in un fotogramma`);
  }),

  prova('si attraversa il lago, si prende la reliquia e scatta l’agguato', async p => {
    const r = await p.evaluate(() => {
      only(b => b.st == 'agguato'); const passato = go([[-2, -18], [-2, -22.6, 1], [1.6, -26.4, 1], [-1.4, -30.2, 1], [1, -33.8, 1], [0, -38, 1]]), hp = H.hp;
      for (let t = 0; !H.relic && t < 6; t += 1 / 60) { H.yaw = Math.atan2(H.p.x, H.p.z + 47); keys.KeyW = true; if (H.ground && H.p.z < -44.3 && H.p.y < .9) jump(); __x.step(1 / 60); } keys.KeyW = false; run(3.5); return { passato, hp, reliquia: H.relic, ragni: bugs.map(b => b.st) };
    });
    assert.ok(r.passato); assert.equal(r.hp, 6); assert.ok(r.reliquia); assert.equal(r.ragni.length, 2); assert.ok(r.ragni.every(s => s != 'agguato'), r.ragni.join());
  }),

  prova('cadere nell’acido costa una cella e riporta sulla riva', async p => {
    const r = await p.evaluate(() => { only(() => false); stand(0, -19.5); H.yaw = 0; keys.KeyW = true; for (let i = 0; i < 120 && H.hp == 6; i++) __x.step(1 / 60); keys.KeyW = false; run(.8); return { hp: H.hp, z: H.p.z }; });
    assert.equal(r.hp, 5); assert.ok(r.z > -20.5);
  }),

  prova('la grande membrana non cede agli spari, solo al raggio orbitale nel pozzo', async p => {
    const r = await p.evaluate(() => { only(() => false); stand(0, -58); H.yaw = 0; H.pitch = .02; shoot(); run(1); const chiusa = H.open; H.relic = H.caldo = true; for (let i = 0; i < 4; i++) { shoot(); run(.3); } run(1.5); const colpita2 = H.open; colpisci(shaft.x, shaft.z); run(2.5); return { chiusa, colpita: colpita2, aperta: H.open }; });
    assert.deepEqual(r, { chiusa: 0, colpita: 0, aperta: 1 });
  }),

  prova('energia finita: si cade e si riparte dal pozzo', async p => {
    const r = await p.evaluate(() => { stand(0, -40); run(.2); H.hurt = 0; H.hp = 1; hurt(1); const giu = H.down > 0; run(2.2); return { giu, hp: H.hp, z: H.p.z, down: H.down }; });
    assert.deepEqual(r, { giu: true, hp: 6, z: 0, down: 0 });
  }),

  prova('tastiera: W corre, spazio salta e tenerlo premuto porta più in alto', async p => {
    await p.evaluate(() => { only(() => false); run(.5); }); await p.keyboard.down('w'); const corsa = await p.evaluate(() => { const z = H.p.z; run(1); return z - H.p.z; }); await p.keyboard.up('w'); await p.evaluate(() => run(1));
    const salto = async tieni => { await p.keyboard.down('Space'); if (!tieni) { await p.evaluate(() => run(.05)); await p.keyboard.up('Space'); } const h = await p.evaluate(() => { const y = H.p.y; let max = 0; for (let i = 0; i < 70; i++) { __x.step(1 / 60); max = Math.max(max, H.p.y - y); } return max; }); await p.keyboard.up('Space'); return h; };
    const alto = await salto(true), basso = await salto(false); assert.ok(corsa > 5, `corsa ${corsa}`); assert.ok(alto > 1.4 && alto > basso * 1.3, `alto ${alto}, basso ${basso}`);
  }),

  prova('sparo: il ragno muore e lascia energia', async p => {
    const r = await p.evaluate(() => {
      only(b => b.kind == 'straziatore' && b.z > -20); const b = bugs[0]; stand(0, -2); H.hurt = 1e9; run(.2); H.hp = 3; let t = 0;
      while (!b.dead && t < 8) { H.yaw = Math.atan2(cam.position.x - b.x, cam.position.z - b.z); H.pitch = Math.atan2(b.y + b.h - cam.position.y, Math.hypot(b.x - cam.position.x, b.z - cam.position.z)); shoot(); __x.step(1 / 60); t += 1 / 60; }
      const o = orbs.find(q => q.g.visible), c = corpses.includes(b); run(1); go([[o.g.position.x, o.g.position.z]], 4); run(1); return { morto: !!b.dead, c, hp: H.hp };
    });
    assert.deepEqual(r, { morto: true, c: true, hp: 4 });
  }),

  prova('mouse: riquadro, ordine, torretta e soldato', async p => {
    const at = (x, y, z) => p.evaluate(a => { __x.draw(); return scr(...a); }, [x, y, z]);
    await p.evaluate(() => { swap(); run(2); clearFoes(); C.ore = 1000; run(.1); }); await p.keyboard.press('Escape'); assert.equal(await p.evaluate(() => crew.filter(u => u.sel).length), 0);
    const a = await at(5, 0, -16), b = await at(19, 0, -4.5); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); await p.mouse.move(...b); await p.mouse.up(); assert.equal(await p.evaluate(() => crew.filter(u => u.sel).length), 6);
    await p.mouse.click(...await at(4, 0, -14), { button: 'right' }); const d = await p.evaluate(() => { run(4); return Math.max(...crew.map(u => Math.hypot(u.x - 4, u.z + 14))); }); assert.ok(d < 4, `il più lontano è a ${d.toFixed(1)} m`);
    await p.click('#bTu'); await p.mouse.click(...await at(12, 0, -14)); await p.click('#bTu'); await p.mouse.click(...await at(0, 0, 0)); const r = await p.evaluate(() => { run(.1); return { torrette: sites.filter(s => s.kind == 'turret').length, msg: $('msg').textContent, ore: Math.round(C.ore) }; });
    assert.equal(r.torrette, 2); assert.match(r.msg, /spazio/); assert.ok(r.ore < 1000 && r.ore > 890); await p.keyboard.press('Escape'); await p.click('#bSo'); assert.equal(await p.evaluate(() => crew.length), 7);
  }),

  prova('allarme nella grotta: il pulsante riporta in superficie', async p => {
    await p.evaluate(() => { run(.5); C.alarm = 4; hud(); }); assert.ok(await p.isVisible('#alarm')); await p.click('#def'); assert.equal(await p.evaluate(() => { run(2); hud(); return view; }), 'colony'); assert.ok(!await p.isVisible('#alarm'));
  }),

  prova('se la colonia cade si può riprovare', async p => {
    const caduta = await p.evaluate(() => { swap(); run(2); C.hp = .1; rise('straziatore', 6.5, 0); crew.forEach(u => { u.tx = u.x = -30; u.tz = u.z = 30; }); sites.forEach(s => s.cd = 1e9); run(6); return C.over; }); assert.ok(caduta); assert.ok(await p.isVisible('#over'));
    await p.click('#again'); const r = await p.evaluate(() => { run(1); return [C.over, C.hp, foes.length, crew.length >= 6]; }); assert.deepEqual(r, [false, 100, 0, true]);
  }),

  prova('la reliquia apre la seconda epoca e ogni via ha il suo effetto', async p => {
    const r = await p.evaluate(() => {
      swap(); run(2); clearFoes(); $('evo').click(); const chiuso = $('epoch').hidden && $('evo').classList.contains('chiusa') && /reliquia/.test($('msg').textContent); H.relic = true; evo(); $('evo').click(); const aperta = !$('epoch').hidden, hp = crew[0].hp, ond = swarm(8).length; document.querySelector('[data-k=militare]').click(); const o = { chiuso, aperta, era: C.era, corazza: crew[0].hp / hp, bastione: sites.some(s => s.kind == 'militare') };
      C.way = 'simbiosi'; o.meno = swarm(8).length / ond; const rate = () => { const a = C.ore; run(2); return C.ore - a; }; const base = rate(); place('scientifica', -14, -10, false); o.resa = rate() / base; return o;
    });
    assert.ok(r.chiuso && r.aperta && r.bastione); assert.equal(r.era, 2); assert.equal(r.corazza, 1.5); assert.ok(r.meno < .8 && r.meno > .7); assert.ok(Math.abs(r.resa - 1.5) < .05);
  }),

  prova('la telecamera non trema quando i fotogrammi sono irregolari', async p => {
    const cm = await p.evaluate(() => [0, 99].map(pace => { only(() => false); clearFoes(); resetRitmo(); stand(0, 7); H.v.set(0, 0, 0); H.yaw = 0; keys.KeyW = true; const passo = dt => { RT.pace = pace; RT.lungo = pace ? 1 : 0; RT.vuoto = 0; __x.step(dt); }; RT.lungo = pace ? 1 : 0; for (let i = 0; i < 60; i++) passo(1 / 60); const d = [], ms = [16, 33, 16, 16, 50, 16, 25]; for (let i = 0; i < 60; i++) { passo(ms[i % 7] / 1000); d.push(cam.position.z - H.p.z); } return [(Math.max(...d) - Math.min(...d)) * 100, Math.hypot(H.v.x, H.v.z)]; }));
    assert.ok(cm[0][0] < .5 && cm[1][0] < .5, `oscilla di ${cm} cm`); assert.ok(cm[1][1] > cm[0][1] + 2, 'le due andature sono diverse');
  }),

  prova('se il computer fatica la risoluzione scende, anche quando è lentissimo, e una pausa non conta', async p => {
    const r = await p.evaluate(() => {
      window.requestAnimationFrame = () => 0; draw = () => {}; __x.manual = false;   // il ciclo vero, con il tempo deciso dalla prova
      /* telefoni finti: quanto dura un fotogramma a una certa risoluzione */
      const gioca = (ms, secondi) => { let s = 0; while (s < secondi * 1000) { const d = ms(scale, s / 1000); frame(t0 += d); s += d; } return scale; }; let t0; const telefono = (da, ...tratti) => { scale = da; azzeraNitido(2); slow = 0; time = 10; t0 = last = 1e6; return tratti.map(([ms, s]) => gioca(ms, s)); };
      const conta = (...tratti) => { scale = 1.5; azzeraNitido(1.5); slow = 0; time = 10; let t = last = 1e6; for (const [ms, secondi] of tratti) for (let s = 0; s < secondi * 1000; s += ms) frame(t += ms); return scale; };
      return { sale: telefono(1.35, [() => 16.7, 60]), intoppo: telefono(1.35, [() => 45, 4], [() => 16.7, 60]), limite30: telefono(1.35, [() => 33.4, 60]), scheda: telefono(1.35, [s => Math.max(16.7, 38 * (s / 1.35) ** 2), 60]), massimo: 2, fluido: conta([16.7, 3]), fatica: telefono(1.5, [s => 15 + 45 * (s / 1.5) ** 2, 8])[0], lento: conta([200, 8]), lentissimo: conta([800, 8]), pausa: conta([16.7, 3], [60000, 1], [16.7, 3], [5000, 1], [16.7, 3]) };
    });
    assert.equal(r.fluido, 1.5); assert.equal(r.pausa, 1.5);
    assert.equal(r.sale[0], r.massimo, 'un telefono veloce arriva alla nitidezza piena'); assert.ok(r.intoppo[0] < 1.35 && r.intoppo[1] == r.massimo, `dopo un intoppo risale: ${r.intoppo}`); assert.equal(r.limite30[0], 1.35, 'bloccato a 30 immagini al secondo: abbassare non serve');
    assert.ok(r.scheda[0] > .8 && r.scheda[0] < 1.35, `scheda lenta: ${r.scheda}`); assert.ok(r.fatica <= 1, `fatica: ${r.fatica}`); assert.ok(r.lento <= .5, `lento: ${r.lento}`); assert.ok(r.lentissimo <= .5, `lentissimo: ${r.lentissimo}`);
  }),

  prova('un ragno nuovo si aggiunge con un solo blocco in specie.js', async p => {
    const r = await p.evaluate(() => {
      only(() => false); SPECIE.prova = { nome: 'Prova', vita: 2, velocita: 3, vista: 10, danno: 1, morso: 1, scala: .8, premio: 1, balzo: true, pozza: { raggio: 3, durata: 4 }, figli: { specie: 'piccolo', dopo: 2, quanti: 2, massimo: 2 }, forma: { zampe: 6, armi: 'falci', testa: 'ragno', addome: 'uova', spessore: 1 }, colori: { pelle: 0x334455, piastra: 0x112233, osso: 0xccccaa, luce: 0x33aaff, bordo: 0x2255aa, crepe: 0x0a2a55 } };
      stand(0, -4); H.hurt = 1e9; const b = hatch('prova', 0, floorH(0, -11), -11, Math.PI, 'terra'); run(3.5); const figli = bugs.length - 1; __x.draw(); strike(b, 9, 0, -1); run(2); return { figli, pozza: +cave.pools.find(q => q.m.visible).r, errore: R.getContext().getError() };
    });
    assert.deepEqual(r, { figli: 2, pozza: 3, errore: 0 });
  }),

  prova('le ondate crescono, mescolano le specie e restano sotto il tetto', async p => {
    const r = await p.evaluate(() => {
      const n = [1, 2, 3, 6, 9, 12].map(n => swarm(n)), specie = new Set(n.flat()); swap(); run(2); C.hp = 1e9; crew.forEach(u => u.hp = 1e9); sites.forEach(s => s.cd = 1e9); crew.forEach(u => u.cd = 1e9); let max = 0; for (let i = 0; i < 6; i++) { wave(swarm(12)); run(5, 1 / 30); max = Math.max(max, foes.length); } return { lun: n.map(l => l.length), specie: [...specie].sort(), max };
    });
    assert.deepEqual(r.specie, ['colosso', 'corrosivo', 'covatrice', 'straziatore']); assert.ok(r.lun.every((v, i, a) => !i || v > a[i - 1]), r.lun.join()); assert.ok(r.max <= 47, `${r.max} nemici insieme`);
  }),

  prova('telefono: leva, salto, sparo, tocco sul terreno, niente tagliato', async p => {
    const cdp = await p.context().newCDPSession(p), dito = (type, ...pt) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt.map(([x, y]) => ({ x, y })) }), centro = async s => { const b = await p.locator(s).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    await p.evaluate(() => { only(() => false); run(.5); }); const [x, y] = await centro('#stick'); await dito('touchStart', [x, y]); await dito('touchMove', [x, y - 50]); const corsa = await p.evaluate(() => { const z = H.p.z; run(1); return z - H.p.z; }); await dito('touchEnd'); assert.ok(corsa > 4, `corsa ${corsa}`);
    await dito('touchStart', await centro('#jump')); assert.ok(await p.evaluate(() => { run(.2); return H.p.y > .5; })); await dito('touchEnd'); await p.evaluate(() => run(1)); await dito('touchStart', await centro('#fire')); assert.ok(await p.evaluate(() => { run(.3); return bolts.some(b => b.o.visible); })); await dito('touchEnd');
    const fuori = () => p.evaluate(() => [...document.querySelectorAll('#hud button, #hud .plate, #msg')].filter(e => e.offsetParent).filter(e => { const b = e.getBoundingClientRect(); return !e.closest('#lista') && (b.left < 0 || b.right > innerWidth + .5) || b.bottom > innerHeight + .5 || e.tagName == 'BUTTON' && b.height < 43.5; }).map(e => e.id || e.textContent));
    assert.deepEqual(await fuori(), []); await p.evaluate(() => { swap(); run(2); clearFoes(); run(.1); hud(); }); assert.deepEqual(await fuori(), []);
    const [tx, ty] = await p.evaluate(() => { __x.draw(); return scr(2, 0, -11); }); await dito('touchStart', [tx, ty]); await dito('touchEnd'); const d = await p.evaluate(() => { run(5); return Math.max(...crew.map(u => Math.hypot(u.x - 2, u.z + 11))); }); assert.ok(d < 5, `il più lontano è a ${d.toFixed(1)} m`);
  }, true)
];
