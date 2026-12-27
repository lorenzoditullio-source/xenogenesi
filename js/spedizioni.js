// Le spedizioni: squadre mandate lontano, oltre la tempesta. Quando arrivano chiedono un ordine: tornare con i cristalli, oppure rischiare per un reperto. Qui si cambiano testi e numeri

/* soldati: quanti ne servono   tempo: secondi per arrivare   radar: livello che serve   ore, punti: ciò che portano se non rischiano   reperto: ciò che portano se rischiano   rischio: che cosa costa, vedi RISCHI */
const METE = {
  relitto: { nome: 'L’Aurora', soldati: 2, tempo: 60, radar: 1, ore: 130, reperto: 'reattore', rischio: 'uno', dice: 'Una nave umana, molto più vecchia della nostra. Nessuno ci aveva detto che qualcuno era già venuto.', trova: 'Nella sala macchine il reattore gira ancora. Per staccarlo qualcuno deve restare indietro a tenere aperta la paratia.', si: 'Prendete il reattore', no: 'Svuotate la stiva' },
  cratere: { nome: 'Il cratere di vetro', soldati: 3, tempo: 75, radar: 1, ore: 160, reperto: 'lente', rischio: 'feriti', dice: 'Qualcosa è caduto dal cielo e ha fuso la sabbia per un chilometro intero.', trova: 'In fondo al cratere c’è una lente perfetta, larga quanto un uomo. È ancora rovente.', si: 'Portate via la lente', no: 'Raccogliete le schegge' },
  oasi: { nome: 'L’oasi sepolta', soldati: 3, tempo: 90, radar: 1, ore: 150, reperto: 'fiore', rischio: 'uno', dice: 'Sotto le dune c’è acqua vera. Lo dice il radar, non ci crede nessuno.', trova: 'I fiori sulla riva chiudono le ferite di chi li tocca. Una Covatrice ci ha fatto il nido in mezzo.', si: 'Cogliete i fiori', no: 'Riempite le taniche' },
  torre: { nome: 'La torre dei Primi', soldati: 4, tempo: 110, radar: 2, ore: 170, punti: 30, reperto: 'tavola', rischio: 'ondata', dice: 'Più alta di qualunque cosa abbiamo costruito noi. Di notte si accende.', trova: 'In cima una tavola di luce insegna a combattere a chi la guarda. Se la stacchiamo, lo sciame lo saprà.', si: 'Staccate la tavola', no: 'Copiate i segni' },
  cimitero: { nome: 'Il cimitero dei Colossi', soldati: 5, tempo: 130, radar: 2, ore: 230, reperto: 'placca', rischio: 'titano', dice: 'Vengono qui a morire, da migliaia di anni, sempre nello stesso posto.', trova: 'Centinaia di gusci vuoti, più duri dell’acciaio. Sotto il più grande qualcosa respira.', si: 'Segate la placca', no: 'Prendete i cristalli' },
  faglia: { nome: 'La faglia', soldati: 6, tempo: 150, radar: 3, ore: 200, punti: 40, reperto: 'feromone', rischio: 'due', dice: 'Il terreno è spaccato in due. Da sotto sale una luce rossa, e un odore dolce.', trova: 'In fondo dormono migliaia di uova. È quell’odore a tenerle calme, e si può imbottigliare.', si: 'Scendete a prenderlo', no: 'Fate crollare l’ingresso' },
};
/* dice: scritto sul pulsante   via: quanti non tornano   vita: quanta ne resta a chi torna   poi: che cosa succede quando atterrano */
const RISCHI = {
  uno: { dice: 'uno di loro non torna', via: 1 }, due: { dice: 'due di loro non tornano', via: 2 }, feriti: { dice: 'tornano tutti ustionati', vita: .3 },
  ondata: { dice: 'un’ondata parte subito', poi: () => { C.wave = Math.min(C.wave, 8); } }, titano: { dice: 'un Titano li segue fino a casa', poi: () => { if (!Q.won) rise('titano', nest.x - 4, nest.z + 6); } },
};
/* i reperti valgono per sempre: chi li usa chiede ha('nome') */
const REPERTI = {
  reattore: { nome: 'Reattore dell’Aurora', dice: 'Gli estrattori rendono il 15% in più.' }, lente: { nome: 'Lente di vetro', dice: 'Il raggio orbitale è più largo e si ricarica in 50 secondi invece di 70.' },
  fiore: { nome: 'Fiore dell’oasi', dice: 'Le truppe guariscono da sole, piano.' }, tavola: { nome: 'Tavola dei Primi', dice: 'I ragni abbattuti danno la metà dei punti in più.' },
  placca: { nome: 'Placca di Colosso', dice: 'La colonia subisce un quarto dei danni in meno.' }, feromone: { nome: 'Feromone', dice: 'In superficie i ragni mordono un quarto in meno.' },
};
/* via: le squadre fuori, con fase (andata, attesa, ritorno, scende), t secondi che mancano, truppe [tipo, arma, vita], esito   partite: quante ne sono partite in tutto */
const SP = { via: [], reperti: new Set(), partite: 0 }, RITORNO = 10, PARTE_DOPO = .6;                     // PARTE_DOPO: quanto resta da prendere dove si è già stati
const ha = k => SP.reperti.has(k), fuori = () => SP.via.reduce((n, v) => n + v.truppe.length, 0), tutti = () => crew.length + fuori();                                // tutti: anche chi è in viaggio
const antenna = () => sites.find(s => s.kind == 'radar' && s.k >= 1), livRadar = () => antenna()?.liv || 0, squadre = () => antenna() ? val(antenna(), 'squadre') : 0;
const pronti = () => crew.filter(u => !u.big), ripasso = m => Math.round(m.ore * PARTE_DOPO / 10) * 10, inAttesa = () => SP.via.find(v => v.fase == 'attesa');
/* perché non si può partire: [due parole per il pulsante, vero se basta aspettare o addestrare]; niente se si può */
function ferma(k) {
  const m = METE[k], l = livRadar(), n = m.soldati - pronti().length, q = squadre(); if (l < m.radar) return [l ? `Serve il radar al livello ${m.radar}` : 'Serve il radar'];
  if (SP.via.length >= q) return [q > 1 ? `Hai già ${q} squadre fuori` : 'Hai già una squadra fuori']; return n > 0 ? [n > 1 ? `Mancano ${n} soldati` : 'Manca un soldato'] : null;
}

