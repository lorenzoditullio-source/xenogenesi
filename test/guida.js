// Prove della guida delle caverne: un passo alla volta, che si compie facendolo

const assert = require('node:assert/strict'), { dita, centro } = require('./aiuti.js');

/* comincia la partita di chi non ha mai giocato: restano solo i ragni chiesti, e nessun attacco alla colonia */
const novizio = (p, chi = 'b => b.z > -12') => p.evaluate(chi => { chiudiStoria(); only(eval(chi)); clearFoes(); run(.2); hud(); }, chi);
/* che cosa si vede sullo schermo */
const vedi = p => p.evaluate(() => { hud(); const si = i => $(i).getClientRects().length > 0; return { testo: si('lezione') ? $('lezione').innerText.replace(/\s+/g, ' ').trim() : '', indica: [...document.querySelectorAll('.indica')].filter(e => e.getClientRects().length).map(e => e.id).join(), altro: [si('msg'), si('meta')], mappa: si('map'), tasti: si('keys'), mano: si('mano') }; });
const passa = (p, s) => p.evaluate(s => run(s), s), riapri = async p => { await p.reload(); await p.waitForFunction(() => window.__x && document.getElementById('load').hidden, null, { timeout: 45000 }); await p.evaluate(() => { window.run = (s, dt = 1 / 60) => { for (let i = 0; i < s / dt; i++) __x.step(dt); }; }); };
/* dov'è il segno e dove dovrebbe stare, in punti dello schermo */
const segno = p => p.evaluate(() => { run(.05); draw(); const e = $('segno'), r = e.getBoundingClientRect(), q = LEZIONI[GU.passo].qui?.(), v = q && V(q.x, q.y, q.z).project(cam); return { vede: !e.hidden, x: r.left + r.width / 2, y: r.bottom, attesa: v && [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight], punto: q && [q.x, q.y, q.z], lato: e.classList.contains('lato'), W: innerWidth, H: innerHeight }; });

