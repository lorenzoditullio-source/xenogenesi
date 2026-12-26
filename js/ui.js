// Interfaccia: messaggi, comandi da tastiera, mouse e tocco, mappa

let view = 'cave', trans = 0, swapped = false, sayT = 0;
const tanks = () => { $('tanks').innerHTML = Array.from({ length: massimo() }, (_, i) => `<i style="--f:${clamp(H.hp - i, 0, 1) * 100}%"></i>`).join(''); $('tanks').setAttribute('aria-label', `Energia ${H.hp} su ${massimo()}`); };
function say(s, t = 4.5) { $('meta').hidden = true; $('msg').textContent = s; $('msg').hidden = false; sayT = t; }
function evo() { const b = $('evo'); b.disabled = !H.relic || C.era > 1; b.textContent = C.era > 1 ? `Epoca 2, via ${C.way}` : H.relic ? 'Scegli la nuova epoca' : 'Nuova epoca: serve una reliquia'; }
function setView(v) {
  view = v; const c = v == 'cave'; cave.hidden = !c; land.hidden = c;
  /* la scena che torna visibile riappoggia piedi e zampe dove si trovano ora i corpi */
  for (const b of c ? bugs : foes) replant(b); if (queen) replant(queen); for (const u of crew) u.g.A.q.fresh = true; hero.A.q.fresh = true; hero.A.y = null; H.held = false;
  document.body.classList.toggle('cave', c); document.body.classList.toggle('colony', !c);
  for (const i of ['col', 'tanks', 'aim', 'keys', 'touch']) $(i).hidden = !c; for (const i of ['res', 'cmd', 'tags']) $(i).hidden = c;
  $('swap').innerHTML = (mondo > 1 ? c ? 'Vai alla colonia' : 'Torna su Nivalis' : c ? 'Sali alla colonia' : 'Scendi nelle caverne') + '<kbd>V</kbd>'; firing = false; C.plan = null; mostraGhost(); resize();
  say(c ? (mondo > 1 ? 'Il freddo non aspetta: resta vicino ai fuochi.' : Q.won ? 'La grotta è silenziosa.' : Q.on ? 'La Matriarca non se n’è andata.' : H.open ? 'La Matriarca ti aspetta oltre la membrana.' : H.relic ? 'Spara alla membrana corallo in fondo alla grotta.' : 'Supera l’acido e raggiungi la reliquia. Guarda anche il soffitto.') : Q.won ? 'Lo sciame si è spento. La colonia può crescere in pace.' : coarse ? 'Trascina il dito per spostare la vista.' : 'Clicca il terreno per mandarci la squadra. WASD sposta la vista, la rotella la avvicina.', 6);
}
function swap() { if (trans > 0 || C.over || !$('win').hidden) return; if (document.pointerLockElement) document.exitPointerLock(); $('epoch').hidden = true; trans = .001; swapped = false; }
const ways = [['militare', '#2546c7', 'Un bastione pesante protegge la colonia. Le truppe resistono la metà in più.'], ['scientifica', '#8fdde8', 'Un osservatorio studia il pianeta. Gli estrattori rendono la metà in più.'], ['simbiosi', '#e8503f', 'Un germoglio alieno cresce nella base. Un ragno su quattro non attacca più.']];
$('ways').innerHTML = ways.map(([k, c, d]) => `<button data-k="${k}" style="--k:${c}"><b>Via ${k == 'simbiosi' ? 'della simbiosi' : k}</b>${d}</button>`).join('');
function evolve(k) { C.era = 2; C.way = k; place(k, 2, -13); if (k == 'militare') crew.forEach(u => u.hp *= 1.5); $('epoch').hidden = true; evo(); say(`La colonia entra nella seconda epoca, via ${k}.`); }
$('ways').onclick = e => { const b = e.target.closest('button'); if (b) evolve(b.dataset.k); };
$('again').onclick = retry;