/* ---------- partenza: chi va sale sulla capsula ---------- */
const imbarco = [], via = u => { land.remove(u.g); u.g.skeleton.dispose(); u.g.material.dispose(); };
/* il posto libero più vicino a un punto, largo abbastanza per la capsula */
function libero(x, z) {
  for (let i = 0; i < 140; i++) { const a = i * 2.4, r = Math.sqrt(i) * 1.5, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (Math.hypot(X, Z) < CAMPO - 3 && Math.hypot(X - shaft.x, Z - shaft.z) > 5.5 && ![...sites, ...ROCCE].some(s => Math.hypot(s.x - X, s.z - Z) < s.r + 3)) return { x: X, z: Z }; } return { x, z };
}
function parte(k) {
  if (ferma(k)) return false; if (!terraMia()) { comanda('parte', k); say('Ordine mandato: la squadra parte.', 3); return true; }
  const m = METE[k], l = pronti().sort((a, b) => (Math.hypot(a.x, a.z) > 30) - (Math.hypot(b.x, b.z) > 30) || (a.tipo == 'medico') - (b.tipo == 'medico') || b.hp - a.hp).slice(0, m.soldati);
  SP.via.push({ k, fase: 'andata', t: m.tempo, truppe: l.map(u => [u.tipo, u.arma, u.hp]), esito: '' }); SP.partite++; const n = l.length, p = libero(l.reduce((s, u) => s + u.x, 0) / n, l.reduce((s, u) => s + u.z, 0) / n);
  l.forEach((u, i) => { crew.splice(crew.indexOf(u), 1); Object.assign(u, { sel: false, va: null, tg: 1e9, hp: 1e9, tx: p.x + Math.sin(i * 2.1) * 1.5, tz: p.z + Math.cos(i * 2.1) * 1.5, di: p }); imbarco.push(u); });
  manda({ ...p, sale: t => { for (let i = imbarco.length; i--;) { const u = imbarco[i]; if (u.di == p && (Math.hypot(u.x - p.x, u.z - p.z) < 2.6 || t > 6)) { imbarco.splice(i, 1); via(u); if (!land.hidden) { burst(land, { x: u.x, y: 1.2, z: u.z }, { n: 8, c: COL.ice, k: 2.5, sp: 2, up: 4, size: .07, life: .5 }); tone(.12, .08, 620, 880, 'sine'); } } } return !imbarco.some(u => u.di == p); } });
  if (view == 'colony') say(`${contate(l)} in viaggio verso ${m.nome[0].toLowerCase()}${m.nome.slice(1)}. Quando arrivano ti chiedono un ordine.`, 6); hud(); return true;
}

