// Il pannello della colonia: le caselle con le foto, la posa degli edifici, la scheda dell'edificio scelto, i poteri, la guida dei primi passi

/* ---------- caselle: una per ogni cosa che si può costruire o addestrare ---------- */
const CASELLE = { bEx: 'extractor', bTu: 'turret', bSo: 'fante', bIn: 'infermeria', bRa: 'radar', bMe: 'medico', bCa: 'camminatore', bMo: 'mortaio', bGe: 'gelo' };
const casella = (id, f, nome) => `<button id="${id}" class="casella">${foto(f)}<b>${nome}</b><small></small></button>`, cartellino = k => EDIFICI[k] || TRUPPE[k], prezzo = k => EDIFICI[k] ? EDIFICI[k].costo[0] : TRUPPE[k].costo;
$('lista').innerHTML = Object.entries(CASELLE).map(([i, k]) => casella(i, EDIFICI[k] ? k + 1 : k, cartellino(k).nome)).join('') + casella('evo', 'reliquia', 'Epoca');
$('poteri').innerHTML = casella('pSp', 'bussola', 'Esplora') + casella('pAi', 'armatura', 'Energia') + casella('pRi', 'squadra', 'Richiama') + Object.entries(POTERI).map(([k, w]) => casella('p' + k, k, w.nome)).join('');
const scrivi = (e, t) => { if (e.textContent != t) e.textContent = t; }, sottoscritta = (b, t) => scrivi(b.lastElementChild, t);   // il testo si tocca solo se cambia
const manca = c => Math.ceil(c - C.ore), poveri = c => say(`Ti ${manca(c) == 1 ? 'manca' : 'mancano'} ${manca(c)} cristalli. Li raccolgono gli estrattori: aspetta un po’.`);
const guarda = (x, z) => { const w = Math.min(cam.aspect, 1.6) * C.d * .2, h = C.d * .16; C.tx = clamp(C.tx, x - w, x + w); C.tz = clamp(C.tz, z - h * .4, z + h); };   // porta in vista un punto, sopra i pulsanti
const premi = k => { const no = bloccato(k); if (no) { say(no[1], 6); if (no[2]) scegli(no[2]); return; } if (TRUPPE[k]) addestra(k); else plan(k); };
for (const i in CASELLE) $(i).onclick = () => premi(CASELLE[i]);

/* ---------- posa di un edificio, o scelta del punto per un potere ---------- */
const annulla = () => { C.plan = null; mostraGhost(); hud(); };
function plan(k) {
  if (C.plan?.k == k) return annulla(); const c = POTERI[k] ? 0 : prezzo(k); if (C.ore < c) return poveri(c); const m = consiglia(k); C.plan = { k, c, ...m }; scegli(null); $('msg').hidden = true; sayT = 0; if (m) guarda(m.x, m.z); mostraGhost(m?.x ?? C.tx, m?.z ?? C.tz); hud();
}
$('no').onclick = annulla; $('qui').onclick = () => { if (C.plan?.x !== undefined) buildAt(C.plan); }; $('qui').onpointerenter = () => { if (C.plan?.x !== undefined) mostraGhost(C.plan.x, C.plan.z); };
function buildAt(p) {
  const { k, c } = C.plan; if (POTERI[k]) { annulla(); if (pronto(k)) usa(k, p); return; }
  const no = bloccato(k)?.[1] || vieta(k, p.x, p.z); if (no) { mostraGhost(p.x, p.z); return say(no); } if (C.ore < c) { annulla(); return poveri(c); }
  if (!terraMia()) { comanda('costruisci', k, p.x, p.z); say(`${EDIFICI[k].nome} in arrivo.`, 3); return annulla(); }
  C.ore -= c; place(k, p.x, p.z); say(`${EDIFICI[k].nome} in arrivo. ${EDIFICI[k].dice}`); if (k == 'turret') fatto(0); annulla();
}
function addestra(k) {
  const v = TRUPPE[k]; if (C.ore < v.costo) return poveri(v.costo); if (!terraMia()) { comanda('addestra', k); return say(v.dice); } arruola(k); say(v.dice); fatto(1); hud();
}

