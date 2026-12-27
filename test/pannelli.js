// Barre, pulsanti con i disegni e mappa: si capiscono a colpo d'occhio e non si coprono
const assert = require('node:assert/strict');
module.exports = prova => [
  prova('barre: la vita ha una casella per cella, si vede la perdita e con poca energia il cuore avvisa', async p => {
    const r = await p.evaluate(() => {
      const leggi2 = () => [...$('tanks').children].map(i => parseFloat(i.style.getPropertyValue('--f'))); H.hp = 6; tanks(); const piena = leggi2(), calma = $('energia').classList.contains('poca');
      H.hp = 3.5; tanks(); const meta = leggi2(), perse = document.querySelectorAll('#tanks .persa').length; H.hp = 4; tanks(); const curata = document.querySelectorAll('#tanks .persa').length; H.hp = 2; tanks(); const poca = $('energia').classList.contains('poca');
      C.hp = 42; hud(); return { piena, calma, meta, perse, curata, poca, colonia: [$('barraC').style.width, $('quantaC').textContent] };
    });
    assert.deepEqual(r, { piena: [100, 100, 100, 100, 100, 100], calma: false, meta: [100, 100, 100, 50, 0, 0], perse: 3, curata: 0, poca: true, colonia: ['42%', '42%'] });
  }),

  prova('comandi: ogni pulsante ha il suo disegno, e quello dell’arma cambia con l’arma', async p => {
    const r = await p.evaluate(() => {
      H.rampino = true; AR.mie = Object.keys(ARMI); hud(); const no = []; const usa2 = s => document.querySelector(s + ' use')?.getAttribute('href'); for (const v of ['cave', 'colony']) { setView(v); for (const s of ['#pausa', '#apriArs', '#swap', '#jump', '#fire', '#hook']) if (!document.querySelector(usa2(s) || 'x')) no.push(v + s); }
      setView('cave'); return { no, armi: AR.mie.map(k => { impugna(k); return document.querySelector(usa2('#arma')) ? usa2('#arma') : ''; }), pausa: $('pausa').getAttribute('aria-label') };
    });
    assert.deepEqual(r, { no: [], armi: ['#i-raggio', '#i-ventaglio', '#i-lancia', '#i-granate'], pausa: 'Pausa' });
  }, true),

  prova('mappa: segue l’esploratrice, mostra i ragni svegli ma non gli agguati, e il traguardo lontano sta sul bordo', async p => {
    const r = await p.evaluate(() => {
      const conta = (f) => { mini(); const d = m2.getImageData(0, 0, 300, 300).data; let n = 0, x = 0, y = 0; for (let i = 0; i < d.length; i += 4) if (f(d[i], d[i + 1], d[i + 2])) { n++; x += i / 4 % 300; y += Math.floor(i / 1200); } return { n, x: n && x / n, y: n && y / n }; };
      const rosso = (a, b, c) => a == 255 && b == 106 && c == 79, corallo = (a, b, c) => a == 232 && b == 80 && c == 63; clearFoes(); only(() => false); H.yaw = 0; stand(0, 0); const vuota = conta(rosso).n, lontano = conta(corallo); stand(0, -42); const vicino = conta(corallo);
      stand(0, -8); const b = hatch('straziatore', 3, floorH(3, -12), -12, 5, 'terra'); b.st = 'caccia'; b.m.visible = true; const sveglio = conta(rosso); b.st = 'soffitto'; return { vuota, lontano, vicino, sveglio, nascosto: conta(rosso).n };
    });
    assert.equal(r.vuota, 0); assert.ok(r.lontano.n > 50 && r.lontano.y < 60, JSON.stringify(r.lontano)); assert.ok(r.vicino.y > 90 && r.vicino.y < 150, JSON.stringify(r.vicino));
    assert.ok(r.sveglio.n > 60 && Math.abs(r.sveglio.x - 168) < 5 && Math.abs(r.sveglio.y - 126) < 5, JSON.stringify(r.sveglio)); assert.equal(r.nascosto, 0);
  }),

  prova('mappa aperta: spiega i segni in ogni luogo, ferma il gioco e si chiude, senza uscire dallo schermo', async p => {
    await p.tap('#mm'); assert.ok(await p.isVisible('#carta')); const t = await p.evaluate(() => { const a = stats.t; run(1); return stats.t - a; }); assert.equal(t, 0, 'il gioco continua');
    assert.match(await p.innerText('#legenda'), /Dove andare[^]*Ragni svegli[^]*Acido/); await p.tap('#chiudiCarta'); assert.ok(!await p.isVisible('#carta')); assert.equal(await p.evaluate(() => fermo), '');
    for (const luogo of ['colonia', 'nivalis']) {
      await p.evaluate(l => { if (l == 'colonia') setView('colony'); else { Q.won = PN.visto = true; cambiaMondo(2); setView('cave'); entra(); } }, luogo); await p.tap('#pausa'); await p.tap('#apriCarta'); assert.match(await p.innerText('#legenda'), luogo == 'colonia' ? /Difese[^]*Luoghi da esplorare/ : /Braciere spento[^]*Muro di ghiaccio/);
      for (const [width, height] of [[852, 393], [667, 375], [568, 320], [390, 780], [320, 568]]) { await p.setViewportSize({ width, height }); const f = await p.evaluate(() => { const k = $('carta'), b = $('chiudiCarta').getBoundingClientRect(); return [k.scrollWidth <= innerWidth, k.scrollHeight <= innerHeight + 1, b.bottom <= innerHeight, b.height >= 44]; }); assert.deepEqual(f, [true, true, true, true], `${luogo} ${width}x${height}`); }
      await p.tap('#chiudiCarta');
    }
  }, true),

  prova('barre e mappa: sul telefono non si coprono, nemmeno con il freddo e nove celle', async p => {
    for (const [width, height] of [[852, 393], [932, 430], [667, 375], [390, 780], [320, 568]]) {
      await p.setViewportSize({ width, height }); const no = await p.evaluate(() => {
        resize(); H.tuta = H.rampino = true; H.celle = 3; H.hp = massimo(); tanks(); const k = s => document.querySelector(s).getBoundingClientRect(), no = [], prove = l => { hud(); const q = l.map(s => [s, k(s)]).filter(([, r]) => r.width); for (const [a, r] of q) { if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight) no.push(a + ' fuori'); for (const [b, z] of q) if (a < b && r.left < z.right - 1 && z.left < r.right - 1 && r.top < z.bottom - 1 && z.top < r.bottom - 1) no.push(a + b); } };
        if (mondo == 1) { Q.won = PN.visto = true; cambiaMondo(2); } setView('cave'); entra(); sayT = 0; prove(['#top .plate', '#map', '#btns', '#stick', '#acts']); const w = k('#top .plate').right; for (const s of ['#tanks', '#freddo', '#quantaC']) if (k(s).right > w) no.push(s + ' esce dal pannello'); if (k('#tanks i').width < 5) no.push('celle troppo strette'); setView('colony'); prove(['#top .plate', '#map', '#btns', '#sotto']); return no;
      }); assert.deepEqual(no, [], `${width}x${height}`);
    }
  }, true),

];