/* ---------- viaggio, ordine, ritorno ---------- */
function stepSpedizioni(dt, t) {
  if (!terraMia()) { for (const v of SP.via) v.t = Math.max(0, v.t - dt); return; }
  for (const u of imbarco) stepUnit(u, dt, t);
  for (let i = 0; i < SP.via.length; i++) {
    const v = SP.via[i], m = METE[v.k]; if (v.fase == 'attesa' && !v.detto && sayT < .4) { v.detto = true; say(`${m.nome}: la squadra è arrivata e aspetta un tuo ordine.${view == 'cave' ? ' Risali alla colonia quando puoi.' : ' Tocca Decidi.'}`, 6); }   // se si sta leggendo altro, aspetta
    if (v.fase == 'attesa' || v.fase == 'scende' || (v.t -= dt) > 0) continue; v.t = 0;
    if (v.fase == 'ritorno') { v.fase = 'scende'; const p = libero(-7, -13); manda({ ...p, giu: () => rientra(v, p) }); continue; }
    if (ha(m.reperto)) { v.fase = 'ritorno'; v.t = RITORNO; v.esito = 'ripasso'; continue; }
    v.fase = 'attesa'; [660, 880].forEach((f, k) => setTimeout(() => tone(.3, .12, f, f, 'sine'), k * 160));
  }
}
/* l'ordine: vero per rischiare */
function ordina(v, rischia) {
  if (v.fase != 'attesa') return; if (!terraMia()) return comanda('ordina', v.k, rischia); const m = METE[v.k], r = RISCHI[m.rischio]; Object.assign(v, { fase: 'ritorno', t: RITORNO, esito: rischia ? 'si' : 'no' }); if (!rischia) return;
  if (r.via) { stats.lost += r.via; v.truppe.length = Math.max(0, v.truppe.length - r.via); } if (r.vita) v.truppe.forEach(u => u[2] *= r.vita);
}
function rientra(v, p) {
  SP.via.splice(SP.via.indexOf(v), 1); const m = METE[v.k], si = v.esito == 'si', ore = v.esito == 'ripasso' ? ripasso(m) : si || m.punti ? 0 : m.ore, punti = v.esito == 'no' && m.punti || 0;
  v.truppe.forEach(([tipo, a, hp], i) => { const u = recruit(p.x + Math.sin(i * 2.1), p.z + Math.cos(i * 2.1), tipo); if (tipo == 'fante') arma(u, a); u.hp = clamp(hp, .5, vitaMax(u)); u.sel = true; u.tx = p.x + (i % 3 - 1) * 1.8; u.tz = p.z + 3.6 + (i / 3 | 0) * 1.8; });
  C.ore += ore; if (punti) premia(punti); if (si) { SP.reperti.add(m.reperto); RISCHI[m.rischio].poi?.(); } salva(); if (view == 'cave' && sayT > 1.5) return;
  say(si ? `${REPERTI[m.reperto].nome}: ${REPERTI[m.reperto].dice[0].toLowerCase()}${REPERTI[m.reperto].dice.slice(1)}` : `La squadra è tornata con ${ore ? `${ore} cristalli` : `${punti} punti`}.`, si ? 8 : 5); (si ? [440, 554, 659, 880] : [523, 659]).forEach((f, k) => setTimeout(() => tone(.4, .11, f, f, 'triangle'), k * 120));
}

/* ---------- salvataggio ---------- */
const fotoSpedizioni = () => ({ via: SP.via.map(({ k, fase, t, truppe, esito }) => ({ k, fase: fase == 'scende' ? 'ritorno' : fase, t, truppe, esito })), reperti: [...SP.reperti], partite: SP.partite });
function resetSpedizioni(s) {
  for (const u of imbarco.splice(0)) via(u); SP.reperti.clear(); if (Array.isArray(s?.reperti)) for (const k of s.reperti) if (Object.hasOwn(REPERTI, k)) SP.reperti.add(k); SP.partite = Math.max(0, Math.floor(s?.partite) || 0);
  SP.via = (Array.isArray(s?.via) ? s.via : []).filter(v => v && Object.hasOwn(METE, v.k) && ['andata', 'attesa', 'ritorno'].includes(v.fase) && Number.isFinite(v.t) && Array.isArray(v.truppe)).map(v => ({ k: v.k, fase: v.fase, t: v.t, esito: ['si', 'no', 'ripasso'].includes(v.esito) ? v.esito : '', truppe: v.truppe.filter(u => TRUPPE[u?.[0]] && Number.isFinite(u[2])).map(([t, a, h]) => [t, AR.loro.includes(a) ? a : 'fucile', h]) }));
}