/* ---------- la scheda dell'edificio scelto ---------- */
let scelto = null; const anello = piatto(land, new T.RingGeometry(.975, 1, 72), new T.MeshBasicMaterial({ color: new T.Color(.6, 1.5, 1.8), side: 2, transparent: true, opacity: .75, depthWrite: false }), .23); anello.visible = false;
/* quello che si tocca: la vista attraversa un cono alto quanto l'edificio */
function edificioIn(x, y) {
  ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const { origin: o, direction: d } = ray.ray; let m = null, top = 1e9;
  for (const s of sites) { const h = EDIFICI[s.kind].alto; for (let i = 6; i >= 0; i--) { const q = h * i / 6, k = (q - o.y) / d.y; if (k < top && Math.hypot(o.x + d.x * k - s.x, o.z + d.z * k - s.z) < s.r * (1 - i / 6 * .5) + .3) { top = k; m = s; break; } } } return m;
}
function scegli(s) { scelto = s; if (s) { if (C.plan) annulla(); guarda(s.x, s.z); } scheda(); if (s) hud(); }
const speso = s => EDIFICI[s.kind].costo.slice(0, s.liv).reduce((a, b) => a + b, 0), rende = s => Math.round(speso(s) * .6 / 5) * 5, smontabile = s => sites.indexOf(s) > 3 && !!EDIFICI[s.kind].costo[0];
/* che cosa cambia salendo di livello: solo i valori che crescono; al massimo, tutti quelli che ha */
function valori(s) {
  const l = s.liv, e = EDIFICI[s.kind], su = l < MASSIMO; return Object.entries(VOCI).filter(([k]) => e[k] && Array.isArray(e[k]) && (su ? e[k][l] != e[k][l - 1] : e[k][l - 1])).map(([k, [nome, u]]) => `${nome} ${su ? virgola(e[k][l - 1]) + ' → ' : ''}<b>${virgola(e[k][su ? l : l - 1])}${u}</b>`)
    .map(t => `<span>${t}</span>`).concat(su && e.sblocca?.[l] ? [`<span class="apre">Sblocca ${e.sblocca[l]}</span>`] : []).join('');
}
function scheda() {
  const s = scelto; anello.visible = !!s; if (!s) return; const e = EDIFICI[s.kind], l = s.liv, su = l < MASSIMO; anello.position.set(s.x, .23, s.z); anello.scale.setScalar(val(s, 'portata') || s.r + .8);
  $('ritratto').innerHTML = foto(s.kind + Math.min(l + 1, MASSIMO)); $('chi').innerHTML = `${e.nome}<i role="img" aria-label="livello ${l} di ${MASSIMO}">${e.costo.map((_, i) => `<u class="${i < l ? 'si' : ''}"></u>`).join('')}</i>`; $('cosa').innerHTML = valori(s); const vie = !su && STRADE[s.kind]; $('scheda').classList.toggle('bivii', !!vie); $('dueVie').hidden = !vie; if (vie) Object.keys(vie).forEach((v, i) => { const b = $(['strA', 'strB'][i]); b.dataset.v = v; b.children[0].innerHTML = foto(v); b.children[1].textContent = vie[v].nome; b.children[2].textContent = vie[v].dice; }); $('serve').textContent = vie ? s.via ? 'Puoi cambiare strada quando vuoi.' : 'È al massimo: scegli una delle due strade.' : su && materiale(s.kind, l + 1)?.[1] || e.dice;
  $('bMigliora').hidden = !su; $('bSmonta').hidden = !smontabile(s); $('bSmonta').lastElementChild.textContent = `ridà ${rende(s)}`; $('bMigliora').firstChild.textContent = `Livello ${l + 1}`;
}
/* sale di livello: vero se c'erano i cristalli e il materiale che serve */
function sali(s) {
  const c = EDIFICI[s.kind].costo[s.liv], no = materiale(s.kind, s.liv + 1); if (c === undefined) return false; if (no) { say(no[1], 7); return false; } if (C.ore < c) { poveri(c); return false; } if (!terraMia()) { comanda('sali', chiS(s)); return true; } C.ore -= c; const fai = () => livella(s, s.liv + 1, true); s.kind == 'barracks' ? rafforza(fai) : fai(); const legame = intreccia();
  if (view == 'colony') { [330, 440, 660].forEach((f, i) => setTimeout(() => tone(.3, .1, f, f, 'triangle'), i * 90)); const n = EDIFICI[s.kind].sblocca?.[s.liv - 1]; const t = `${EDIFICI[s.kind].nome} al livello ${s.liv}.${n ? ` Ora hai ${n}.` : ''}`; legame ? annuncia(`${t} ${legame}`, 9) : say(t, n ? 6 : 4); } scheda(); hud(); return true;
}
function smonta(s) { if (!smontabile(s)) return; if (!terraMia()) { comanda('smonta', chiS(s)); return scegli(null); } const r = rende(s); C.ore += r; land.remove(s.g); sites.splice(sites.indexOf(s), 1); for (let i = 0; i < 6; i++) puffAt(land, s.x + Math.sin(i) * s.r * .6, .8, s.z + Math.cos(i) * s.r * .6, { c: land.dustC, size: 2.4, grow: 2, life: 1, o: .6 }); say(`${EDIFICI[s.kind].nome} smontato: hai ripreso ${r} cristalli.`); if (!scelto || scelto == s) scegli(null); hud(); }
$('bMigliora').onclick = () => { if (scelto) sali(scelto); }; $('bSmonta').onclick = () => { if (scelto) smonta(scelto); }; for (const id of ['strA', 'strB']) $(id).onclick = e => { if (scelto) prendiStrada(scelto, e.currentTarget.dataset.v); }; $('bVia').onclick = () => { scegli(null); hud(); };

