// La mappa: sotto terra e su Nivalis segue l'esploratrice da vicino, in superficie mostra tutto il campo. Ogni cosa ha il suo disegno

const m2 = $('mm').getContext('2d'), SCALA = 146 / (CAMPO + 3);   // punti della mappa per metro, in superficie
let MEZZO = 150, PASSO_M = 6;                                             // sotto terra: metà del disegno e punti per metro. La mappa aperta è più larga
/* disegni larghi 24 punti, con il centro in 12, 12 */
const SEGNI = Object.fromEntries(Object.entries({
  fuoco: 'M12 1c1 5 7 7 7 14a7 7 0 0 1-14 0c0-3 2-5 3-7 1 2 2 2 2 2 1-3 0-6 2-9z',
  faro: 'M9 8h6l3 15H6zM8 1h8l1 5H7z',
  cassa: 'M2 6h20v5H2zM2 13h20v7H2z',
  nota: 'M2 3h20v13H12l-6 6v-6H2z',
  cristallo: 'M12 0l8 12-8 12L4 12z',
  cupola: 'M1 19a11 11 0 0 1 22 0zM11 2h2v7h-2z',
  pozzo: 'M8 1h8v10h6L12 23 2 11h6z',
  persona: 'M12 1a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM3 23c0-7 4-10 9-10s9 3 9 10z',
  portale: 'M12 0a12 12 0 1 1 0 24 12 12 0 0 1 0-24zm0 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  ragno: 'M12 4a6 6 0 0 1 6 5l5-4 1 2-5 5 5 5-1 2-5-4a6 6 0 0 1-12 0l-5 4-1-2 5-5-5-5 1-2 5 4a6 6 0 0 1 6-5z',
}).map(([k, d]) => [k, new Path2D(d)]));
/* le forme dei luoghi, in metri: si calcolano una volta sola */
function sagoma(l) { const p = new Path2D(); l.forEach(([x, z], i) => i ? p.lineTo(x, z) : p.moveTo(x, z)); p.closePath(); return p; }
function corridoio(da, a, largo, passo = 1.5) { const s = [], d = [], n = Math.ceil((da - a) / passo); for (let i = 0; i <= n; i++) { const z = lerp(da, a, i / n), w = largo(z); s.push([-w, z]); d.unshift([w, z]); } return sagoma([...s, ...d]); }
const cerchi = l => { const p = new Path2D(); for (const q of l) { p.moveTo(q.x + q.r, q.z); p.arc(q.x, q.z, q.r, 0, 7); } return p; };
const PIANTA = {
  tratti: Array.from({ length: 13 }, (_, i) => corridoio(8 - i * 9, -1 - i * 9, z => cR(z) * .8)), lago: corridoio(-21, -35, z => cR(z) * .8), colonne: cerchi(plats.filter(q => q.z < -20 && q.z > -36 && Math.abs(q.x) < 9)),
  stanze: STANZE.map(q => { const s = [], d = [], X = u => q.s * (q.x0 + u); for (let u = -3; u <= q.L - 1; u += 1) { const w = q.w(Math.max(u, 0)) * .9; s.push([X(u), q.z0 - w]); d.unshift([X(u), q.z0 + w]); } return sagoma([...s, ...d]); }),
  neve: corridoio(8, NIV.MURO, z => NIV.largo(z) * .75), crepa: corridoio(CREPA[0], CREPA[1], z => NIV.largo(z) * .75), pilastri: cerchi(NIV.plats.slice(0, 4)), arena: corridoio(NIV.MURO, -180, z => NIV.largo(z) * .75),
};
/* un disegno nel punto x, y della mappa, con un bordo scuro che lo stacca dal fondo */
function segno(c, k, x, y, colore, m = 1.5) { c.save(); c.translate(x, y); c.scale(m, m); c.translate(-12, -12); c.lineWidth = 6 / m; c.lineJoin = 'round'; c.strokeStyle = '#0a2224'; c.stroke(SEGNI[k]); c.fillStyle = colore; c.fill(SEGNI[k], 'evenodd'); c.restore(); }
function punto(c, x, y, r, colore) { c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = 4; c.strokeStyle = '#0a2224'; c.stroke(); c.fillStyle = colore; c.fill(); }