/* ---------- vittoria e nuova partita ---------- */
const FINALI = { militare: 'Il bastione resta acceso, ma alle mura non bussa più nessuno.', scientifica: 'L’osservatorio ascolta il nido, e per la prima volta non risponde nulla.', simbiosi: 'Il germoglio mette radici dove c’era il nido.' };
function victory(fine) {   // fine: la conclusione scelta su Nivalis; senza, è la vittoria sulla Matriarca
  $('vinto').textContent = fine ? fine.titolo : 'La Matriarca è caduta'; $('stay').textContent = fine ? 'Resta a esplorare' : 'Continua: c’è un segnale';
  if (document.pointerLockElement) document.exitPointerLock(); for (const k in keys) keys[k] = false; firing = false; const s = Math.floor(stats.t), righe = [['Durata', `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`], ['Ondate respinte', stats.waves], ['Ragni abbattuti', stats.kills], ['Soldati caduti', stats.lost], ['Volte in cui sei caduta', stats.falls], ['Via della colonia', C.way || 'nessuna']];
  $('fine').textContent = fine ? fine.chiude : (FINALI[C.way] || 'La colonia può finalmente crescere.') + ' Dal fondo della sala, però, qualcuno sta trasmettendo.'; $('conti').innerHTML = righe.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); $('win').hidden = false; [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(1.6, .12, f, f, 'sine'), i * 170));
}
function newGame() {
  for (const c of corpses) releaseSpider(c); corpses.length = 0; for (const sc of [cave, land]) { sc.fx.list.length = 0; for (const q of sc.fx.puffs) q.s.visible = false; }
  resetCave(); resetLand(); $('win').hidden = $('over').hidden = $('epoch').hidden = true; trans = 0; swapped = false; tanks(); evo(); setView('cave');
}
$('again2').onclick = () => { cancella(); newGame(); }; $('stay').onclick = () => { $('win').hidden = true; say(mondo > 1 ? 'Nivalis è silenziosa. Puoi restare quanto vuoi.' : 'In fondo alla sala si è acceso un portale. Raggiungilo per seguire il segnale.', 8); };
$('evo').onclick = () => $('epoch').hidden = false; $('def').onclick = swap;
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, audio, true);   // su telefono vale solo il momento in cui il dito si stacca
$('swap').onclick = e => { e.currentTarget.blur(); swap(); };
/* ---------- costruire e guida ---------- */
const PREZZI = { bEx: 75, bTu: 100, bSo: 50 }, manca = c => Math.ceil(c - C.ore), poveri = c => say(`Ti ${manca(c) == 1 ? 'manca' : 'mancano'} ${manca(c)} cristalli. Li raccolgono gli estrattori: aspetta un po’.`);
const annulla = () => { C.plan = null; mostraGhost(); };
const plan = (k, c) => () => {
  if (C.plan?.k == k) return annulla(); if (C.ore < c) return poveri(c); const m = consiglia(k); C.plan = { k, c, ...m }; $('msg').hidden = true; sayT = 0;
  /* porta in vista il punto consigliato, sopra i pulsanti */
  if (m) { const w = Math.min(cam.aspect, 1.6) * C.d * .2, h = C.d * .16; C.tx = clamp(C.tx, m.x - w, m.x + w); C.tz = clamp(C.tz, m.z - h * .4, m.z + h); }
  mostraGhost(m?.x ?? C.tx, m?.z ?? C.tz);
};
$('no').onclick = annulla; $('qui').onclick = () => { if (C.plan) buildAt(C.plan); }; $('qui').onpointerenter = () => { if (C.plan?.x !== undefined) mostraGhost(C.plan.x, C.plan.z); };
const PASSI = [
  ['bTu', 'Premi Torretta: spara da sola ai ragni che si avvicinano.'],
  ['bSo', 'Premi Soldato: esce dalla caserma e si unisce alla squadra.'],
  ['', coarse ? 'Tocca il terreno: la squadra ci va e spara da sola.' : 'Clicca sul terreno: la squadra ci va e spara da sola.'],
];
let passo = 0; const fatto = i => { if (passo != i) return; passo++; if (passo == PASSI.length) say('Ora sai difendere la colonia. Manda la squadra verso i segnali sulla mappa, oppure scendi a cercare la reliquia.', 8); hud(); };
$('chiudi').onclick = () => { passo = PASSI.length; hud(); };
$('bEx').onclick = plan('extractor', 75); $('bTu').onclick = plan('turret', 100);
$('bSo').onclick = () => { if (crew.length >= 40) return say('La caserma è piena: massimo 40 soldati.'); if (C.ore < 50) return poveri(50); C.ore -= 50; const n = crew.length, mx = crew.reduce((s, u) => s + u.tx, 0) / n, mz = crew.reduce((s, u) => s + u.tz, 0) / n, u = recruit(-11 + Math.random() * 2, 9.5);
  u.tx = n ? mx + Math.random() * 4 - 2 : -9 + Math.random() * 5; u.tz = n ? mz + Math.random() * 4 - 2 : 9; u.sel = true; say('Nuovo soldato: esce dalla caserma e raggiunge la squadra.'); fatto(1); };