/* ---------- poteri e squadra ---------- */
function usa(k, p) { if (!terraMia()) { comanda('usa', k, p?.x, p?.z); usati.add(k); return; } if (k == 'orbita') colpisci(p.x, p.z); else if (k == 'rinforzi') chiamaRinforzi(); else alzaScudo(); usati.add(k); hud(); }
for (const k in POTERI) $('p' + k).onclick = () => { if (!pronto(k)) return say(`${POTERI[k].nome}: pronto fra ${Math.ceil(PO[k])} secondi.`, 3); POTERI[k].mira ? plan(k) : usa(k); };
$('pRi').onclick = () => { crew.forEach(u => u.sel = true); order({ x: 8, z: -9.5 }); say('La squadra torna alla base.', 3); };

/* ---------- la guida dei primi tre passi ---------- */
const PASSI = [
  ['bTu', 'Premi Torretta: spara da sola ai ragni che si avvicinano.'],
  ['bSo', 'Premi Soldato: esce dalla caserma e si unisce alla squadra.'],
  ['', coarse ? 'Tocca il terreno: la squadra ci va e spara da sola.' : 'Clicca sul terreno: la squadra ci va e spara da sola.'],
];
let passo = 0; const imparaBase = () => passo < PASSI.length && !Q.won && !(H.relic && C.era < 2);   // chi arriva con la reliquia prima la accende, poi impara il resto
const fatto = i => { if (passo != i) return; passo++; if (passo == PASSI.length) say('Ora sai difendere la colonia. In alto trovi le missioni: una alla volta ti mostrano tutto il resto.', 8); hud(); };
$('chiudi').onclick = () => { passo = PASSI.length; hud(); };

/* ---------- la nuova epoca ---------- */
$('evo').onclick = () => { if (H.relic) $('epoch').hidden = false; else say('Per la nuova epoca serve la reliquia: è la luce in fondo alla grotta.', 6); };
function evo() { const b = $('evo'), si = H.relic && C.era < 2; b.hidden = C.era > 1; b.classList.toggle('chiusa', !si); b.classList.toggle('viva', si); sottoscritta(b, si ? 'scegli la via' : 'reliquia'); if (si) $('lista').prepend(b); else $('lista').append(b); }