const MX = x => MEZZO + (x - H.p.x) * PASSO_M, MY = z => MEZZO + (z - H.p.z) * PASSO_M, dentro = (x, z) => Math.max(Math.abs(x - H.p.x), Math.abs(z - H.p.z)) < MEZZO / PASSO_M + 2;
const vedi = (c, k, x, z, colore, m) => { if (dentro(x, z)) segno(c, k, MX(x), MY(z), colore, m); };
/* dove si va nella grotta. Su Nivalis lo dice la tappa */
const DOVE = { x: 0, z: 0, k: '' };
function traguardo() {
  const d = DOVE, t = (x, z, k) => { d.x = x; d.z = z; d.k = k; return d; };
  if (mondo > 1) { const g = tappa()?.meta?.(); return g ? t(g.x, g.z, '') : null; }
  if (!H.relic) return t(0, -47, 'cristallo'); const q = !H.rampino ? STANZE[0] : !H.tuta ? STANZE[1] : !H.celle ? STANZE[2] : null;
  if (q) return H.q == q ? t(q.dono.x, q.dono.z, 'cristallo') : t(q.s * q.x0, q.z0, ''); if (!H.open) return t(0, DOOR, ''); return Q.won ? t(0, -100, 'portale') : null;
}
/* il traguardo ha un cerchio che batte; se è fuori dalla mappa sta sul bordo, con una punta che dice da che parte */
function indicaTraguardo(c) {
  const g = traguardo(); if (!g) return; const dx = MX(g.x) - MEZZO, dy = MY(g.z) - MEZZO, k = Math.max(Math.abs(dx), Math.abs(dy)) / (MEZZO - 34), via = k > 1, x = MEZZO + dx / Math.max(1, k), y = MEZZO + dy / Math.max(1, k);
  if (g.k) segno(c, g.k, x, y, '#bdf6ff', via ? 1.2 : 1.5); else if (via) punto(c, x, y, 9, '#e8503f');
  c.lineWidth = 6; c.strokeStyle = '#e8503f'; c.beginPath(); c.arc(x, y, via ? 21 : 24 + (calm ? 0 : Math.sin(time * 5) * 3), 0, 7); c.stroke();
  if (via) { c.save(); c.translate(x, y); c.rotate(Math.atan2(dy, dx)); c.beginPath(); c.moveTo(37, 0); c.lineTo(23, -10); c.lineTo(23, 10); c.fillStyle = '#e8503f'; c.fill(); c.restore(); }
}
function pianta(c, p, colore, orlo) { c.lineJoin = 'round'; if (orlo) { c.lineWidth = 1.4; c.strokeStyle = orlo; c.stroke(p); } else { c.fillStyle = colore; c.fill(p); } }
function barriera(c, x1, z1, x2, z2, colore) { c.beginPath(); c.moveTo(x1, z1); c.lineTo(x2, z2); c.lineCap = 'round'; c.lineWidth = 1.7; c.strokeStyle = colore; c.stroke(); }
const nota2 = i => MESSAGGI[i].stanza === undefined || STANZE[MESSAGGI[i].stanza].piena;
function miniSotto(c) {
  const neve = mondo > 1; c.fillStyle = neve ? '#0c2036' : '#0a2224'; c.fillRect(0, 0, MEZZO * 2, MEZZO * 2); c.save(); c.translate(MEZZO, MEZZO); c.scale(PASSO_M, PASSO_M); c.translate(-H.p.x, -H.p.z);
  if (neve) {
    const l = PN.aperto; pianta(c, PIANTA.neve, '', '#dff2ff'); if (l) pianta(c, PIANTA.arena, '', '#dff2ff'); pianta(c, PIANTA.neve, '#5b8fbd'); if (l) pianta(c, PIANTA.arena, '#6f86b8'); pianta(c, PIANTA.crepa, '#0c2036'); pianta(c, PIANTA.pilastri, '#9cc4e4'); if (PN.muro > 0) { const w = NIV.largo(NIV.MURO) * .75; barriera(c, -w, NIV.MURO, w, NIV.MURO, '#ffffff'); }
  } else {
    /* prima i bordi, poi i fondi: così le stanze si aprono sulla grotta. I tratti mai visti restano scuri */
    const vista = q => q.piena || q.grande && q.porta > 0; for (const p of PIANTA.tratti) pianta(c, p, '', '#a9ded6'); STANZE.forEach((q, i) => { if (vista(q)) pianta(c, PIANTA.stanze[i], '', '#a9ded6'); });
    PIANTA.tratti.forEach((p, i) => { c.lineWidth = .3; c.strokeStyle = c.fillStyle = H.seen.has(i) ? '#3f8485' : '#1d4a4c'; c.stroke(p); c.fill(p); }); STANZE.forEach((q, i) => { if (vista(q)) pianta(c, PIANTA.stanze[i], H.q == q ? '#4f999a' : '#2f6b6d'); });
    pianta(c, PIANTA.lago, '#b9d93c'); pianta(c, PIANTA.colonne, '#1d4a4c'); for (const q of STANZE) if (q.membrana && q.porta < .5) barriera(c, q.s * q.x0, q.z0 - 2.4, q.s * q.x0, q.z0 + 2.4, '#ff9d5c'); if (gate < .5) { const w = cR(DOOR) * .75; barriera(c, -w, DOOR, w, DOOR, '#ff9d5c'); }
  }
  c.restore();
  if (neve) { FUOCHI.forEach(f => { if (!f.arena || PN.aperto) vedi(c, 'fuoco', f.x, f.z, acceso(f) ? '#ff9a3d' : '#8fa6ba'); }); FARI.forEach((f, i) => vedi(c, 'faro', f.x, f.z, PN.fari[i] >= 1 ? '#5affd8' : '#f1eadb', 1.7)); if (PN.vinto && !PN.finita) vedi(c, 'persona', VARGA.x, VARGA.z, '#ff8a6b'); vedi(c, 'portale', 0, 9, '#8fdde8'); }
  else { for (const q of STANZE) if (q.dono && H.q == q && !preso(q.n)) vedi(c, 'cristallo', q.dono.x, q.dono.z, '#bdf6ff'); if (Q.won) vedi(c, 'portale', 0, -100, '#8fdde8'); }
  CASSE.forEach((b, i) => { if (cassaQui(b, i) && (!neve || PN.aperto || b.z > NIV.MURO)) vedi(c, 'cassa', b.x, b.z, '#ffc27a', 1.3); }); MESSAGGI.forEach((m, i) => { if (nota(m, i) && nota2(i) && (!neve || PN.aperto || m.z > NIV.MURO)) vedi(c, 'nota', m.x, m.z, '#f1eadb', 1.2); });
  /* i ragni svegli. Chi aspetta a terra o sul soffitto non si vede */
  for (const b of bugs) if (b.m.visible && b.st != 'terra' && b.st != 'agguato' && b.st != 'soffitto' && dentro(b.x, b.z)) b.mother || b.s.corazza ? segno(c, 'ragno', MX(b.x), MY(b.z), '#ff6a4f', 1.9) : punto(c, MX(b.x), MY(b.z), 8, '#ff6a4f'); if (queen && !Q.won && H.open >= 1) vedi(c, 'ragno', queen.x, queen.z, '#ff6a4f', 2.6);
  indicaTraguardo(c);
  /* l'esploratrice: la punta è dove guarda */
  c.save(); c.translate(MEZZO, MEZZO); c.rotate(-H.yaw); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 74, -Math.PI / 2 - .5, -Math.PI / 2 + .5); c.closePath(); c.fillStyle = '#f1eadb38'; c.fill(); c.beginPath(); c.moveTo(0, -21); c.lineTo(15, 15); c.lineTo(0, 7); c.lineTo(-15, 15); c.closePath(); c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = '#0a2224'; c.stroke(); c.fillStyle = '#ffffff'; c.fill(); c.restore();
}
function miniSopra(c) {
  const P = v => 150 + v * SCALA; c.fillStyle = '#b86f58'; c.fillRect(0, 0, 300, 300); c.fillStyle = '#c98268'; c.beginPath(); c.arc(150, 150, 24 * SCALA, 0, 7); c.fill();
  c.fillStyle = '#8b4c42'; for (const q of ROCCE) { c.beginPath(); c.arc(P(q.x), P(q.z), q.r * SCALA, 0, 7); c.fill(); } for (const [x, z] of vene) segno(c, 'cristallo', P(x), P(z), '#5fe0e6', .8); for (const f of FRAMMENTI) if (!f.preso) punto(c, P(f.x), P(f.z), 5, '#bdf6ff'); for (const q of COVI) if (q.vivo) segno(c, 'ragno', P(q.x), P(q.z), '#ff6a4f', 1.1);
  c.drawImage(velo, P(-TE.m), P(-TE.m), 2 * TE.m * SCALA, 2 * TE.m * SCALA); LUOGHI.forEach((q, i) => { const si = PA.luoghi.has(i); if (si) punto(c, P(q.x), P(q.z), 5, '#a05a4a'); else { punto(c, P(q.x), P(q.z), 13, '#ffe9b0'); c.fillStyle = '#12302f'; c.font = '700 20px Saira, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', P(q.x), P(q.z) + 1); } });
  segno(c, 'ragno', P(nest.x), P(nest.z), '#ff6a4f', 1.6); for (const s of sites) if (s.kind != 'hub') { const r = 6; c.fillStyle = '#0a2224'; c.fillRect(P(s.x) - r - 2, P(s.z) - r - 2, r * 2 + 4, r * 2 + 4); c.fillStyle = EDIFICI[s.kind]?.difesa || s.kind == 'turret' ? '#8fdde8' : '#f1eadb'; c.fillRect(P(s.x) - r, P(s.z) - r, r * 2, r * 2); }
  segno(c, 'cupola', P(0), P(0), '#ffffff', 1.5); segno(c, 'pozzo', P(shaft.x), P(shaft.z), '#d4f03c', 1); for (const u of crew) punto(c, P(u.x), P(u.z), 5, '#4f74ff'); for (const f of foes) punto(c, P(f.x), P(f.z), f.s.corazza ? 9 : 6, '#ff6a4f');
  c.strokeStyle = '#ffffff'; c.lineWidth = 3; const w = C.d * SCALA * Math.min(cam.aspect, 1.6) * .75, h = C.d * SCALA * .78; c.strokeRect(P(C.tx) - w / 2, P(C.tz) - h / 2, w, h);
}
function mini() { view == 'cave' ? miniSotto(m2) : miniSopra(m2); }
$('mm').onpointerdown = e => { if (view == 'cave') return; const r = $('mm').getBoundingClientRect(); C.tx = ((e.clientX - r.left) / r.width * 300 - 150) / SCALA; C.tz = ((e.clientY - r.top) / r.height * 300 - 150) / SCALA; };