const ray = new T.Raycaster(), flat = new T.Plane(V(0, 1, 0), 0), at = (x, y) => { ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return ray.ray.intersectPlane(flat, V(0, 0, 0)); };
const order = p => { const s = crew.filter(u => u.sel), w = Math.ceil(Math.sqrt(s.length)); s.forEach((u, i) => { u.tx = clamp(p.x + (i % w - (w - 1) / 2) * 1.8, -CAMPO, CAMPO); u.tz = clamp(p.z + (Math.floor(i / w) - (w - 1) / 2) * 1.8, -CAMPO, CAMPO); }); if (s.length) fatto(2), burst(land, { x: p.x, y: .3, z: p.z }, { n: 10, c: COL.ice, k: 2, sp: 3, up: 2, size: .06, life: .45, g: 4 }); };
function buildAt(p) {
  const { k, c } = C.plan, no = vieta(k, p.x, p.z); if (no) { mostraGhost(p.x, p.z); return say(no); } if (C.ore < c) { annulla(); return poveri(c); }
  C.ore -= c; place(k, p.x, p.z); annulla(); say(k == 'turret' ? 'Torretta in arrivo: sparerà da sola ai ragni vicini.' : 'Estrattore in arrivo: avrai più cristalli.'); if (k == 'turret') fatto(0);
}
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
  if (!p) return; if (Math.hypot(p.x - shaft.x, p.z - shaft.z) < 3) return swap(); const u = near(p, crew, 1.6); if (u) crew.forEach(o => o.sel = o == u || d.touch && o.sel); else { if (!crew.some(o => o.sel)) crew.forEach(o => o.sel = true); order(p); }
}
addEventListener('pointerup', up); addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); if (view == 'cave' && !fermo && e.deltaY && e.timeStamp - giro > 180) { giro = e.timeStamp; scorri(Math.sign(e.deltaY)); } if (view == 'colony') C.d = clamp(C.d * (1 + e.deltaY * .001), 20, 70); }, { passive: false });
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey) return; const onBtn = document.activeElement?.tagName == 'BUTTON'; if (e.code == 'KeyV' && !e.repeat) return swap(); if (e.code == 'Escape') { const chiusa = !$('epoch').hidden; $('epoch').hidden = true; if (C.plan) annulla(); else if (view == 'colony' && crew.some(u => u.sel)) crew.forEach(u => u.sel = false); else if (!chiusa) pausa(); if (fermo) return; } keys[e.code] = true; if (e.code == 'Space' && !onBtn) { e.preventDefault(); if (view == 'cave' && !e.repeat) jump(); } if (e.code == 'KeyF' && view == 'cave') shoot(); if (e.code == 'KeyE' && view == 'cave' && !e.repeat) lancia(); if (e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.code] = false; if (e.code == 'Space') H.held = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; firing = false; });
const st = $('stick'), nub = st.firstElementChild; let sid = null;
const mv = e => { const r = st.getBoundingClientRect(); const c = r.width / 2; let x = (e.clientX - r.left - c) / (c * .8), y = (e.clientY - r.top - c) / (c * .8); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; nub.style.transform = `translate(${x * c * .58}px,${y * c * .58}px)`; };
st.onpointerdown = e => { sid = e.pointerId; st.setPointerCapture(sid); mv(e); }; st.onpointermove = e => { if (e.pointerId == sid) mv(e); }; st.onpointerup = st.onpointercancel = () => { sid = null; stick.x = stick.y = 0; nub.style.transform = ''; };
/* i pulsanti di destra sono anche una leva di mira: si preme e si trascina. Il terzo valore vuol dire che il dito non si è ancora mosso davvero */
const mirando = e => ptr.set(e.pointerId, [e.clientX, e.clientY, true]);
$('jump').onpointerdown = e => { mirando(e); jump(); }; $('hook').onpointerdown = e => { mirando(e); lancia(); }; $('hook').oncontextmenu = e => e.preventDefault(); $('fire').onpointerdown = e => { e.stopPropagation(); mirando(e); dito = e.pointerId; firing = true; if (coarse && sayT <= 0) tell('mira', 'Tieni premuto Spara e trascina il dito: miri mentre corri.', 6); }; $('fire').oncontextmenu = $('jump').oncontextmenu = e => e.preventDefault();