/* ---------- a ogni aggiornamento ---------- */
/* sul telefono le caselle scorrono: quella in evidenza si porta in vista da sola, una volta */
let vista = '';
function porta(i) { if (i == vista || $('lista').hidden) return; vista = i; const l = $('lista'), b = i && $(i); if (b && b.parentElement == l) l.scrollLeft += b.getBoundingClientRect().left - l.getBoundingClientRect().left - (l.clientWidth - b.offsetWidth) / 2; }
const PLURALI = { fante: ['soldato', 'soldati'], medico: ['medico', 'medici'], camminatore: ['camminatore', 'camminatori'] };
const contate = l => Object.entries(PLURALI).map(([t, p]) => [l.filter(u => u.tipo == t).length, p]).filter(([n]) => n).map(([n, p]) => `${n} ${p[n > 1 ? 1 : 0]}`).join(', ');
const minuti = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function pannello() {
  if (scelto && !sites.includes(scelto)) scegli(null); const p = C.plan, w = p && POTERI[p.k], g = !p && !scelto && imparaBase() && PASSI[passo], segno = g ? g[0] : !p && !imparaBase() ? casellaOra() : '';
  $('guida').hidden = !g; if (g) scrivi($('passo'), `${passo + 1} di ${PASSI.length}. ${g[1]}`); $('lista').hidden = !!p || !!scelto; $('scheda').hidden = !scelto || !!p; $('posa').hidden = !p; $('sel').hidden = !!g || !!scelto;
  for (const i in CASELLE) { const b = $(i), k = CASELLE[i], c = prezzo(k), no = bloccato(k), pochi = !no && C.ore < c; b.classList.toggle('chiusa', !!no); b.classList.toggle('manca', pochi); b.classList.toggle('indica', segno == i); sottoscritta(b, no ? no[0] : pochi ? `mancano ${manca(c)}` : `${c} cristalli`); }
  porta(segno || ''); if (scelto) { const c = EDIFICI[scelto.kind].costo[scelto.liv], b = $('bMigliora'), no = materiale(scelto.kind, scelto.liv + 1); if (c !== undefined) { b.classList.toggle('manca', !!no || C.ore < c); b.classList.toggle('indica', !no && C.ore >= c && sitoOra() == scelto); sottoscritta(b, no ? no[0] : C.ore < c ? `mancano ${manca(c)}` : `${c} cristalli`); } }
  if (scelto?.liv == MASSIMO && STRADE[scelto.kind]) for (const id of ['strA', 'strB']) { const b = $(id), qui = scelto.via == b.dataset.v, no = !scelto.via && !ambra(); b.setAttribute('aria-pressed', qui); b.classList.toggle('manca', !qui && (no || C.ore < PEDAGGIO.ore)); sottoscritta(b, qui ? 'in uso' : no ? 'serve 1 ambra' : C.ore < PEDAGGIO.ore ? `mancano ${manca(PEDAGGIO.ore)}` : `${scelto.via ? '' : '1 ambra e '}${PEDAGGIO.ore} cristalli`); }
  for (const k in POTERI) { const b = $('p' + k), si = livNucleo() >= POTERI[k].nucleo; b.hidden = !si || !!p; if (!si) continue; b.classList.toggle('manca', PO[k] > 0); b.classList.toggle('indica', segno == 'p' + k && PO[k] <= 0); b.style.setProperty('--q', PO[k] / ricarica(k)); sottoscritta(b, PO[k] > 0 ? minuti(Math.ceil(PO[k])) : 'pronto'); }
  { const b = $('pSp'), v = !!inAttesa(); b.hidden = !!p || !livRadar() && !SP.via.length; if (!b.hidden) scalda(); b.classList.toggle('viva', v); b.classList.toggle('indica', !v && segno == 'pSp'); scrivi(b.children[1], v ? 'Decidi' : 'Esplora'); }
  mostraAiuto(!!p); $('pRi').hidden = !!p || !crew.some(u => Math.hypot(u.tx, u.tz) > 26); sottoscritta($('pRi'), 'alla base'); $('poteri').hidden = !$('poteri').querySelector('.casella:not([hidden])');
  if (p) { $('qui').hidden = p.x === undefined; scrivi($('qui'), !w ? 'Costruisci nel punto consigliato' : p.k == 'orbita' && ORA.t?.id == 'pozzo' ? 'Colpisci il pozzo' : 'Colpisci il gruppo più fitto'); }
  const n = crew.filter(u => u.sel), dito = coarse ? 'Tocca' : 'Clicca';
  $('sel').classList.toggle('info', !p); scrivi($('sel'), w ? `${w.dice} ${dito} il terreno.` : p ? ghost.ok ? `${EDIFICI[p.k].nome}: ${EDIFICI[p.k].portata ? 'il cerchio è la zona che copre' : p.k == 'extractor' ? 'va dentro un cerchio azzurro' : 'meglio vicino al Nucleo'}. ${dito} il terreno per scegliere il punto.` : ghost.perche : n.length ? `Squadra: ${contate(n)}` : 'Nessuno scelto: vanno tutti dove indichi');
}