/* ---------- la mappa aperta, con il significato dei segni ---------- */
const LEGENDA = {
  sotto: [['meta', '', 'Dove andare'], ['.', '#ff6a4f', 'Ragni svegli'], ['cassa', '#ffc27a', 'Casse'], ['nota', '#f1eadb', 'Messaggi'], ['-', '#ff9d5c', 'Passaggio chiuso'], ['#', '#b9d93c', 'Acido'], ['#', '#1d4a4c', 'Mai visto']],
  neve: [['meta', '', 'Dove andare'], ['fuoco', '#ff9a3d', 'Braciere acceso'], ['fuoco', '#8fa6ba', 'Braciere spento'], ['faro', '#5affd8', 'Faro acceso'], ['faro', '#f1eadb', 'Faro spento'], ['.', '#ff6a4f', 'Ragni svegli'], ['cassa', '#ffc27a', 'Casse'], ['nota', '#f1eadb', 'Messaggi'], ['-', '#ffffff', 'Muro di ghiaccio'], ['portale', '#8fdde8', 'Portale']],
  sopra: [['cupola', '#ffffff', 'Nucleo'], ['#', '#8fdde8', 'Difese'], ['#', '#f1eadb', 'Altri edifici'], ['.', '#4f74ff', 'Le tue truppe'], ['.', '#ff6a4f', 'Ragni'], ['ragno', '#ff6a4f', 'Nido e covi'], ['?', '#ffe9b0', 'Luoghi da esplorare'], ['.', '#bdf6ff', 'Frammenti'], ['cristallo', '#5fe0e6', 'Cristalli'], ['pozzo', '#d4f03c', 'Pozzo delle caverne']],
};
function voce(k, colore) {
  const e = document.createElement('canvas'), c = e.getContext('2d'); e.width = e.height = 56; if (SEGNI[k]) segno(c, k, 28, 28, colore, 1.6);
  else if (k == 'meta') { c.lineWidth = 7; c.strokeStyle = '#e8503f'; c.beginPath(); c.arc(28, 28, 19, 0, 7); c.stroke(); } else if (k == '-') { c.lineWidth = 10; c.lineCap = 'round'; c.strokeStyle = colore; c.beginPath(); c.moveTo(9, 28); c.lineTo(47, 28); c.stroke(); }
  else if (k == '#') { c.fillStyle = colore; c.fillRect(12, 12, 32, 32); c.lineWidth = 2; c.strokeStyle = '#a9ded6'; c.strokeRect(12, 12, 32, 32); } else { punto(c, 28, 28, k == '?' ? 17 : 11, colore); if (k == '?') { c.fillStyle = '#12302f'; c.font = '700 27px Saira, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 28, 29); } } return e;
}
function apriCarta() {
  if (fermo || pagina >= 0 || C.over || trans > 0 || H.down > 0 || !$('win').hidden || !$('epoch').hidden) return; fermo = 'carta'; for (const k in keys) keys[k] = false; firing = H.held = false; stick.x = stick.y = 0; if (document.pointerLockElement) document.exitPointerLock();
  const c = $('cartaC').getContext('2d'), su = view != 'cave'; c.save(); if (su) { c.scale(640 / 300, 640 / 300); miniSopra(c); } else { MEZZO = 320; PASSO_M = 6.4; miniSotto(c); MEZZO = 150; PASSO_M = 6; } c.restore();
  $('legenda').replaceChildren(...LEGENDA[su ? 'sopra' : mondo > 1 ? 'neve' : 'sotto'].map(([k, colore, testo]) => { const l = document.createElement('li'); l.append(voce(k, colore), testo); return l; })); $('carta').hidden = false; $('carta').scrollTop = 0;
}
function chiudiCarta() { if (fermo != 'carta') return; fermo = ''; $('carta').hidden = true; document.activeElement?.blur(); }
$('chiudiCarta').onclick = $('cartaC').onclick = chiudiCarta; $('mm').onclick = () => { if (view == 'cave') apriCarta(); }; $('apriCarta').onclick = () => { continua(); apriCarta(); };
addEventListener('keydown', e => { if (fermo != 'carta' || e.ctrlKey || e.metaKey || e.code == 'Tab') return; e.stopImmediatePropagation(); if (['Escape', 'KeyM'].includes(e.code) && !e.repeat) { e.preventDefault(); chiudiCarta(); } }, true);
addEventListener('keydown', e => { if (e.code == 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) apriCarta(); });