module.exports = prova => [

  prova('guida: sul telefono si impara un passo alla volta, e ogni passo si compie facendolo', async p => {
    await novizio(p); const d = await dita(p), aspetta = () => p.evaluate(async () => { for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame); });
    let v = await vedi(p); assert.match(v.testo, /^1 di 6\. Trascina il dito .*Chiudi$/); assert.deepEqual(v.altro, [false, false], 'un altro messaggio copre la prima lezione'); assert.ok(v.mano, 'non si vede dove trascinare'); assert.ok(!v.mappa, 'la mappa arriva quando serve'); await passa(p, 6); assert.match((await vedi(p)).testo, /^1 di 6/, 'va avanti da sola');
    await d.giu(0, 200, 380); await d.sposta(0, 250, 380); await aspetta(); assert.ok(!(await vedi(p)).mano, 'il suggerimento resta sotto il dito'); await d.sposta(0, 345, 380); await aspetta(); await d.alza(0); await passa(p, 1.2);
    v = await vedi(p); assert.match(v.testo, /^2 di 6\. .*leva/); assert.equal(v.indica, 'stick'); assert.ok(!v.mano); const [lx, ly] = await centro(p, '#stick'); await d.giu(0, lx, ly); await d.sposta(0, lx, ly - 45); await aspetta(); await passa(p, .8); await d.alza(0); await passa(p, 1.2);
    v = await vedi(p); assert.match(v.testo, /^3 di 6\. Un ragno.* Spara/); assert.equal(v.indica, 'fire'); const [fx, fy] = await centro(p, '#fire'); await d.giu(1, fx, fy); await p.evaluate(() => { for (let t = 0; t < 6 && bugs.length; t += 1 / 60) { mira({ x: bugs[0].x, y: bugs[0].y + bugs[0].h, z: bugs[0].z }); run(1 / 60); } }); await d.alza(1); await passa(p, .3);
    v = await vedi(p); assert.match(v.testo, /luce azzurra.*energia/, 'non dice che cosa lascia un ragno'); assert.equal(v.indica, ''); await passa(p, 4);
    v = await vedi(p); assert.match(v.testo, /^4 di 6\. .*acido.* Salta .*colonna/); assert.equal(v.indica, 'jump'); assert.ok(await p.evaluate(() => { stand(0, -18); H.hp = 6; return go([[-2, -22.6, 1], [1.6, -26.4, 1], [-1.4, -30.2, 1], [1, -33.8, 1], [0, -38, 1]]); }), 'non attraversa il lago'); await passa(p, 1.2);
    v = await vedi(p); assert.match(v.testo, /^5 di 6\. .*cristallo azzurro sulla mappa/); assert.equal(v.indica, 'map'); assert.ok(v.mappa); await p.evaluate(() => { stand(0, -43); H.yaw = 0; run(.1); draw(); }); v = await vedi(p); assert.match(v.testo, /^5 di 6\. Salta sull’altare/, 'davanti all’altare non dice come prenderla'); assert.equal(v.indica, 'jump'); assert.ok(!await p.evaluate(() => $('segno').hidden), 'non indica la reliquia');
    assert.ok(await p.evaluate(() => { stick.y = -1; for (let t = 0; t < 3 && !H.relic; t += 1 / 60) { if (H.p.z < -44.3 && H.ground) jump(); run(1 / 60); } stick.y = 0; hud(); return H.relic; }), 'con un salto non la prende'); v = await vedi(p); assert.equal(v.testo, '', 'copre il messaggio della reliquia'); assert.ok(v.altro[0]); await passa(p, 7.5);
    v = await vedi(p); assert.match(v.testo, /^6 di 6\. .*reliquia è spenta.*colonia/); assert.equal(v.indica, 'swap'); await p.tap('#swap'); await passa(p, 2);
    v = await vedi(p); assert.equal(v.testo, ''); assert.ok(v.altro[1], 'non dice di accendere la reliquia'); assert.ok(await p.evaluate(() => $('evo').classList.contains('viva'))); await p.tap('#evo'); await p.tap('#ways button:nth-child(1)'); await passa(p, 1); v = await vedi(p); assert.equal(v.indica, 'bTu', 'accesa la reliquia vale la guida della colonia'); assert.match(await p.innerText('#guida'), /1 di 3/); await p.tap('#swap'); await passa(p, 9); v = await vedi(p); assert.equal(v.testo, ''); assert.equal(v.indica, ''); assert.deepEqual(v.altro, [false, true], 'finita la guida torna l’obiettivo');
  }, true, true),

  prova('guida: con mouse e tastiera dice i tasti giusti, e l’elenco dei comandi torna alla fine', async p => {
    await novizio(p); const passo = i => p.evaluate(i => { H.relic = i > 4; stand(0, i == 3 ? -18 : 0); run(.05); resetGuida(i); hud(); return $('cosaFare').textContent; }, i), testi = []; for (let i = 0; i < 6; i++) testi.push(await passo(i));
    [/Clicca .*mouse/, /W, A, S/, /ragno.*tasto sinistro/, /acido.*spazio/, /mappa/, /premi V.*colonia/].forEach((r, i) => assert.match(testi[i], r)); assert.ok(!testi.some(t => /dito|leva|Spara|Salta/.test(t)), 'parla dei comandi del telefono');
    await passo(0); let v = await vedi(p); assert.ok(!v.tasti, 'l’elenco dei comandi copre la lezione'); assert.ok(!v.mano); assert.match(v.testo, /Chiudi ?G$/); await p.keyboard.press('g'); v = await vedi(p); assert.equal(v.testo, ''); assert.ok(v.tasti && v.mappa); assert.match(await p.innerText('#msg'), /menu di pausa/);
  }, false, true),

  prova('guida: il primo ragno lascia il tempo di leggere, ma se lo colpisci si difende', async p => {
    await novizio(p, "b => b.kind == 'straziatore' && b.z > -12"); const r = await p.evaluate(() => {
      const b = bugs[0], o = {}, prova = (x, z, s) => { b.st = 'terra'; b.x = b.hx; b.z = b.hz; b.act = ''; stand(x, z); let t = 0; while (t < s && b.st == 'terra') { b.x = b.hx; b.z = b.hz; H.hp = 6; H.hurt = 1; run(1 / 60); t += 1 / 60; } return b.st; };
      o.lontano = prova(0, -3.2, 4); o.vicino = prova(-2, -7, 1); b.st = 'terra'; stand(0, 0); strike(b, 1, 0, -1); o.colpito = b.st; o.vita = b.hp < b.s.vita; finisciGuida(); o.dopo = prova(0, -3.2, 1); resetGuida(2); H.relic = true; o.esperta = prova(0, -3.2, 1); return o;
    });
    assert.deepEqual(r, { lontano: 'terra', vicino: 'caccia', colpito: 'caccia', vita: true, dopo: 'caccia', esperta: 'caccia' });
  }, false, true),

  prova('guida: chi sta imparando non soccombe prima della reliquia, dopo sì', async p => {
    await novizio(p, '() => false'); const r = await p.evaluate(() => { const o = [], colpo = hp => { Object.assign(H, { hp, hurt: 0, down: 0 }); hurt(2); o.push([H.hp, H.down > 0]); }; colpo(6); colpo(1.5); colpo(.5); H.relic = true; colpo(1); H.relic = false; finisciGuida(); colpo(1); return o; });
    assert.deepEqual(r, [[4, false], [1, false], [.5, false], [0, true], [0, true]]);
  }, false, true),

  prova('guida: il segno sta sul ragno e sulla colonna giusta, e se è alle spalle dice da che parte girarsi', async p => {
    await novizio(p, "b => b.kind == 'straziatore' && b.z > -12"); await p.evaluate(() => { stand(0, 0); H.yaw = H.pitch = 0; resetGuida(2); });
    let s = await segno(p); assert.ok(s.vede && !s.lato); assert.ok(Math.abs(s.x - s.attesa[0]) < 2 && Math.abs(s.y - s.attesa[1]) < 2, `segno ${[s.x, s.y].map(Math.round)}, ragno ${s.attesa.map(Math.round)}`); assert.ok(await p.evaluate(q => Math.hypot(q[0] - bugs[0].x, q[2] - bugs[0].z) < .1 && q[1] > bugs[0].y + bugs[0].h, s.punto));
    for (const [yaw, dove] of [[2.2, 1], [-2.2, -1]]) { await p.evaluate(y => { H.yaw = y; }, yaw); s = await segno(p); assert.ok(s.vede && s.lato); assert.ok((s.x - s.W / 2) * dove > s.W * .1, `girata di ${yaw}: il segno è a ${Math.round(s.x)} su ${s.W}`); assert.ok(s.x > 20 && s.x < s.W - 20 && s.y > 20 && s.y < s.H - 20); }
    const giro = await p.evaluate(() => { only(() => false); H.yaw = 0; resetGuida(3); const l = []; for (const [x, z] of [[0, -18], ...plats.slice(0, 4).map(q => [q.x, q.z])]) { stand(x, z); run(.1); const q = LEZIONI[3].qui(), a = approdo.position; l.push([Math.round(q.x * 10) / 10, Math.round(q.z * 10) / 10]); if (!approdo.visible || Math.hypot(a.x - q.x, a.z - q.z) > .01 || Math.abs(a.y - standH(q.x, q.z, 9)) > .12) l.push('anello fuori posto'); } return { l, attese: [...plats.slice(0, 4).map(q => [q.x, q.z])], passo: GU.passo }; });
    assert.deepEqual(giro.l.slice(0, 4), giro.attese); assert.ok(giro.l[4][1] < -36, 'dopo l’ultima colonna viene la riva'); assert.equal(giro.passo, 3); await p.evaluate(() => { stand(0, -38); run(1.5); draw(); }); assert.ok(await p.evaluate(() => $('segno').hidden && !approdo.visible && GU.passo == 4), 'attraversato il lago il segno resta');
  }, false, true),

  prova('guida: mentre salti il segno resta dove devi atterrare, e chi lo segue attraversa il lago', async p => {
    await novizio(p, '() => false'); const r = await p.evaluate(() => {
      const o = {}, q = plats[0], dove = () => { const c = prossimaColonna(); return [c.x, c.z]; }; clearFoes(); resetGuida(3); stand(0, -18.5); run(.1); o.riva = dove();
      H.p.set(q.x, q.top + 1.2, q.z); H.v.set(0, 2, 0); H.ground = false; o.inVolo = dove(); run(1); o.atterrata = H.ground && Math.abs(H.p.y - q.top) < .1; o.poi = dove(); o.colonne = plats.slice(0, 2).map(q => [q.x, q.z]);
      /* chi tiene la leva verso l'anello e salta sul bordo: rallenta quando è sopra l'arrivo, come fa una persona */
      stand(0, -17); H.hp = 6; let t = 0; for (; t < 25 && GU.passo == 3 && !(GU.fatta > 0); t += 1 / 60) { const m = prossimaColonna(), d = Math.hypot(H.p.x - m.x, H.p.z - m.z), az = H.p.z + H.v.z * .06; H.yaw = Math.atan2(H.p.x - m.x, H.p.z - m.z); keys.KeyW = d > .9 || H.ground; if (H.ground && pool(az) > 0 && standH(H.p.x + H.v.x * .06, az, H.p.y) < H.p.y - .12) jump(); __x.step(1 / 60); } keys.KeyW = false;
      o.tempo = t; o.energia = H.hp; o.passato = GU.passo > 3 || GU.fatta > 0; return o;
    });
    assert.deepEqual(r.riva, r.colonne[0]); assert.deepEqual(r.inVolo, r.colonne[0], 'in volo sopra la colonna indica già quella dopo'); assert.ok(r.atterrata); assert.deepEqual(r.poi, r.colonne[1]); assert.ok(r.passato && r.energia == 6 && r.tempo < 15, `chi segue l’anello non passa indenne: ${JSON.stringify(r)}`);
  }, false, true),

  prova('guida: chi corre avanti non viene trattenuto', async p => {
    await novizio(p, '() => false'); assert.equal(await p.evaluate(() => { H.yaw = 1; run(.1); keys.KeyW = true; H.yaw = 0; run(1); keys.KeyW = false; run(1.2); return GU.passo; }), 2);
    const r = await p.evaluate(() => { stand(0, -38); run(1.5); hud(); const uno = GU.passo; H.relic = true; run(1.5); hud(); const due = GU.passo; H.caldo = true; STANZE[0].aperta = 1; run(1.5); hud(); return [uno, due, GU.passo, $('lezione').hidden, document.querySelectorAll('.indica').length]; }); assert.deepEqual(r, [4, 5, 6, true, 0], 'chi brucia una membrana sta già andando avanti');
  }, false, true),

  prova('guida: si chiude, resta chiusa riaprendo il gioco e si ripete dal menu di pausa', async p => {
    await novizio(p); await p.evaluate(() => { resetGuida(3); stand(0, -15); salva(); }); await riapri(p); await p.click('#riprendi'); await passa(p, .2); assert.match((await vedi(p)).testo, /^4 di 6/, 'non riprende da dove era');
    await p.click('#basta'); assert.equal((await vedi(p)).testo, ''); await p.evaluate(() => salva()); await riapri(p); await p.click('#riprendi'); await passa(p, 9); assert.equal((await vedi(p)).testo, '', 'chiusa, poi ritorna');
    await p.evaluate(() => say('Un messaggio che era già lì.', 6)); await p.click('#pausa'); await p.click('#ripeti'); await passa(p, .2); let v = await vedi(p); assert.match(v.testo, /^1 di 6/, 'la guida chiesta dal menu non compare subito'); assert.ok(!await p.isVisible('#menu'));
    await p.evaluate(() => { swap(); run(2); passo = PASSI.length; hud(); }); assert.ok(!await p.isVisible('#guida')); await p.click('#pausa'); await p.click('#ripeti'); assert.match(await p.innerText('#guida'), /1 di 3/, 'nella colonia si ripete quella della colonia');
  }, false, true),

  prova('guida: le partite salvate prima che esistesse non la vedono comparire', async p => {
    await novizio(p); await p.evaluate(() => { stats.t = 400; const s = fotografa(); delete s.guida; conserva(CHIAVE, s); window.salva = () => {}; }); await p.evaluate(() => { const s = JSON.parse(localStorage.getItem(CHIAVE)); addEventListener('pagehide', () => localStorage.setItem(CHIAVE, JSON.stringify(s))); });
    await riapri(p); await p.click('#riprendi'); await passa(p, 7); const v = await vedi(p); assert.equal(v.testo, ''); assert.ok(v.mappa && v.tasti);
    await p.evaluate(() => { newGame(); run(.2); }); assert.match((await vedi(p)).testo, /^1 di 6/, 'chi ricomincia da capo non la trova');
  }, false, true),

  prova('guida: ripetuta più avanti nel gioco salta ciò che lì non serve', async p => {
    await novizio(p, '() => false'); const r = await p.evaluate(() => {
      const testo = () => { hud(); return $('lezione').hidden ? '' : $('cosaFare').textContent; }, o = {}; H.relic = true; H.open = 1; stand(0, -10); resetGuida(0); run(.1); o.uno = testo(); H.yaw = 1; run(.1); H.yaw = 0; run(1.2); o.due = testo(); keys.KeyW = true; run(.7); keys.KeyW = false; run(1.2); o.tre = testo(); firing = true; run(.6); firing = false; run(1.2); o.quattro = testo(); jump(); run(1.6); o.fine = testo(); o.passo = GU.passo;
      Q.won = true; cambiaMondo(2); stand(0, -2); PN.freddo = 0; resetGuida(3); run(.1); o.nivalis = testo(); jump(); run(1.6); o.poi = testo(); return o;
    });
    assert.match(r.uno, /mouse/); assert.match(r.due, /W, A, S/); assert.match(r.tre, /tasto sinistro/); assert.ok(!/ragno/.test(r.tre), 'indica un ragno che non c’è'); assert.match(r.quattro, /spazio/); assert.ok(!/acido|colonna/.test(r.quattro), 'parla di un lago che è altrove'); assert.equal(r.fine, ''); assert.equal(r.passo, 6); assert.match(r.nivalis, /spazio/); assert.ok(!/acido/.test(r.nivalis)); assert.equal(r.poi, '');
  }, false, true),

  prova('guida: chi l’ha già finita non la ritrova in una partita nuova', async p => {
    const nuova = async () => { await p.evaluate(() => { newGame(); clearFoes(); run(.2); }); return vedi(p); }; await novizio(p); await p.evaluate(() => { resetGuida(2); hud(); }); assert.match((await nuova()).testo, /^1 di 6/, 'interrotta a metà, riparte');
    await p.click('#basta'); const v = await nuova(); assert.equal(v.testo, ''); assert.ok(v.mappa && v.tasti); assert.match(await p.innerText('#msg'), /acido.*reliquia/, 'manca il primo obiettivo');
  }, false, true),

  prova('guida: in una caverna laterale aspetta fuori, e dopo la vittoria non promette lezioni che non ci sono', async p => {
    await novizio(p, '() => false'); const foresta = await p.evaluate(() => { stand(22, -5); run(.1); resetGuida(3); jump(); run(1.2); return !!H.q; }); assert.ok(foresta); let v = await vedi(p); assert.equal(v.testo, '', 'parla del lago dentro la foresta'); assert.deepEqual(v.altro, [false, true]); assert.ok(await p.evaluate(() => { draw(); return $('segno').hidden; }));
    await p.evaluate(() => { stand(0, -12); run(.1); }); v = await vedi(p); assert.match(v.testo, /^4 di 6\. L’acido/, 'tornata nella grotta non riprende dal lago');
    await p.evaluate(() => { finisciGuida(); Q.won = true; swap(); run(2); }); await p.click('#pausa'); assert.ok(!await p.isVisible('#ripeti'), 'la colonia non ha più una guida da ripetere');
  }, false, true),
];
