// Interfaccia: messaggi, comandi da tastiera, mouse e tocco, mappa

let view = 'cave', trans = 0, swapped = false, sayT = 0;
/* una casella per ogni cella di energia. Quelle appena perse lampeggiano, e con un terzo o meno il cuore batte */
let eraVita = 0;
const tanks = () => { const n = massimo(); $('tanks').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${H.hp < eraVita && i < eraVita && i + 1 > H.hp ? 'persa' : ''}" style="--f:${clamp(H.hp - i, 0, 1) * 100}%"></i>`).join(''); eraVita = H.hp; $('energia').classList.toggle('poca', H.hp <= n / 3); $('tanks').setAttribute('aria-label', `Energia ${H.hp} su ${massimo()}`); };
function say(s, t = 4.5) { $('meta').hidden = true; $('msg').textContent = s; $('msg').hidden = false; sayT = t; }
function setView(v) {
  if (v == 'cave' && view != v) parti(); view = v; const c = v == 'cave'; cave.hidden = !c; land.hidden = c;
  /* la scena che torna visibile riappoggia piedi e zampe dove si trovano ora i corpi */
  for (const b of c ? bugs : foes) replant(b); if (queen) replant(queen); for (const u of crew) u.g.A.q.fresh = true; hero.A.q.fresh = true; hero.A.y = null; H.held = false;
  document.body.classList.toggle('cave', c); document.body.classList.toggle('colony', !c);
  for (const i of ['col', 'energia', 'aim', 'keys', 'touch']) $(i).hidden = !c; for (const i of ['res', 'sotto', 'tags']) $(i).hidden = c;
  $('swap').innerHTML = ico(c ? 'colonia' : mondo > 1 ? 'freddo' : 'caverne') + '<span>' + (mondo > 1 ? c ? 'Vai alla colonia' : 'Torna su Nivalis' : c ? 'Sali alla colonia' : 'Scendi nelle caverne') + '</span><kbd>V</kbd>'; firing = false; C.plan = null; mostraGhost(); scegli(null); resize();
  if (insegna()) { sayT = 0; $('msg').hidden = true; } else { const s = benvenuta(c); if (s) say(s, 6); else { sayT = 0; $('msg').hidden = true; } }
}
function swap() { if (SF.on || trans > 0 || C.over || !$('win').hidden) return; if (document.pointerLockElement) document.exitPointerLock(); $('epoch').hidden = true; trans = .001; swapped = false; }
const ways = [['militare', '#2546c7', 'Un bastione pesante protegge la colonia. Le truppe resistono la metà in più.'], ['scientifica', '#8fdde8', 'Un osservatorio studia il pianeta. Gli estrattori rendono la metà in più.'], ['simbiosi', '#e8503f', 'Un germoglio alieno cresce nella base. Un ragno su quattro non attacca più.']];
$('ways').innerHTML = ways.map(([k, c, d]) => `<button data-k="${k}" style="--k:${c}">${foto(k + 1)}<b>Via ${k == 'simbiosi' ? 'della simbiosi' : k}</b><span>${d}</span></button>`).join('');
function evolve(k) { if (!terraMia()) { $('epoch').hidden = true; return comanda('evolvi', k); } rafforza(() => { C.era = 2; C.way = k; }); place(k, 2, -13); $('epoch').hidden = true; H.caldo = true; evo(); trillo(); annuncia(`La colonia entra nella seconda epoca, via ${k}. La reliquia si è accesa: il tuo raggio ora brucia le membrane e colpisce il doppio.`, 9); }
$('ways').onclick = e => { const b = e.target.closest('button'); if (b) evolve(b.dataset.k); };

/* ---------- vittoria e nuova partita ---------- */
const FINALI = { militare: 'Il bastione resta acceso, ma alle mura non bussa più nessuno.', scientifica: 'L’osservatorio ascolta il nido, e per la prima volta non risponde nulla.', simbiosi: 'Il germoglio mette radici dove c’era il nido.' };
function victory(fine) {   // fine: la conclusione scelta su Nivalis; senza, è la vittoria sulla Matriarca
  $('vinto').textContent = fine ? fine.titolo : 'La Matriarca è caduta'; $('stay').textContent = fine ? 'Resta a esplorare' : 'Continua: c’è un segnale';
  if (document.pointerLockElement) document.exitPointerLock(); for (const k in keys) keys[k] = false; firing = false; const s = Math.floor(stats.t), posto = registra(), righe = [['Punteggio', migliaia(punteggio()) + (posto ? `, ${posto}° posto` : '')], ['Durata', `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`], ['Ondate respinte', stats.waves], ['Ragni abbattuti', stats.kills], ['Soldati caduti', stats.lost], ['Volte in cui sei caduta', stats.falls], ['Via della colonia', C.way || 'nessuna']];
  $('fine').textContent = fine ? fine.chiude : (FINALI[C.way] || 'La colonia può finalmente crescere.') + ' Dal fondo della sala, però, qualcuno sta trasmettendo.'; $('conti').innerHTML = righe.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); $('win').hidden = false; mandaPunteggi(); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(1.6, .12, f, f, 'sine'), i * 170));
}
function newGame() {
  DU.nuova = true;
  for (const c of corpses) releaseSpider(c); corpses.length = 0; for (const sc of [cave, land]) { sc.fx.list.length = 0; for (const q of sc.fx.puffs) q.s.visible = false; }
  resetCave(); resetLand(); dimentica(); resetObiettivi(); resetGuida(imparata() ? LEZIONI.length : 0); $('win').hidden = $('over').hidden = $('epoch').hidden = true; trans = 0; swapped = false; tanks(); evo(); setView('cave');
}
$('again2').onclick = () => { cancella(); newGame(); }; $('stay').onclick = () => { $('win').hidden = true; say(mondo > 1 ? 'Puoi restare quanto vuoi. Dalla pausa puoi provare la sfida a ondate.' : 'In fondo alla sala si è acceso un portale. Raggiungilo per seguire il segnale.', 8); };
$('def').onclick = swap;
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, audio, true);   // su telefono vale solo il momento in cui il dito si stacca
$('swap').onclick = e => { e.currentTarget.blur(); swap(); };
const ray = new T.Raycaster(), flat = new T.Plane(V(0, 1, 0), 0), at = (x, y) => { ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return ray.ray.intersectPlane(flat, V(0, 0, 0)); };
const order = (p, s = crew.filter(u => u.sel)) => { if (!terraMia() && s.length) comanda('ordine', s.map(u => u.id), p.x, p.z); const w = Math.ceil(Math.sqrt(s.length)); s.forEach((u, i) => { u.va = null; u.tx = clamp(p.x + (i % w - (w - 1) / 2) * 1.8, -CAMPO, CAMPO); u.tz = clamp(p.z + (Math.floor(i / w) - (w - 1) / 2) * 1.8, -CAMPO, CAMPO); }); if (s.length) fatto(2), burst(land, { x: p.x, y: .3, z: p.z }, { n: 10, c: COL.ice, k: 2, sp: 3, up: 2, size: .06, life: .45, g: 4 }); };
const cv = $('c'), ptr = new Map(); let drag = null, pinch = 0, dito = null, giro = 0;   // dito: quello che tiene premuto Spara    giro: ultimo scatto della rotella
const locked = () => document.pointerLockElement == cv;
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  if (document.activeElement != document.body) document.activeElement.blur(); ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (view == 'cave') { if (e.pointerType == 'mouse') { if (!locked()) { try { cv.requestPointerLock()?.catch?.(() => {}); } catch { } } if (e.button == 2) lancia(); else firing = e.button == 0; } return; }
  if (e.button == 2) { const p = at(e.clientX, e.clientY); C.plan ? annulla() : p && order(p); return; }
  drag = { x: e.clientX, y: e.clientY, touch: e.pointerType != 'mouse', moved: false };
});
addEventListener('pointermove', e => {
  if (view == 'cave') { const q = ptr.get(e.pointerId), l = locked(); if (l || q) { if (q && q[2]) { const x = e.clientX - q[0], y = e.clientY - q[1], m = Math.hypot(x, y); if (m < 7) return; q[0] += x / m * 7; q[1] += y / m * 7; } const dx = l ? e.movementX : e.clientX - q[0], dy = l ? e.movementY : e.clientY - q[1], k = (e.pointerType == 'mouse' ? .0024 : .006) * imp.vista / 100; H.yaw -= dx * k; H.pitch = clamp(H.pitch - dy * k, -.9, .7); if (q) ptr.set(e.pointerId, [e.clientX, e.clientY]); } return; }
  if (C.plan && e.target == cv && e.pointerType == 'mouse') { const p = at(e.clientX, e.clientY); if (p) mostraGhost(p.x, p.z); }
  if (!drag) return; const q = ptr.get(e.pointerId); if (!q) return; ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size == 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) C.d = clamp(C.d * pinch / d, 20, 70); pinch = d; drag.moved = true; return; }
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) drag.moved = true;
  if (drag.touch) { const k = C.d / innerHeight * .9; C.tx -= (e.clientX - q[0]) * k; C.tz -= (e.clientY - q[1]) * k * 1.2; }
  else if (drag.moved && !C.plan) Object.assign($('box').style, { left: Math.min(drag.x, e.clientX) + 'px', top: Math.min(drag.y, e.clientY) + 'px', width: Math.abs(e.clientX - drag.x) + 'px', height: Math.abs(e.clientY - drag.y) + 'px' }), $('box').hidden = false;
});
const scr = (x, y, z) => { const p = V(x, y, z).project(cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
function up(e) {
  ptr.delete(e.pointerId); if (ptr.size < 2) pinch = 0; if (e.pointerType == 'mouse' || e.pointerId == dito) { firing = false; dito = null; } $('box').hidden = true; const d = drag; if (!d || ptr.size) return; drag = null; if (view != 'colony' || e.type == 'pointercancel') return;
  const p = at(e.clientX, e.clientY); if (C.plan) { if (p && !(d.touch && d.moved)) buildAt(p); return; }
  if (d.moved) { if (d.touch) return; const [x0, x1] = [d.x, e.clientX].sort((a, b) => a - b), [y0, y1] = [d.y, e.clientY].sort((a, b) => a - b); crew.forEach(u => { const [x, y] = scr(u.x, .8, u.z); u.sel = x >= x0 && x <= x1 && y >= y0 && y <= y1; }); return; }
  if (!p) return; if (Math.hypot(p.x - shaft.x, p.z - shaft.z) < 3) return tappa()?.id == 'pozzo' && pronto('orbita') ? plan('orbita') : swap(); const u = near(p, crew, 1.6); if (u) return crew.forEach(o => o.sel = o == u || d.touch && o.sel); const q = edificioIn(e.clientX, e.clientY); if (q) scegli(q == scelto ? null : q); else { if (scelto) scegli(null); if (!crew.some(o => o.sel)) crew.forEach(o => o.sel = true); order(p); }
}
addEventListener('pointerup', up); addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); if (view == 'cave' && !fermo && e.deltaY && e.timeStamp - giro > 180) { giro = e.timeStamp; scorri(Math.sign(e.deltaY)); } if (view == 'colony') C.d = clamp(C.d * (1 + e.deltaY * .001), 20, 70); }, { passive: false });
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey) return; const onBtn = document.activeElement?.tagName == 'BUTTON'; if (e.code == 'KeyV' && !e.repeat) return swap(); if (e.code == 'Escape') { const chiusa = !$('epoch').hidden; $('epoch').hidden = true; if (C.plan) annulla(); else if (scelto) scegli(null), hud(); else if (view == 'colony' && crew.some(u => u.sel)) crew.forEach(u => u.sel = false); else if (!chiusa) pausa(); if (fermo) return; } keys[e.code] = true; if (e.code == 'Space' && !onBtn) { e.preventDefault(); if (view == 'cave' && !e.repeat) jump(); } if (e.code == 'KeyF' && view == 'cave') shoot(); if (e.code == 'KeyE' && view == 'cave' && !e.repeat) lancia(); if ((e.code == 'KeyC' || e.code.startsWith('Shift')) && view == 'cave' && !e.repeat) scatta(); if (e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.code] = false; if (e.code == 'Space') H.held = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; firing = false; });
const st = $('stick'), nub = st.firstElementChild; let sid = null;
const mv = e => { const r = st.getBoundingClientRect(); const c = r.width / 2; let x = (e.clientX - r.left - c) / (c * .8), y = (e.clientY - r.top - c) / (c * .8); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; nub.style.transform = `translate(${x * c * .58}px,${y * c * .58}px)`; };
st.onpointerdown = e => { sid = e.pointerId; st.setPointerCapture(sid); mv(e); }; st.onpointermove = e => { if (e.pointerId == sid) mv(e); }; st.onpointerup = st.onpointercancel = () => { sid = null; stick.x = stick.y = 0; nub.style.transform = ''; };
/* i pulsanti di destra sono anche una leva di mira: si preme e si trascina. Il terzo valore vuol dire che il dito non si è ancora mosso davvero */
const mirando = e => ptr.set(e.pointerId, [e.clientX, e.clientY, true]);
$('jump').onpointerdown = e => { mirando(e); jump(); }; $('hook').onpointerdown = e => { mirando(e); lancia(); }; $('hook').oncontextmenu = $('schiva').oncontextmenu = e => e.preventDefault(); $('schiva').onpointerdown = e => { mirando(e); scatta(); }; $('fire').onpointerdown = e => { e.stopPropagation(); mirando(e); dito = e.pointerId; firing = true; if (coarse && sayT <= 0 && !impara()) tell('mira', 'Tieni premuto Spara e trascina il dito: miri mentre corri.', 6); }; $('fire').oncontextmenu = $('jump').oncontextmenu = e => e.preventDefault();