$('tags').innerHTML = ['Colonia', 'Pozzo delle caverne', 'Nido dello sciame', ...LUOGHI.map(() => 'Segnale sconosciuto')].map(s => `<span class="tag">${s}</span>`).join(''); const tags = [[0, 7.6, 0], [shaft.x, 2.6, shaft.z], [nest.x, 5.4, nest.z], ...LUOGHI.map(q => [q.x, 5, q.z])];
const m2 = $('mm').getContext('2d'), SCALA = 146 / (CAMPO + 3);   // punti della mappa per metro, in superficie
function mini() {
  const c = m2; c.fillStyle = view == 'cave' ? '#12302f' : '#c9785f'; c.fillRect(0, 0, 300, 300);
  if (view == 'cave' && mondo > 1) return miniNivalis(c);
  if (view == 'cave') {   // la grotta dall'alto, larga quanto è davvero: 9 metri per tratto. Nelle caverne enormi la mappa scorre con l'esploratrice
    c.save(); if (H.q?.grande) c.translate(-H.p.x * 4, 0);
    const Y = z => 292 - (8 - z) * 2.5; for (let i = 0; i < 13; i++) { c.fillStyle = H.seen.has(i) ? '#2546c7' : '#2c5452'; const w = cR(3.5 - i * 9) * 6.4; c.fillRect(150 - w / 2, Y(-1 - i * 9), w, 20); }
    for (const q of STANZE) if (q.piena || q.grande && q.porta) { c.fillStyle = H.q == q ? '#2546c7' : '#2c5452'; if (q.grande) { for (let u = 0; u < q.L - 2; u += 2) { const x = q.s * (q.x0 + u + 1), w = q.w(u + 1) * 2.5; c.fillRect(150 + x * 4 - 4.5, Y(q.z0) - w, 9, w * 2); } continue; } const a = cR(q.z0) * 3.2 - 2, b = (q.x0 + q.L - 2) * 4; c.fillRect(150 + (q.s > 0 ? a : -b), Y(q.z0) - q.W * 2.2, b - a, q.W * 4.4); }
    const dot = (x, z, r, k) => { c.fillStyle = k; c.beginPath(); c.arc(150 + x * 4, Y(z), r, 0, 7); c.fill(); }; c.fillStyle = '#d4f03c'; c.fillRect(112, Y(-30), 76, 9); MESSAGGI.forEach((m, i) => { if (nota(m, i) && (m.stanza === undefined || STANZE[m.stanza].piena)) dot(m.x, m.z, 5, '#f1eadb'); }); if (!H.relic) dot(0, -47, 9, '#bdf6ff'); const meta = !H.relic ? null : !H.rampino ? STANZE[0] : !H.tuta ? STANZE[1] : !H.celle ? STANZE[2] : null; if (meta) dot(meta.s * (H.q == meta ? meta.x0 + meta.L - 6 : meta.x0), meta.z0, 9, '#bdf6ff'); if (gate < .5) { c.fillStyle = '#ff5f4a'; c.fillRect(118, Y(-63), 64, 6); } casseIn().forEach(b => dot(b.x, b.z, 6, '#ffc27a')); for (const q of STANZE) if (q.grande && q.porta && !preso(q.n)) dot(q.dono.x, q.dono.z, 9, '#bdf6ff'); if (queen && H.open >= 1) dot(queen.x, queen.z, 15, '#ff5f4a');
    const y = Y(H.p.z), x = 150 + H.p.x * 4; c.fillStyle = '#f1eadb'; c.save(); c.translate(x, y); c.rotate(-H.yaw); c.beginPath(); c.moveTo(0, -14); c.lineTo(10, 10); c.lineTo(-10, 10); c.fill(); c.restore(); c.restore(); return;
  }
  const P = v => 150 + v * SCALA, d = (l, k, s) => { c.fillStyle = k; for (const o of l) c.fillRect(P(o.x) - s / 2, P(o.z) - s / 2, s, s); };
  c.fillStyle = '#1f8f9a'; for (const [x, z] of vene) { c.beginPath(); c.arc(P(x), P(z), 8, 0, 7); c.fill(); } c.fillStyle = '#7d4540'; for (const q of ROCCE) { c.beginPath(); c.arc(P(q.x), P(q.z), q.r * SCALA, 0, 7); c.fill(); } LUOGHI.forEach((q, i) => { const si = PA.luoghi.has(i); c.fillStyle = si ? '#a05a4a' : '#ffe9b0'; c.beginPath(); c.arc(P(q.x), P(q.z), si ? 6 : 9, 0, 7); c.fill(); });
  d([nest], '#4a2342', 22); d(sites, '#f1eadb', 12); d([shaft], '#d4f03c', 11); d(crew, '#2546c7', 8); d(foes, '#4a2342', 8); c.strokeStyle = '#f1eadb'; c.lineWidth = 3; const w = C.d * SCALA * Math.min(cam.aspect, 1.6) * .75, h = C.d * SCALA * .78; c.strokeRect(P(C.tx) - w / 2, P(C.tz) - h / 2, w, h);
}
$('mm').onpointerdown = e => { if (view == 'cave') return; const r = $('mm').getBoundingClientRect(); C.tx = ((e.clientX - r.left) / r.width * 300 - 150) / SCALA; C.tz = ((e.clientY - r.top) / r.height * 300 - 150) / SCALA; };
function hud() {
  const at = C.alarm > 0; $('alarm').hidden = view != 'cave' || !at; if (at && view == 'cave' && !C.rang) { tone(.5, .2, 620, 410, 'square'); setTimeout(() => tone(.5, .2, 620, 410, 'square'), 600); } C.rang = at; $('col').innerHTML = `Colonia <b>${Math.ceil(C.hp)}%</b>` + (AR.mie.length > 1 && !coarse ? `<br>Arma <b>${ARMI[AR.arma].nome}</b>` : '');
  const boss = view == 'cave' && (Q.on && queen || PN.capo); $('boss').hidden = !boss; document.body.classList.toggle('fight', !!boss); if (boss) { if ($('nomeB').textContent != boss.s.nome) { $('nomeB').textContent = boss.s.nome; $('boss').setAttribute('aria-label', `Vita: ${boss.s.nome}`); } const k = clamp(boss.hp / boss.s.vita, 0, 1); $('vita').style.width = k * 100 + '%'; $('boss').setAttribute('aria-valuenow', Math.round(k * 100)); }
  $('freddo').hidden = view != 'cave' || mondo == 1; $('brina').style.opacity = view == 'cave' && mondo > 1 ? PN.freddo ** 2 : 0; if (mondo > 1) { $('gelo').style.width = PN.freddo * 100 + '%'; $('freddo').classList.toggle('male', PN.freddo > .75); } if (view == 'cave') mostraMeta(); $('hook').hidden = !H.rampino; $('hook').classList.toggle('pronto', !!H.gancio); if (view == 'cave') return; const n = crew.filter(u => u.sel);
  $('res').innerHTML = [['Cristalli', Math.floor(C.ore)], ['Truppe', crew.length], ['Epoca', C.era], ['Colonia', Math.round(C.hp) + '%']].map(([a, b]) => `<span>${a} <b>${b}</b></span>`).join('');
  const k = C.plan?.k, g = !k && !Q.won && PASSI[passo]; $('guida').hidden = !g; if (g) { const t = `${passo + 1} di ${PASSI.length}. ${g[1]}`; if ($('passo').textContent != t) $('passo').textContent = t; } $('sel').hidden = !!g;
  for (const i in PREZZI) { const b = $(i), c = PREZZI[i], no = C.ore < c, t = no ? `mancano ${manca(c)}` : `${c} cristalli`; b.classList.toggle('manca', no); b.classList.toggle('indica', !!g && g[0] == i); if (b.lastElementChild.textContent != t) b.lastElementChild.textContent = t; }
  $('evo').hidden = !!k; $('posa').hidden = !k; mostraMeta();
  $('sel').textContent = k ? ghost.ok ? `${k == 'turret' ? 'Torretta: il cerchio è la zona che difende' : 'Estrattore: va dentro un cerchio azzurro'}. ${coarse ? 'Tocca' : 'Clicca'} il terreno per ${k == 'turret' ? 'metterla' : 'metterlo'} dove vuoi.` : ghost.perche : n.length ? `Squadra: ${n.filter(u => !u.big).length} fanti, ${n.filter(u => u.big).length} camminatori` : 'Nessuna unità scelta: vanno tutte dove indichi';
  $('bEx').classList.toggle('on', k == 'extractor'); $('bTu').classList.toggle('on', k == 'turret');
}
/* iPhone: il gesto per ingrandire va fermato anche qui, perché il telefono può ignorare quanto scritto nella pagina */
for (const e of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(e, x => x.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
