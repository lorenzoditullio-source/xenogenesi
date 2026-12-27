// Prove degli obiettivi incrociati: ciò che si trova sotto terra fa crescere la colonia, ciò che si costruisce sopra apre la strada sotto

const assert = require('node:assert/strict');
/* cambia ambiente senza nemici intorno; la guida della colonia è già finita */
const vaiA = (p, v) => p.evaluate(v => { if (view != v) { swap(); run(2); } only(() => false); clearFoes(); passo = 9; $('msg').hidden = true; sayT = 0; hud(); }, v);
const striscia = p => p.evaluate(() => { $('msg').hidden = true; sayT = 0; hud(); return { qui: $('metaQui').textContent, la: $('metaLa').textContent, si: !$('meta').hidden, chiama: $('swap').classList.contains('indica') }; });

module.exports = prova => [

  prova('obiettivi: la strada passa dalle caverne alla colonia e torna, una tappa alla volta', async p => {
    const r = await p.evaluate(() => {
      clearFoes(); only(() => false); passo = 9; C.ore = 1e5; const l = [], dico = () => { const t = tappa(); l.push(t ? `${t.dove == 'cave' ? 'sotto' : 'sopra'} ${t.id}` : ''); }, su = () => { swap(); run(2); clearFoes(); }, giu = su;
      dico(); stand(0, -38); dico(); H.relic = true; dico(); su(); evolve('militare'); run(.1); dico(); H.rampino = true; dico(); sali(sites[0]); run(.1); dico(); H.strappata = true; dico(); place('infermeria', -8, -8, false); run(.1); dico(); H.celle = 3; dico(); colpisci(shaft.x, shaft.z); run(1.2); dico(); giu(); Q.won = true; dico(); AV.note.add(6); dico();
      cambiaMondo(2); posa(0, 2); dico(); PN.fuochi[0] = true; dico(); posa(0, -62); dico(); place('radar', -9, 14, false, 2); run(.1); dico(); PN.aperto = true; dico(); PN.vinto = true; dico(); PN.finita = 'casa'; dico(); return l;
    });
    assert.deepEqual(r, ['sotto lago', 'sotto reliquia', 'sopra epoca', 'sotto cripta', 'sopra nucleo', 'sotto galleria', 'sopra infermeria', 'sotto fondo', 'sopra pozzo', 'sotto matriarca', 'sotto segnale', 'sotto portale', 'sotto braciere', 'sotto crepaccio', 'sotto fari', 'sotto fari', 'sotto cittadella', 'sotto varga', '']);
  }),

  prova('obiettivi: chi ha preparato qualcosa in anticipo non salta le tappe che vengono prima', async p => {
    const r = await p.evaluate(() => { clearFoes(); only(() => false); livella(sites[0], 2); run(.1); const uno = tappa().id; H.relic = true; H.caldo = true; H.rampino = true; run(.1); const due = tappa().id; H.open = 1; Q.won = true; AV.note.add(6); place('radar', -9, 14, false, 2); cambiaMondo(2); posa(0, 2); run(.1); const tre = tappa().id; PN.fuochi[0] = PN.fuochi[2] = true; return [uno, due, tre, tappa().id]; });
    assert.deepEqual(r, ['lago', 'galleria', 'braciere', 'fari']);
  }),

  prova('obiettivi: la reliquia scalda il raggio solo quando arriva alla colonia', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); const q = STANZE[0]; q.piena = true; const spara = () => { stand(q.s * 2, q.z0); H.yaw = -q.s * Math.PI / 2; H.pitch = 0; run(.3); firing = true; run(1); firing = false; run(1.5); return q.porta; };
      const danno = () => { only(() => false); stand(0, -2); H.hurt = 1e9; H.yaw = 0; const b = hatch('straziatore', 0, 0, -9, 0, 'terra'); b.y = floorH(0, -9); b.hp = 1000; run(.1); H.cd = 0; mira({ x: b.x, y: b.y + b.h, z: b.z }); shoot(); run(.5); return 1000 - b.hp; };
      H.relic = true; relic.visible = false; const o = { freddo: danno() }; only(() => false); o.chiusa = spara(); o.dice = $('msg').textContent; swap(); run(2); clearFoes(); evolve('scientifica'); o.via = $('msg').textContent; run(.1); swap(); run(2); o.caldo = danno(); only(() => false); o.aperta = spara(); return o;
    });
    assert.equal(r.chiusa, 0); assert.match(r.dice, /reliquia.*colonia/); assert.match(r.via, /membrane/); assert.equal(r.aperta, 1); assert.equal(r.caldo, r.freddo * 2, JSON.stringify(r));
  }),

  prova('obiettivi: il Nucleo aspetta la lega della cripta, poi dà corrente agli anelli del rampino', async p => {
    await vaiA(p, 'colony'); await p.evaluate(() => { C.ore = 1e4; scegli(sites[0]); hud(); }); assert.match(await p.innerText('#bMigliora'), /serve la lega/); await p.click('#bMigliora'); assert.match(await p.innerText('#msg'), /lega dei Primi.*cripta/); assert.equal(await p.evaluate(() => sites[0].liv), 1);
    /* il rampino c'è, ma gli anelli sono spenti */
    const prova = () => p.evaluate(() => { only(() => false); H.rampino = true; stand(0, -18); H.yaw = 0; H.pitch = .3; H.tiro = false; run(.3); const pronto = !!H.gancio; $('msg').textContent = ''; lancia(); const via = H.tiro; run(1.5); return { pronto, via, dice: $('msg').textContent, luce: ANELLI[0].o.material == M.ice }; });
    await vaiA(p, 'cave'); let r = await prova(); assert.deepEqual([r.pronto, r.via, r.luce], [false, false, false]); assert.match(r.dice, /spent.*Nucleo/);
    await vaiA(p, 'colony'); await p.evaluate(() => { scegli(sites[0]); hud(); }); await p.click('#bMigliora'); assert.equal(await p.evaluate(() => sites[0].liv), 2); assert.match(await p.innerText('#msg'), /anelli/); await vaiA(p, 'cave'); r = await prova(); assert.deepEqual([r.pronto, r.via, r.luce], [true, true, true]);
  }),

  prova('obiettivi: la tuta si trova strappata, e l’infermeria la ricuce', async p => {
    const r = await p.evaluate(() => {
      const o = {}, prendi = () => { newGame(); only(() => false); clearFoes(); passo = 9; Object.assign(H, { relic: true, caldo: true, rampino: true, corrente: true }); const q = STANZE[1]; q.piena = true; stand(q.dono.x, q.dono.z); H.p.y = q.dono.y; run(.2); };
      prendi(); o.trovata = [H.strappata, H.tuta, /strappata/.test($('msg').textContent)]; stand(0, -28); H.hurt = 0; run(.6); o.acido = H.hp < 6; swap(); run(3); clearFoes(); o.senza = H.tuta; $('msg').hidden = true; sayT = 0; hud(); o.casella = $('bIn').classList.contains('indica'); o.dice = $('metaQui').textContent;
      place('infermeria', -8, -8); run(1); o.cantiere = H.tuta; run(1.2); o.fatta = [H.tuta, H.strappata, /ricucit/.test($('msg').textContent)]; swap(); run(2); only(() => false); H.hp = 6; H.hurt = 0; stand(0, -28); run(1); o.regge = H.hp;
      /* con l'infermeria già in piedi basta portarla su */
      prendi(); place('infermeria', -8, -8, false); run(1); o.sotto = H.tuta; swap(); run(3); o.portata = H.tuta; return o;
    });
    assert.deepEqual(r.trovata, [true, false, true]); assert.ok(r.acido, 'strappata protegge lo stesso'); assert.equal(r.senza, false); assert.ok(r.casella); assert.match(r.dice, /infermeria/); assert.equal(r.cantiere, false); assert.deepEqual(r.fatta, [true, false, true]); assert.equal(r.regge, 6); assert.deepEqual([r.sotto, r.portata], [false, true]);
  }),

  prova('obiettivi: la grande membrana cede solo al raggio orbitale puntato sul pozzo', async p => {
    let r = await p.evaluate(() => { only(() => false); clearFoes(); passo = 9; Object.assign(H, { relic: true, caldo: true, rampino: true, tuta: true, celle: 3 }); stand(0, -58); H.yaw = 0; H.pitch = .02; for (let i = 0; i < 4; i++) { shoot(); run(.4); } return [H.open, $('msg').textContent]; });
    assert.equal(r[0], 0); assert.match(r[1], /raggio orbitale.*pozzo|pozzo.*raggio orbitale/);
    await vaiA(p, 'colony'); await p.evaluate(() => { livella(sites[0], 2); run(.1); hud(); }); assert.ok(await p.evaluate(() => $('porbita').classList.contains('indica'))); assert.equal(await p.evaluate(() => { colpisci(20, 20); run(1.5); const a = H.open; PO.orbita = 0; hud(); return a; }), 0, 'brucia anche da lontano');
    await p.click('#porbita'); assert.match(await p.innerText('#qui'), /pozzo/); await p.click('#qui'); r = await p.evaluate(() => { run(1.3); const a = H.open > 0, dice = $('msg').textContent; hud(); swap(); run(2); only(() => false); run(2); return [a, dice, H.open]; }); assert.deepEqual([r[0], r[2]], [true, 1]); assert.match(r[1], /membrana/);
  }),

  prova('obiettivi: ogni scoperta apre qualcosa nella colonia, e finché manca si legge dove cercarla', async p => {
    await vaiA(p, 'colony'); const r = await p.evaluate(() => {
      C.ore = 1e5; const o = {}; const chiede = k => bloccato(k)?.[1] || '', alza = s => { const l = s.liv; $('msg').textContent = ''; sali(s); return s.liv > l ? '' : $('msg').textContent; };
      const casi = { nucleo2: [() => alza(sites[0]), () => H.rampino = true], pilone: [() => chiede('gelo'), () => H.strappata = true], mortaio: [() => chiede('mortaio'), () => H.celle = 3], nucleo3: [() => alza(sites[0]), () => H.stivali = true], caserma3: [() => alza(sites[1]), () => H.spore = true] };
      sali(sites[1]); for (const [k, [guarda, trova]] of Object.entries(casi)) { const a = guarda(); trova(); o[k] = [a, guarda()]; } o.livelli = [sites[0].liv, sites[1].liv];
      /* chi ne ha già uno, da un salvataggio di prima, può farne altri */
      H.celle = 0; const senza = !!bloccato('mortaio'); place('mortaio', 14, -3, false); o.vecchio = [senza, !!bloccato('mortaio')]; return o;
    });
    for (const [k, luogo] of [['nucleo2', /cripta/], ['pilone', /galleria/], ['mortaio', /lago acido/], ['nucleo3', /necropoli/], ['caserma3', /foresta/]]) { assert.match(r[k][0], luogo, k); assert.equal(r[k][1], '', k); } assert.deepEqual(r.livelli, [3, 3]); assert.deepEqual(r.vecchio, [true, false]);
  }),

  prova('obiettivi: su Nivalis i fari si accendono anche da soli, e con il radar al livello 2 in un attimo e da più lontano', async p => {
    const r = await p.evaluate(() => {
      clearFoes(); passo = 9; Object.assign(H, { relic: true, caldo: true, rampino: true, corrente: true }); H.open = gate = 1; Q.won = PN.visto = true; cambiaMondo(2); only(() => false);
      const resta = (i, d, t) => { const f = FARI[i]; only(() => false); stand(f.x - Math.sign(f.x) * d, f.z); H.hurt = 1e9; PN.freddo = 0; run(t); return PN.fari[i]; }, o = { subito: resta(0, 2.2, 1), lontano: resta(1, 4.2, 1), poi: resta(0, 2.2, 2.6) };
      swap(); run(2); C.ore = 1e4; $('msg').hidden = true; sayT = 0; hud(); o.dice = $('metaQui').textContent; o.casella = $('bRa').classList.contains('indica'); const s = place('radar', -9, 14, false); run(.1); o.uno = PN.onda; sali(s); run(.1); o.due = PN.onda; o.trovata = $('msg').textContent; swap(); run(2); o.conRadar = resta(1, 4.2, 1); return o;
    });
    assert.ok(r.subito > .2 && r.subito < .6, r.subito); assert.equal(r.lontano, 0); assert.equal(r.poi, 1); assert.match(r.dice, /radar.*fari/); assert.ok(r.casella); assert.deepEqual([r.uno, r.due], [false, true]); assert.match(r.trovata, /frequenza/); assert.equal(r.conRadar, 1);
  }),

  prova('obiettivi: ogni ambiente dice che cosa fare lì e che cosa aspetta dall’altra parte', async p => {
    await vaiA(p, 'cave'); let s = await striscia(p); assert.match(s.qui, /lago/); assert.equal(s.chiama, false);
    await p.evaluate(() => { H.relic = true; relic.visible = false; }); s = await striscia(p); assert.match(s.qui, /reliquia.*colonia/); assert.ok(s.chiama, 'il pulsante per salire non chiama');
    await vaiA(p, 'colony'); s = await striscia(p); assert.match(s.qui, /Epoca/); assert.equal(s.chiama, false); await p.evaluate(() => { evolve('militare'); run(.2); });
    s = await striscia(p); assert.match(s.qui, /torretta.*50 cristalli/, 'manca la missione della colonia'); assert.match(s.la, /[Cc]avern.*cripta/); assert.ok(s.chiama, 'appena finita la tappa il pulsante chiama'); await p.evaluate(() => { run(30); clearFoes(); }); s = await striscia(p); assert.equal(s.chiama, false, 'insiste anche dopo'); assert.match(s.la, /cripta/);
    await p.evaluate(() => { for (const m of MISSIONI) MI.fatte.add(m.id); }); s = await striscia(p); assert.match(s.qui, /cripta/); assert.ok(s.chiama, 'senza missioni si torna sotto'); await vaiA(p, 'cave'); s = await striscia(p); assert.match(s.qui, /cripta/); assert.equal(s.chiama, false);
    /* dal menu di pausa si leggono tutte e due */
    await p.evaluate(() => { MI.fatte.clear(); pausa(); }); const t = await p.innerText('#obiettivo'); assert.match(t, /cripta/); assert.match(t, /torretta/);
  }),

  prova('obiettivi: se i cristalli non bastano lo dice, propone dove andare intanto e non manda su a vuoto', async p => {
    await vaiA(p, 'cave'); await p.evaluate(() => { Object.assign(H, { relic: true, caldo: true, rampino: true }); relic.visible = false; C.ore = 130; sites[2].k = .5; }); let s = await striscia(p); assert.match(s.qui, /mancano 120 cristalli/); assert.match(s.qui, /foresta/); assert.equal(s.chiama, false);
    const m = await p.evaluate(() => { stand(0, -2); run(.1); const q = segnaposto(); return q && [Math.sign(q.x), Math.round(q.z)]; }); assert.deepEqual(m, [1, -5], 'il segnaposto non porta alla foresta'); await p.evaluate(() => { C.ore = 260; }); s = await striscia(p); assert.match(s.qui, /Nucleo/); assert.ok(!/mancano/.test(s.qui)); assert.ok(s.chiama);
    await p.evaluate(() => { C.ore = 130; }); await vaiA(p, 'colony'); await p.evaluate(() => { C.ore = 130; }); s = await striscia(p); assert.match(s.qui, /Nucleo.*mancano 1[12]\d/); assert.match(s.la, /torretta/, 'intanto si fa la missione');
    const c = await p.evaluate(() => { const b = CASSE[0], a = C.ore; swap(); run(2); only(() => false); const o = C.ore; STANZE.forEach(q => { q.aperta = q.porta = 1; q.piena = true; }); stand(b.x, b.z); H.p.y = b.y; run(.1); return [C.ore - o, $('msg').textContent]; }); assert.ok(c[0] >= 30, `una cassa porta ${c[0]} cristalli`); assert.match(c[1], /cristalli/);
  }),

  prova('obiettivi: chi segue solo il segnaposto arriva, e da una caverna laterale prima ne esce', async p => {
    const r = await p.evaluate(() => {
      only(() => false); clearFoes(); C.wave = 1e9; Object.assign(H, { relic: true, caldo: true }); relic.visible = false; for (const q of STANZE) { q.aperta = q.porta = 1; q.piena = true; } H.hurt = 1e9; const o = {};
      const segui = (fine, max = 40) => { let t = 0; for (; t < max && !fine(); t += 1 / 60) { const m = segnaposto(); if (!m) break; H.yaw = Math.atan2(H.p.x - m.x, H.p.z - m.z); keys.KeyW = true; if (H.ground && m.m < 3.4 && m.y > H.p.y + 2) jump(); __x.step(1 / 60); } keys.KeyW = false; return fine(); };
      /* dalla cripta esce, sale alla galleria con il rampino, scende nel lago, arriva alla grande membrana */
      stand(0, -46); o.cripta = segui(() => H.rampino); H.corrente = true; run(1.5); const g = segnaposto(); o.esce = [Math.sign(g.x), Math.round(g.z)]; o.metri = g.m > 35 && g.m < 70; o.fuori = segui(() => !H.q);
      stand(0, -40); run(.1); const a = segnaposto(); o.anello = Math.hypot(a.x - ANELLI[2].x, a.z - ANELLI[2].z) < 1; H.strappata = false; H.tuta = true; stand(0, -38); run(.1); o.fondo = segui(() => H.celle > 0, 60); H.open = 1; o.porta = segui(() => H.p.z < DOOR - 3, 60); return o;
    });
    assert.deepEqual(r, { cripta: true, esce: [-1, -53], metri: true, fuori: true, anello: true, fondo: true, porta: true });
    const v = await p.evaluate(() => { newGame(); only(() => false); clearFoes(); passo = 9; sayT = 0; $('msg').hidden = true; stand(0, 0); H.yaw = 0; H.pitch = -.08; run(.3); draw(); const e = $('segno'), a = [e.hidden, e.classList.contains('meta'), $('metri').textContent]; H.yaw = Math.PI; run(.3); draw(); const b = [e.classList.contains('lato'), e.hidden]; swap(); run(2); hud(); draw(); return { a, b, su: e.hidden || !e.classList.contains('meta') }; });
    assert.deepEqual(v.a.slice(0, 2), [false, true]); assert.match(v.a[2], /^\d+ m$/); assert.deepEqual(v.b, [true, false], 'di spalle resta sul bordo'); assert.equal(v.su, true, 'nella colonia indica un punto delle caverne');
  }),

  prova('obiettivi: nella colonia la freccia sta sull’edificio da toccare, poi sul pulsante', async p => {
    await vaiA(p, 'colony'); const dove = () => p.evaluate(() => { stepLand(0, time); hud(); draw(); const e = $('segno').getBoundingClientRect(), [x, y] = scr(0, 6, 0), [a, b] = scr(shaft.x, 2, shaft.z); return $('segno').hidden ? '' : Math.hypot(e.left + e.width / 2 - x, e.bottom - y) < 70 ? 'nucleo' : Math.hypot(e.left + e.width / 2 - a, e.bottom - b) < 70 ? 'pozzo' : `segno ${Math.round(e.left)} ${Math.round(e.bottom)}, pozzo ${[a, b].map(Math.round)}, fondo ${OB.basso} ${JSON.stringify(sitoOra() == shaft)} ${ORA.qui}`; });
    await p.evaluate(() => { Object.assign(H, { relic: true, caldo: true, rampino: true }); C.ore = 1e4; C.tx = 0; C.tz = 2; }); assert.equal(await dove(), 'nucleo'); await p.evaluate(() => scegli(sites[0])); assert.equal(await dove(), ''); assert.ok(await p.evaluate(() => $('bMigliora').classList.contains('indica')));
    await p.evaluate(() => { sali(sites[0]); H.tuta = true; H.celle = 3; run(.1); scegli(null); C.tx = 0; C.tz = 16; }); assert.equal(await dove(), 'pozzo');
  }),

  prova('obiettivi: il pulsante da premere ha un bordo che si vede davvero, e la freccia non finisce sotto la striscia', async p => {
    /* quanti punti del bordo della casella sono corallo o chiari, letti dallo schermo */
    const bordo = async i => { const b = await p.locator('#' + i).boundingBox(), png = (await p.screenshot({ clip: { x: b.x, y: b.y, width: b.width, height: b.height } })).toString('base64'); return p.evaluate(async png => { const m = new Image(); m.src = 'data:image/png;base64,' + png; await m.decode(); const c = Object.assign(document.createElement('canvas'), { width: m.width, height: m.height }), g = c.getContext('2d'); g.drawImage(m, 0, 0); let n = 0; for (let k = 1; k < 10; k++) { const [r, , b] = g.getImageData(m.width * k / 10 | 0, 1, 1, 1).data; if (r > 200 && r - b > 0) n++; } return n; }, png); };
    await vaiA(p, 'colony'); await p.evaluate(() => { Object.assign(H, { relic: true, caldo: true, rampino: true }); C.ore = 0; C.tx = 0; C.tz = 2; run(.1); $('msg').hidden = true; sayT = 0; stepLand(0, time); hud(); draw(); hud(); draw(); });
    const r = await p.evaluate(() => { const s = $('segno').getBoundingClientRect(), m = $('meta').getBoundingClientRect(); return { vede: !$('segno').hidden && !$('meta').hidden, sotto: s.top >= m.bottom || s.left > m.right || s.right < m.left, s: [s.left, s.top], m: [m.left, m.right, m.bottom] }; }); assert.ok(r.vede && r.sotto, JSON.stringify(r));
    await p.evaluate(() => { C.ore = 900; sali(sites[0]); H.strappata = true; run(.2); hud(); }); assert.ok(await bordo('bIn') > 7, 'infermeria'); assert.equal(await bordo('bRa'), 0, 'il radar non è da premere');
    await p.evaluate(() => { H.strappata = false; H.tuta = true; H.celle = 3; run(.2); hud(); }); assert.ok(await bordo('porbita') > 7, 'raggio orbitale');
  }, true),

  prova('obiettivi: il salvataggio li ricorda, i vecchi salvataggi tengono ciò che avevano e una sconfitta non toglie niente', async p => {
    const r = await p.evaluate(() => {
      const dico = () => [H.caldo, H.corrente, H.strappata, H.tuta, PN.onda], o = { nuova: dico() }; Object.assign(H, { relic: true, caldo: true, rampino: true, corrente: true, strappata: true }); PN.onda = true; const s = JSON.parse(JSON.stringify(fotografa())); newGame(); o.pulita = dico(); ripristina(s); o.torna = dico(); o.luce = ANELLI[0].o.material == M.ice;
      /* come li scriveva la 0.18 */
      const v = JSON.parse(JSON.stringify(s)); for (const k of ['caldo', 'corrente', 'strappata']) delete v.H[k]; delete v.nivalis.onda; v.H.tuta = true; v.nivalis.fari = [true, false, false]; ripristina(v); o.vecchia = dico(); v.H.rampino = v.H.tuta = false; v.nivalis.fari = []; ripristina(v); o.meta = dico(); v.H.relic = false; ripristina(v); o.inizio = dico();
      newGame(); swap(); run(2); passo = 9; ricorda(); Object.assign(H, { relic: true, caldo: true, rampino: true, corrente: true, strappata: true }); fall(); riparti(); o.caduta = dico(); return o;
    });
    const no = [false, false, false, false, false]; assert.deepEqual(r.nuova, no); assert.deepEqual(r.pulita, no); assert.deepEqual(r.torna, [true, true, true, false, true]); assert.ok(r.luce); assert.deepEqual(r.vecchia, [true, true, false, true, false]); assert.deepEqual(r.meta, [true, false, false, false, false]); assert.deepEqual(r.inizio, no); assert.deepEqual(r.caduta.slice(0, 4), [true, true, true, false]);
  }),

  prova('obiettivi: sul telefono la striscia si legge tutta e non copre i comandi, a ogni tappa', async p => {
    const no = await p.evaluate(async () => {
      only(() => false); clearFoes(); passo = 9; C.ore = 20; const no = [], box = e => e.getBoundingClientRect(), guarda = nome => { $('msg').hidden = true; sayT = 0; hud(); const m = box($('meta')); if ($('meta').hidden) return no.push(`${nome}: non si vede`); if (m.left < 0 || m.right > innerWidth + .5 || m.height > innerHeight * .24) no.push(`${nome}: ${Math.round(m.width)}x${Math.round(m.height)}`); for (const s of ['#top .plate', '#btns', '#map', '#stick', '#acts', '#sotto']) { const e = document.querySelector(s); if (!e.getClientRects().length) continue; const b = box(e); if (m.left < b.right - 1 && b.left < m.right - 1 && m.top < b.bottom - 1 && b.top < m.bottom - 1) no.push(`${nome}: tocca ${s}`); } };
      window.guardaTutte = () => { no.length = 0; for (const v of ['cave', 'colony']) { if (view != v) { swap(); run(2); } only(() => false); clearFoes(); const stati = [{}, { relic: true }, { caldo: true }, { rampino: true }, { corrente: true }, { strappata: true }, { tuta: true, strappata: false }, { celle: 3 }]; Object.assign(H, { relic: false, caldo: false, rampino: false, corrente: false, strappata: false, tuta: false, celle: 0 }); for (const ore of [20, 1e4]) for (const s of stati) { Object.assign(H, s); C.ore = ore; guarda(`${v} ${tappa().id} ${ore}`); } } return [...new Set(no)]; }; return [];
    });
    assert.deepEqual(no, []); for (const [width, height] of [[852, 393], [932, 430], [667, 375], [568, 320], [390, 780], [320, 568]]) { await p.setViewportSize({ width, height }); assert.deepEqual(await p.evaluate(() => { resize(); return guardaTutte(); }), [], `${width}x${height}`); }
  }, true)
];