$('tags').innerHTML = ['Colonia', 'Pozzo delle caverne', 'Nido dello sciame', ...LUOGHI.map(() => 'Segnale sconosciuto'), ...COVI.map(() => 'Covo')].map(s => `<span class="tag">${s}</span>`).join(''); const tags = [[0, 7.6, 0], [shaft.x, 2.6, shaft.z], [nest.x, 5.4, nest.z], ...LUOGHI.map((q, i) => [q.x, 5, q.z, () => PA.luoghi.has(i)]), ...COVI.map(c => [c.x, 5.6, c.z, () => !c.vivo || coperto(c.x, c.z)])];   // il quarto valore: quando non si mostra
/* con il radar si vedono i ragni della prossima ondata */
let arrivo = '';
function mostraArrivo() {
  const si = ritardo() > 0 && !Q.won, k = si ? `${C.n} ${C.way} ${imp.livello}` : ''; $('arrivo').hidden = !si; document.body.classList.toggle('vede', si); if (k == arrivo) return; arrivo = k; if (!si) return;
  const n = {}; for (const q of swarm(C.n + 1)) n[q] = (n[q] || 0) + 1; $('arrivo').innerHTML = Object.entries(n).map(([q, c]) => `<span role="img" aria-label="${c} ${SPECIE[q].nome}">${foto(q)}${c}</span>`).join('');
}
function hud() {
  const at = C.alarm > 0; $('alarm').hidden = view != 'cave' || !at; if (at && view == 'cave' && !C.rang) { tone(.5, .2, 620, 410, 'square'); setTimeout(() => tone(.5, .2, 620, 410, 'square'), 600); } C.rang = at; compito(); mostraGuida(); scrivi($('quantaC'), `${Math.ceil(C.hp)}%`); $('barraC').style.width = C.hp + '%'; $('col').classList.toggle('poca', C.hp < 35 || at); $('inMano').hidden = view != 'cave' || coarse || AR.mie.length < 2; if ($('inMano').dataset.k != AR.arma) { $('inMano').dataset.k = AR.arma; $('inMano').innerHTML = ico(AR.arma) + `<span>${ARMI[AR.arma].nome}</span>`; }
  const boss = view == 'cave' && (Q.on && queen || PN.capo); $('boss').hidden = !boss; document.body.classList.toggle('fight', !!boss); if (boss) { if ($('nomeB').textContent != boss.s.nome) { $('nomeB').textContent = boss.s.nome; $('boss').setAttribute('aria-label', `Vita: ${boss.s.nome}`); } const k = clamp(boss.hp / boss.s.vita, 0, 1); $('vita').style.width = k * 100 + '%'; $('boss').setAttribute('aria-valuenow', Math.round(k * 100)); }
  $('freddo').hidden = view != 'cave' || mondo == 1; $('brina').style.opacity = view == 'cave' && mondo > 1 ? PN.freddo ** 2 : 0; if (mondo > 1) { $('gelo').style.width = PN.freddo * 100 + '%'; $('freddo').classList.toggle('male', PN.freddo > .75); } mostraPericolo(); if (view == 'cave') mostraMeta(); $('hook').hidden = !H.rampino; $('hook').classList.toggle('pronto', !!H.gancio); if (view == 'cave') return;
  const quando = Number.isFinite(C.wave) ? ` in <b>${minuti(Math.ceil(C.wave / (1 - ritardo() / 100)))}</b>` : '';
  $('res').innerHTML = `<span>Cristalli <b>${Math.floor(C.ore)}</b> <em>+${virgola(rendita().toFixed(1))} al s</em></span><span>Truppe <b>${crew.length}</b>${fuori() ? ` <em>+${fuori()} via</em>` : ''}</span><span>Colonia <b>${Math.round(C.hp)}%</b></span>${Q.won ? '' : `<span>Ondata ${C.n + 1}${quando}</span>`}`;
  mostraArrivo(); pannello(); mostraMeta();
}
/* iPhone: il gesto per ingrandire va fermato anche qui, perché il telefono può ignorare quanto scritto nella pagina */
for (const e of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(e, x => x.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