/* ---------- la schermata delle mete ---------- */
const CARTOLINE = Object.keys(METE), cartolina = k => { const i = CARTOLINE.indexOf(k); return `<i class="cartolina" aria-hidden="true" style="--c:${i % 2};--r:${i >> 1}"></i>`; }, durata = s => s < 60 ? `${s} secondi` : s % 60 ? `${Math.floor(s / 60)} min e ${s % 60} s` : s == 60 ? 'un minuto' : `${s / 60} minuti`;
function disegnaMete() {
  const l = squadre(); $('squadre').textContent = l ? `${SP.via.length} di ${l} fuori` : 'Serve il radar';
  $('mete').innerHTML = Object.entries(METE).map(([k, m]) => {
    const v = SP.via.find(v => v.k == k), no = !v && ferma(k), preso = ha(m.reperto), stato = v ? v.fase == 'attesa' ? 'Aspettano un ordine' : v.fase == 'andata' ? `Arrivano fra ${minuti(Math.ceil(v.t))}` : `Tornano fra ${minuti(Math.ceil(v.t))}` : no ? no[0] : `Manda ${m.soldati} soldati`;
    return `<button data-meta="${k}" class="${v ? v.fase == 'attesa' ? 'attende' : 'fuori' : no ? 'manca' : ''}">${cartolina(k)}${preso ? foto(m.reperto) : ''}<b>${m.nome}</b><span>${preso ? `Avete già preso ciò che contava. Restano ${ripasso(m)} cristalli per volta.` : m.dice}</span><small>${m.soldati} soldati, ${durata(m.tempo)}</small><em>${stato}</em></button>`;
  }).join('');
  $('reperti').innerHTML = Object.entries(REPERTI).map(([k, r]) => { const si = ha(k); return `<div class="${si ? '' : 'manca'}">${foto(k)}<b>${si ? r.nome : 'Non ancora trovato'}</b><span>${r.dice}</span></div>`; }).join('');
}
/* se una squadra aspetta si apre subito la sua scena; con elenco vero si va comunque alle mete */
function apriSpedizioni(elenco) {
  if (fermo || pagina >= 0 || C.over || trans > 0 || view != 'colony' || !$('win').hidden || !$('epoch').hidden) return; for (const k in keys) keys[k] = false; if (C.plan) annulla(); const v = inAttesa(); if (v && !elenco) return apriIncontro(v); fermo = 'spedizioni'; disegnaMete(); $('spedizioni').hidden = false; $('spedizioni').scrollTop = 0; document.activeElement?.blur();
}
function chiudiSpedizioni() { if (fermo != 'spedizioni') return; fermo = ''; $('spedizioni').hidden = true; document.activeElement?.blur(); salva(); }
$('chiudiSpe').onclick = chiudiSpedizioni;
$('mete').onclick = e => { const k = e.target.closest('button')?.dataset.meta; if (!k) return; const v = SP.via.find(v => v.k == k); if (v?.fase == 'attesa') { chiudiSpedizioni(); return apriIncontro(v); } if (!v && !ferma(k)) { chiudiSpedizioni(); parte(k); } else tone(.16, .1, 190, 120, 'square'); };

/* ---------- l'ordine da dare ---------- */
let incontro = null, precarica = null; const scalda = () => { precarica ??= Object.assign(new Image(), { src: 'foto/mete.webp' }); };   // le vedute si caricano appena c'è il radar, così la schermata si apre già piena
function apriIncontro(v) {
  const m = METE[v.k], b = (id, t, c) => { $(id).firstChild.textContent = t; $(id).lastElementChild.textContent = c; }; incontro = v; fermo = 'incontro';
  $('veduta').innerHTML = cartolina(v.k); $('tInc').textContent = m.nome; $('trovato').textContent = m.trova; $('premio').innerHTML = `${foto(m.reperto)}<span><b>${REPERTI[m.reperto].nome}</b>${REPERTI[m.reperto].dice}</span>`;
  b('rischia', m.si, `Ma ${RISCHI[m.rischio].dice}`); b('sicuri', m.no, `${m.punti ? `${m.punti} punti` : `${m.ore} cristalli`}, tornano tutti`); $('incontro').hidden = false; $('incontro').scrollTop = 0; document.activeElement?.blur();
}
function chiudiIncontro(rischia) { if (fermo != 'incontro') return; fermo = ''; $('incontro').hidden = true; if (rischia !== undefined) { ordina(incontro, rischia); say(rischia ? 'Ricevuto. Speriamo ne valga la pena.' : 'Ricevuto. Rientriamo.', 3); } incontro = null; document.activeElement?.blur(); hud(); salva(); if (rischia === undefined) apriSpedizioni(true); }
$('rischia').onclick = () => chiudiIncontro(true); $('sicuri').onclick = () => chiudiIncontro(false); $('dopo').onclick = () => chiudiIncontro();
addEventListener('keydown', e => { if (fermo != 'spedizioni' && fermo != 'incontro' || e.ctrlKey || e.metaKey) return; e.stopImmediatePropagation(); if (e.code == 'Escape' && !e.repeat) { e.preventDefault(); fermo == 'incontro' ? chiudiIncontro() : chiudiSpedizioni(); } }, true);
$('pSp').onclick = () => apriSpedizioni();
